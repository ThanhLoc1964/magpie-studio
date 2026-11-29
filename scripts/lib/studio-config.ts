import fs from "node:fs";
import path from "node:path";

export type TtsProviderMode = "auto" | "vieneu-hf-space" | "vieneu-local";

export type ImageProviderMode =
  | "auto"
  | "hf-space"
  | "gemini"
  | "comfyui"
  | "openai"
  | "hf"
  | "pollinations"
  | "procedural";

export type StockProviderMode =
  | "auto"
  | "pexels"
  | "pixabay"
  | "wikimedia"
  | "openverse"
  | "none";

export interface StudioMediaConfig {
  imageProvider: ImageProviderMode;
  stockProvider: StockProviderMode;
  comfyuiUrl: string;
  geminiModel: string;
  openaiModel: string;
  hfModel: string;
  geminiApiKey: string | null;
  openaiApiKey: string | null;
  pexelsApiKey: string | null;
  pixabayApiKey: string | null;
  hfToken: string | null;
}

export interface StudioPathsConfig {
  outputDir: string;
  projectsDir: string;
  cacheDir: string;
  tempDir: string;
  assetsDir: string;
  npmCacheDir: string;
  browserCacheDir: string;
  venvDir: string;
}

export interface StudioRenderConfig {
  browserExecutable: string;
  concurrency: number;
  crf: number;
  fps: number;
  codec: "h264" | "h265" | "vp8" | "vp9";
  pixelFormat: "yuv420p" | "yuv422p" | "yuv444p";
  gl: "angle" | "swiftshader" | "swangle" | "egl";
  cleanupTempAfterRender: boolean;
}

export interface StudioLocalTtsConfig {
  precision: "int8" | "fp32";
  mode: "default" | "v3nano";
  backend: "onnx" | "auto";
  pythonExecutable: string;
  isInstalled: boolean;
}

export interface StudioTtsConfig {
  provider: TtsProviderMode;
  spaceUrl: string;
  defaultVoice: string;
  refAudioPath: string | null;
  temperature: number;
  topK: number;
  topP: number;
  repetitionPenalty: number;
  maxNewFrames: number;
  maxChars: number;
  usePyvi: boolean;
  local: StudioLocalTtsConfig;
  scenePaddingSec: number;
  introSilenceSec: number;
  outroSilenceSec: number;
  cacheEnabled: boolean;
  retryCount: number;
  timeoutMs: number;
}

export interface StudioBrandingConfig {
  channelName: string;
  defaultAspect: "9:16" | "16:9" | "1:1";
  defaultTheme: string;
  showProgressBar: boolean;
  showChannelBadge: boolean;
}

export interface ResolvedStudioConfig {
  workspaceRoot: string;
  paths: StudioPathsConfig;
  render: StudioRenderConfig & { resolvedBrowserExecutable: string | null };
  tts: StudioTtsConfig & { hfToken: string | null };
  branding: StudioBrandingConfig;
  media: StudioMediaConfig;
}

