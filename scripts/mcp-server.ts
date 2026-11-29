import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { BGM_PRESETS, type BgmPreset } from "../src/types/storyboard";
import { runGenerateTts } from "./generate-tts";
import { getProjectPaths } from "./lib/project-io";
import { lintProject } from "./lib/storyboard-lint";
import { loadStudioConfig } from "./lib/studio-config";
import { runRemixAudio } from "./remix-audio";
import { runRenderStills } from "./render-stills";
import { runRenderVideo } from "./render-video";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const TOOLS = [
  {
    name: "list_projects",
    description: "List all video projects in the studio workspace with their build status.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_styles",
    description: "List available visual style guides in styles/*.md.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_style",
    description: "Read the full Markdown specification of a style guide by id (e.g. warm-folk-2d).",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Style guide id without .md" } },
      required: ["id"],
    },
  },
  {
    name: "check_storyboard",
    description: "Run Vietnamese typography, illustration, pacing, and 9:16 safe-zone QA checks.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "generate_tts",
    description: "Synthesize Vietnamese VieNeu-TTS voiceover WAVs and build timeline.json.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        voice: { type: "string" },
        offline: { type: "boolean" },
        force: { type: "boolean" },
      },
      required: ["slug"],
    },
  },
  {
    name: "render_stills",
    description: "Render per-scene QA stills plus a tiled preview-sheet.jpg contact sheet.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "render_video",
    description: "Render final MP4 video with -14 LUFS loudness mastering and silent master cache.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        skipLoudnorm: { type: "boolean" },
      },
      required: ["slug"],
    },
  },
  {
    name: "remix_audio",
    description: "Fast-remix BGM preset, SFX, and loudness on an already rendered video without re-rendering frames.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string" },
        bgmPreset: { type: "string", enum: [...BGM_PRESETS] },
        bgmVolume: { type: "number" },
        sfxEnabled: { type: "boolean" },
        saveToStoryboard: { type: "boolean" },
      },
      required: ["slug"],
    },
  },
];

function send(msg: Record<string, unknown>) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function redirectConsoleToStderr() {
  const writeErr = (...args: unknown[]) => {
    process.stderr.write(args.map((a) => String(a)).join(" ") + "\n");
  };
  console.log = writeErr;
  console.info = writeErr;
  console.warn = writeErr;
}

async function handleToolCall(name: string, args: Record<string, unknown>) {
  const config = loadStudioConfig();

  switch (name) {
    case "list_projects": {
      if (!fs.existsSync(config.paths.projectsDir)) return { projects: [] };
      const dirs = fs
        .readdirSync(config.paths.projectsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => {
          const p = getProjectPaths(config, d.name);
          return {
            slug: d.name,
            hasStoryboard: fs.existsSync(p.storyboardPath),
            hasTimeline: fs.existsSync(p.timelinePath),
            hasContactSheet: fs.existsSync(p.contactSheetPath),
            hasVideo: fs.existsSync(p.outputVideoPath),
            outputVideoPath: fs.existsSync(p.outputVideoPath) ? p.outputVideoPath : null,
          };
        });
      return { projects: dirs };
    }

    case "list_styles": {
      const stylesDir = path.join(config.workspaceRoot, "styles");
      if (!fs.existsSync(stylesDir)) return { styles: [] };
      const styles = fs
        .readdirSync(stylesDir)
        .filter((f) => f.endsWith(".md") && f !== "STYLE-GUIDE-SPEC.md")
        .map((f) => {
          const id = f.replace(/\.md$/, "");
          const content = fs.readFileSync(path.join(stylesDir, f), "utf8");
          const nameMatch = content.match(/^name:\s*(.+)$/m);
          const catMatch = content.match(/^category:\s*(.+)$/m);
          const bgmMatch = content.match(/^bgmPreset:\s*(.+)$/m);
          return {
            id,
            name: nameMatch ? nameMatch[1].trim() : id,
            category: catMatch ? catMatch[1].trim() : "general",
            bgmPreset: bgmMatch ? bgmMatch[1].trim() : "none",
          };
        });
      return { styles };
    }

    case "get_style": {
      const id = String(args.id || "").replace(/[^a-z0-9-_]/gi, "");
      const file = path.join(config.workspaceRoot, "styles", `${id}.md`);
      if (!fs.existsSync(file)) throw new Error(`Style not found: ${id}`);
      return { id, content: fs.readFileSync(file, "utf8") };
    }

    case "check_storyboard": {
      const slug = String(args.slug || "");
      return lintProject(config, slug);
    }

    case "generate_tts": {
      const slug = String(args.slug || "");
      const timeline = await runGenerateTts(slug, {
        voiceOverride: args.voice ? String(args.voice) : undefined,
        providerOverride: args.offline ? "vieneu-local" : undefined,
        force: Boolean(args.force),
      });
      return {
        slug,
        totalDurationInSec: timeline.totalDurationInSec,
        scenes: timeline.scenes.length,
      };
    }

    case "render_stills": {
      const slug = String(args.slug || "");
      const files = await runRenderStills(slug);
      const p = getProjectPaths(config, slug);
      return {
        slug,
        stills: files,
        contactSheet: fs.existsSync(p.contactSheetPath) ? p.contactSheetPath : null,
      };
    }

    case "render_video": {
      const slug = String(args.slug || "");
      const outPath = await runRenderVideo(slug, {
        skipLoudnorm: Boolean(args.skipLoudnorm),
      });
      return { slug, outputVideoPath: outPath };
    }

    case "remix_audio": {
      const slug = String(args.slug || "");
      const outPath = await runRemixAudio(slug, {
        bgmPreset: args.bgmPreset ? (String(args.bgmPreset) as BgmPreset) : undefined,
        bgmVolume: typeof args.bgmVolume === "number" ? args.bgmVolume : undefined,
        sfxEnabled: typeof args.sfxEnabled === "boolean" ? args.sfxEnabled : undefined,
        saveToStoryboard: Boolean(args.saveToStoryboard),
      });
      return { slug, outputVideoPath: outPath };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleRequest(req: JsonRpcRequest) {
  if (req.method === "notifications/initialized") return;

  if (req.method === "initialize") {
    send({
      jsonrpc: "2.0",
      id: req.id ?? null,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "viet-2d-video-studio", version: "1.1.0" },
      },
    });
    return;
  }

  if (req.method === "tools/list") {
    send({
      jsonrpc: "2.0",
      id: req.id ?? null,
      result: { tools: TOOLS },
    });
    return;
  }

  if (req.method === "tools/call") {
    const name = String(req.params?.name || "");
    const args = (req.params?.arguments as Record<string, unknown>) ?? {};
    try {
      const result = await handleToolCall(name, args);
      send({
        jsonrpc: "2.0",
        id: req.id ?? null,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      });
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id: req.id ?? null,
        result: {
          isError: true,
          content: [{ type: "text", text: (err as Error).message }],
        },
      });
    }
    return;
  }

  if (req.id !== undefined) {
    send({
      jsonrpc: "2.0",
      id: req.id,
      error: { code: -32601, message: `Method not found: ${req.method}` },
    });
  }
}

// Keep stdout strictly for JSON-RPC frames
redirectConsoleToStderr();

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed) as JsonRpcRequest;
    handleRequest(req).catch((err) => {
      process.stderr.write(`[MCP] Unhandled error: ${(err as Error).message}\n`);
    });
  } catch (err) {
    process.stderr.write(`[MCP] Invalid JSON: ${(err as Error).message}\n`);
  }
});
