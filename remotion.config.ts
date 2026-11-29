import { Config } from "@remotion/cli/config";
import fs from "node:fs";
import path from "node:path";

/**
 * Remotion configuration that honors `studio.config.json` so temp files,
 * browser caches, and rendered media stay off C: drive whenever possible.
 */
const ROOT = process.cwd();
const configPath = path.join(ROOT, "studio.config.json");

interface MinimalConfig {
  paths?: { tempDir?: string };
  render?: { browserExecutable?: string; concurrency?: number };
}

let parsed: MinimalConfig = {};
if (fs.existsSync(configPath)) {
  try {
    parsed = JSON.parse(fs.readFileSync(configPath, "utf8")) as MinimalConfig;
  } catch {
    // Fall back to defaults
  }
}

const tempDir = path.resolve(
  ROOT,
  process.env.VIDEO_TEMP_DIR || parsed.paths?.tempDir || "./.tmp"
);
fs.mkdirSync(tempDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;
process.env.TMPDIR = tempDir;

const resolveBrowser = (setting?: string): string | null => {
  if (!setting || setting === "bundled") return null;
  if (setting !== "auto") {
    return fs.existsSync(setting) ? setting : null;
  }
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
};

const browserExe = resolveBrowser(parsed.render?.browserExecutable);
if (browserExe) {
  Config.setBrowserExecutable(browserExe);
}

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
if (parsed.render?.concurrency && parsed.render.concurrency > 0) {
  Config.setConcurrency(parsed.render.concurrency);
}