function loadDotEnv(root: string): void {
  const envPath = path.join(root, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function detectBrowserExecutable(setting: string): string | null {
  if (!setting || setting === "bundled") return null;
  if (setting !== "auto") {
    return fs.existsSync(setting) ? setting : null;
  }
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
          ]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/usr/bin/microsoft-edge",
          ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

export function normalizeProviderMode(value?: string): TtsProviderMode {
  const v = (value || "").trim().toLowerCase();
  if (v === "local" || v === "offline" || v === "vieneu-local") return "vieneu-local";
  if (v === "space" || v === "cloud" || v === "hf" || v === "vieneu-hf-space") {
    return "vieneu-hf-space";
  }
  return "auto";
}

/**
 * Loads `studio.config.json` + `.env` overrides, ensures all directories exist,
 * and redirects TEMP/TMP/cache environment variables off C: drive onto the
 * configured workspace/storage paths.
 */
export function loadStudioConfig(
  workspaceRoot = process.cwd()
): ResolvedStudioConfig {
  loadDotEnv(workspaceRoot);

  const cfgFile = path.join(workspaceRoot, "studio.config.json");
  const raw = fs.existsSync(cfgFile)
    ? JSON.parse(fs.readFileSync(cfgFile, "utf8"))
    : {};

  const resolveDir = (envKey: string, cfgVal: string | undefined, fallback: string) =>
    path.resolve(workspaceRoot, process.env[envKey] || cfgVal || fallback);

  const paths: StudioPathsConfig = {
    outputDir: resolveDir("VIDEO_OUTPUT_DIR", raw.paths?.outputDir, "./output"),
    projectsDir: resolveDir("VIDEO_PROJECTS_DIR", raw.paths?.projectsDir, "./projects"),
    cacheDir: resolveDir("VIDEO_CACHE_DIR", raw.paths?.cacheDir, "./.cache"),
    tempDir: resolveDir("VIDEO_TEMP_DIR", raw.paths?.tempDir, "./.tmp"),
    assetsDir: resolveDir("VIDEO_ASSETS_DIR", raw.paths?.assetsDir, "./assets"),
    npmCacheDir: resolveDir("VIDEO_NPM_CACHE_DIR", raw.paths?.npmCacheDir, "./.cache/npm"),
    browserCacheDir: resolveDir(
      "VIDEO_BROWSER_CACHE_DIR",
      raw.paths?.browserCacheDir,
      "./.cache/browser"
    ),
    venvDir: resolveDir("VIDEO_VENV_DIR", raw.paths?.venvDir, "./.venv"),
  };

  for (const [key, dir] of Object.entries(paths)) {
    if (key !== "venvDir") {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  fs.mkdirSync(path.join(paths.cacheDir, "tts"), { recursive: true });
  fs.mkdirSync(path.join(paths.cacheDir, "huggingface"), { recursive: true });

  // CRITICAL: Keep all runtime temp files, browser caches, uv caches, and HuggingFace models off C: drive
  process.env.TEMP = paths.tempDir;
  process.env.TMP = paths.tempDir;
  process.env.TMPDIR = paths.tempDir;
  process.env.PUPPETEER_CACHE_DIR = paths.browserCacheDir;
  process.env.HF_HOME = path.join(paths.cacheDir, "huggingface");
  process.env.HUGGINGFACE_HUB_CACHE = path.join(paths.cacheDir, "huggingface", "hub");
  process.env.GRADIO_TEMP_DIR = path.join(paths.tempDir, "gradio");
  process.env.UV_CACHE_DIR = path.join(paths.cacheDir, "uv");
  process.env.npm_config_cache = paths.npmCacheDir;
  process.env.PYTHONUTF8 = "1";

  const browserSetting: string = raw.render?.browserExecutable ?? "auto";
  const render: ResolvedStudioConfig["render"] = {
    browserExecutable: browserSetting,
    resolvedBrowserExecutable: detectBrowserExecutable(browserSetting),
    concurrency: raw.render?.concurrency ?? 2,
    crf: raw.render?.crf ?? 18,
    fps: raw.render?.fps ?? 30,
    codec: raw.render?.codec ?? "h264",
    pixelFormat: raw.render?.pixelFormat ?? "yuv420p",
    gl: raw.render?.gl ?? "angle",
    cleanupTempAfterRender: raw.render?.cleanupTempAfterRender ?? true,
  };

  const pythonExecutable = path.join(
    paths.venvDir,
    process.platform === "win32" ? "Scripts" : "bin",
    process.platform === "win32" ? "python.exe" : "python"
  );

  const tts: ResolvedStudioConfig["tts"] = {
    provider: normalizeProviderMode(process.env.VIENEU_PROVIDER || raw.tts?.provider || "auto"),
    spaceUrl: (
      process.env.VIENEU_SPACE_URL ||
      raw.tts?.spaceUrl ||
      "https://nam194-vieneu-tts-v3-turbo.hf.space"
    ).replace(/\/+$/, ""),
    defaultVoice: process.env.VIENEU_DEFAULT_VOICE || raw.tts?.defaultVoice || "Hải Đăng",
    refAudioPath: raw.tts?.refAudioPath ?? null,
    temperature: raw.tts?.temperature ?? 0.8,
    topK: raw.tts?.topK ?? 25,
    topP: raw.tts?.topP ?? 0.95,
    repetitionPenalty: raw.tts?.repetitionPenalty ?? 1.2,
    maxNewFrames: raw.tts?.maxNewFrames ?? 300,
    maxChars: raw.tts?.maxChars ?? 200,
    usePyvi: raw.tts?.usePyvi ?? true,
    local: {
      precision: raw.tts?.local?.precision === "fp32" ? "fp32" : "int8",
      mode: raw.tts?.local?.mode === "v3nano" ? "v3nano" : "default",
      backend: raw.tts?.local?.backend === "auto" ? "auto" : "onnx",
      pythonExecutable,
      isInstalled: fs.existsSync(pythonExecutable),
    },
    scenePaddingSec: raw.tts?.scenePaddingSec ?? 0.4,
    introSilenceSec: raw.tts?.introSilenceSec ?? 0.25,
    outroSilenceSec: raw.tts?.outroSilenceSec ?? 0.6,
    cacheEnabled: raw.tts?.cacheEnabled ?? true,
    retryCount: raw.tts?.retryCount ?? 2,
    timeoutMs: raw.tts?.timeoutMs ?? 60000,
    hfToken: process.env.HF_TOKEN || null,
  };

  const branding: StudioBrandingConfig = {
    channelName: raw.branding?.channelName ?? "Kể Chuyện 2D",
    defaultAspect: raw.branding?.defaultAspect ?? "9:16",
    defaultTheme: raw.branding?.defaultTheme ?? "warm-folk",
    showProgressBar: raw.branding?.showProgressBar ?? false,
    showChannelBadge: raw.branding?.showChannelBadge ?? false,
  };

  fs.mkdirSync(path.join(paths.cacheDir, "media"), { recursive: true });
  fs.mkdirSync(path.join(paths.assetsDir, "lottie"), { recursive: true });
  fs.mkdirSync(path.join(paths.assetsDir, "media"), { recursive: true });

  const media: StudioMediaConfig = {
    imageProvider: (process.env.MEDIA_IMAGE_PROVIDER ||
      raw.media?.imageProvider ||
      "auto") as ImageProviderMode,
    stockProvider: (process.env.MEDIA_STOCK_PROVIDER ||
      raw.media?.stockProvider ||
      "auto") as StockProviderMode,
    comfyuiUrl: (
      process.env.COMFYUI_URL ||
      raw.media?.comfyuiUrl ||
      "http://127.0.0.1:8188"
    ).replace(/\/+$/, ""),
    geminiModel:
      process.env.GEMINI_IMAGE_MODEL ||
      raw.media?.geminiModel ||
      "imagen-3.0-generate-002",
    openaiModel:
      process.env.OPENAI_IMAGE_MODEL || raw.media?.openaiModel || "gpt-image-1",
    hfModel:
      process.env.HF_IMAGE_MODEL ||
      raw.media?.hfModel ||
      "black-forest-labs/FLUX.1-schnell",
    geminiApiKey: process.env.GEMINI_API_KEY || null,
    openaiApiKey: process.env.OPENAI_API_KEY || null,
    pexelsApiKey: process.env.PEXELS_API_KEY || null,
    pixabayApiKey: process.env.PIXABAY_API_KEY || null,
    hfToken: process.env.HF_TOKEN || null,
  };

  return {
    workspaceRoot,
    paths,
    render,
    tts,
    branding,
    media,
  };
}
