import fs from "node:fs";
import path from "node:path";
import type { ImageProviderMode, ResolvedStudioConfig, StockProviderMode } from "./studio-config";

const MANAGED_ENV_KEYS = [
  "GEMINI_API_KEY",
  "OPENAI_API_KEY",
  "HF_TOKEN",
  "PEXELS_API_KEY",
  "PIXABAY_API_KEY",
  "COMFYUI_URL",
] as const;

export type ManagedEnvKey = (typeof MANAGED_ENV_KEYS)[number];

function maskSecret(val: string | null | undefined): string | null {
  if (!val) return null;
  const s = val.trim();
  if (s.length <= 8) return "••••";
  return `${s.slice(0, 4)}••••${s.slice(-4)}`;
}

export function getMediaSettingsSnapshot(config: ResolvedStudioConfig) {
  return {
    imageProvider: config.media.imageProvider,
    stockProvider: config.media.stockProvider,
    comfyuiUrl: config.media.comfyuiUrl,
    geminiModel: config.media.geminiModel,
    openaiModel: config.media.openaiModel,
    hfModel: config.media.hfModel,
    keys: {
      GEMINI_API_KEY: {
        configured: Boolean(process.env.GEMINI_API_KEY || config.media.geminiApiKey),
        masked: maskSecret(process.env.GEMINI_API_KEY || config.media.geminiApiKey),
      },
      OPENAI_API_KEY: {
        configured: Boolean(process.env.OPENAI_API_KEY || config.media.openaiApiKey),
        masked: maskSecret(process.env.OPENAI_API_KEY || config.media.openaiApiKey),
      },
      HF_TOKEN: {
        configured: Boolean(process.env.HF_TOKEN || config.media.hfToken),
        masked: maskSecret(process.env.HF_TOKEN || config.media.hfToken),
      },
      PEXELS_API_KEY: {
        configured: Boolean(process.env.PEXELS_API_KEY || config.media.pexelsApiKey),
        masked: maskSecret(process.env.PEXELS_API_KEY || config.media.pexelsApiKey),
      },
      PIXABAY_API_KEY: {
        configured: Boolean(process.env.PIXABAY_API_KEY || config.media.pixabayApiKey),
        masked: maskSecret(process.env.PIXABAY_API_KEY || config.media.pixabayApiKey),
      },
    },
  };
}

export interface UpdateMediaSettingsInput {
  imageProvider?: ImageProviderMode;
  stockProvider?: StockProviderMode;
  comfyuiUrl?: string;
  keys?: Partial<Record<ManagedEnvKey, string>>;
}

/**
 * Updates `.env` (for API keys) and `studio.config.json` (for media provider defaults)
 * on Drive D without touching C: drive, and refreshes live process.env + config in place.
 */
export function saveMediaSettings(
  config: ResolvedStudioConfig,
  input: UpdateMediaSettingsInput
) {
  // 1) Update .env for provided keys
  if (input.keys && Object.keys(input.keys).length > 0) {
    const envPath = path.join(config.workspaceRoot, ".env");
    const existingLines = fs.existsSync(envPath)
      ? fs.readFileSync(envPath, "utf8").split(/\r?\n/)
      : [];

    const map = new Map<string, string>();
    const order: string[] = [];
    for (const line of existingLines) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) {
        map.set(m[1], m[2]);
        order.push(m[1]);
      }
    }

    for (const key of MANAGED_ENV_KEYS) {
      if (!(key in input.keys)) continue;
      const val = (input.keys[key] ?? "").trim();
      if (!val) {
        map.delete(key);
        delete process.env[key];
      } else {
        map.set(key, val);
        process.env[key] = val;
        if (!order.includes(key)) order.push(key);
      }
    }

    const outLines: string[] = ["# Local API keys for Viet Multi-Mode Video Studio (Drive D)"];
    for (const k of order) {
      if (map.has(k)) {
        outLines.push(`${k}=${map.get(k)}`);
      }
    }
    fs.writeFileSync(envPath, outLines.join("\n") + "\n", "utf8");
  }

  // 2) Update studio.config.json media section
  const cfgPath = path.join(config.workspaceRoot, "studio.config.json");
  const rawCfg = fs.existsSync(cfgPath)
    ? JSON.parse(fs.readFileSync(cfgPath, "utf8"))
    : {};
  rawCfg.media = rawCfg.media || {};
  if (input.imageProvider) {
    rawCfg.media.imageProvider = input.imageProvider;
    config.media.imageProvider = input.imageProvider;
  }
  if (input.stockProvider) {
    rawCfg.media.stockProvider = input.stockProvider;
    config.media.stockProvider = input.stockProvider;
  }
  if (typeof input.comfyuiUrl === "string" && input.comfyuiUrl.trim()) {
    const cleanUrl = input.comfyuiUrl.trim().replace(/\/+$/, "");
    rawCfg.media.comfyuiUrl = cleanUrl;
    config.media.comfyuiUrl = cleanUrl;
  }
  fs.writeFileSync(cfgPath, JSON.stringify(rawCfg, null, 2) + "\n", "utf8");

  // Refresh in-memory config keys
  config.media.geminiApiKey = process.env.GEMINI_API_KEY || null;
  config.media.openaiApiKey = process.env.OPENAI_API_KEY || null;
  config.media.hfToken = process.env.HF_TOKEN || null;
  config.media.pexelsApiKey = process.env.PEXELS_API_KEY || null;
  config.media.pixabayApiKey = process.env.PIXABAY_API_KEY || null;
  config.tts.hfToken = process.env.HF_TOKEN || null;

  return getMediaSettingsSnapshot(config);
}
