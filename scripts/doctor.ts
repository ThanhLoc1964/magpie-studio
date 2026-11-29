import fs from "node:fs";
import path from "node:path";
import { loadStudioConfig } from "./lib/studio-config";
import { inspectVieNeuSpace } from "./lib/vieneu-tts";

function folderSizeBytes(dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = path.join(cur, e.name);
      try {
        if (e.isDirectory()) stack.push(full);
        else total += fs.statSync(full).size;
      } catch {
        // skip
      }
    }
  }
  return total;
}

const fmtMB = (b: number) => `${(b / (1024 * 1024)).toFixed(2)} MB`;

async function main() {
  const config = loadStudioConfig();

  console.log("=== Viet 2D Video Studio Doctor ===\n");
  console.log("Configured Paths (configured via studio.config.json / .env):");
  console.log(`  Output videos:  ${config.paths.outputDir}  (${fmtMB(folderSizeBytes(config.paths.outputDir))})`);
  console.log(`  Projects dir:   ${config.paths.projectsDir}  (${fmtMB(folderSizeBytes(config.paths.projectsDir))})`);
  console.log(`  Cache dir:      ${config.paths.cacheDir}  (${fmtMB(folderSizeBytes(config.paths.cacheDir))})`);
  console.log(`  Temp dir:       ${config.paths.tempDir}  (${fmtMB(folderSizeBytes(config.paths.tempDir))})`);
  console.log(`  Offline venv:   ${config.paths.venvDir}  (${fmtMB(folderSizeBytes(config.paths.venvDir))})`);
  console.log(`  Assets dir:     ${config.paths.assetsDir}  (${fmtMB(folderSizeBytes(config.paths.assetsDir))})`);

  const onCDrive = Object.entries(config.paths).filter(([, p]) =>
    p.toUpperCase().startsWith("C:\\")
  );
  if (onCDrive.length > 0) {
    console.log(
      `\n[WARNING] Some paths point to C: drive: ${onCDrive.map(([k]) => k).join(", ")}`
    );
  } else {
    console.log(`\n[OK] Zero studio paths point to C: drive!`);
  }

  console.log(`\nRuntime Env Protection:`);
  console.log(`  TEMP / TMP:     ${process.env.TEMP}`);
  console.log(`  HF_HOME:        ${process.env.HF_HOME}`);
  console.log(`  UV_CACHE_DIR:   ${process.env.UV_CACHE_DIR}`);
  console.log(`  npm cache:      ${process.env.npm_config_cache}`);

  console.log(`\nBrowser for Remotion:`);
  console.log(
    `  Executable:     ${config.render.resolvedBrowserExecutable ?? "Remotion bundled headless-shell"}`
  );

  console.log(`\nVieNeu-TTS-v3-Turbo Engine:`);
  console.log(`  Active mode:    ${config.tts.provider} (default voice: ${config.tts.defaultVoice})`);
  console.log(
    `  Offline local:  ${
      config.tts.local.isInstalled
        ? `INSTALLED (${config.tts.local.precision} / ${config.tts.local.backend})`
        : 'NOT INSTALLED (run "npm run tts:setup-offline")'
    }`
  );
  const hfCacheSize = folderSizeBytes(path.join(config.paths.cacheDir, "huggingface"));
  console.log(`  Local HF cache: ${fmtMB(hfCacheSize)}`);

  const tts = await inspectVieNeuSpace(config);
  if (tts.ok) {
    console.log(`  Online Space:   OK (${config.tts.spaceUrl})`);
  } else {
    console.log(`  Online Space:   UNAVAILABLE (${tts.error}) — offline fallback ready: ${config.tts.local.isInstalled}`);
  }
  console.log("");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
