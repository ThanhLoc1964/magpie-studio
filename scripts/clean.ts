import fs from "node:fs";
import path from "node:path";
import { loadStudioConfig } from "./lib/studio-config";

function emptyDir(dir: string) {
  if (!fs.existsSync(dir)) return 0;
  let removed = 0;
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
    removed++;
  }
  return removed;
}

function main() {
  const config = loadStudioConfig();
  const args = new Set(process.argv.slice(2));
  const cleanAll = args.has("--all");
  const cleanCache = args.has("--cache") || cleanAll;
  const cleanTtsCache = args.has("--tts-cache") || cleanCache;

  const tmpRemoved = emptyDir(config.paths.tempDir);
  console.log(`Cleaned TEMP (${config.paths.tempDir}): ${tmpRemoved} item(s)`);

  if (cleanTtsCache) {
    const ttsDir = path.join(config.paths.cacheDir, "tts");
    const n = emptyDir(ttsDir);
    console.log(`Cleaned TTS cache (${ttsDir}): ${n} item(s)`);
  }

  if (cleanAll) {
    const n = emptyDir(config.paths.cacheDir);
    console.log(`Cleaned full cache (${config.paths.cacheDir}): ${n} item(s)`);
  }
}

main();
