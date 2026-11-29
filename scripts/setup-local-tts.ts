import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { loadStudioConfig } from "./lib/studio-config";

function run(cmd: string, args: string[], env: NodeJS.ProcessEnv) {
  execFileSync(cmd, args, { stdio: "inherit", env });
}

function main() {
  const config = loadStudioConfig();
  const venvDir = config.paths.venvDir;
  const pythonExe = config.tts.local.pythonExecutable;

  console.log("=== Setting up Offline VieNeu-TTS-v3-Turbo (Drive D / Non-C) ===\n");
  console.log(`  Venv dir:     ${venvDir}`);
  console.log(`  HF_HOME:      ${process.env.HF_HOME}`);
  console.log(`  UV_CACHE_DIR: ${process.env.UV_CACHE_DIR}`);
  console.log(`  TEMP:         ${process.env.TEMP}\n`);

  if (!fs.existsSync(pythonExe)) {
    console.log("1/3 Creating isolated Python 3.12 virtualenv via uv...");
    run("uv", ["venv", "--python", "3.12", venvDir], process.env);
  } else {
    console.log("1/3 Existing Python virtualenv found, reusing...");
  }

  console.log("\n2/3 Installing torch-free `vieneu` (ONNX Runtime) into local venv...");
  run("uv", ["pip", "install", "--python", pythonExe, "vieneu"], process.env);

  console.log("\n3/3 Pre-downloading VieNeu-TTS v3 Turbo ONNX model into HF_HOME...");
  const worker = path.join(config.workspaceRoot, "scripts", "python", "vieneu_local.py");
  const outJson = path.join(config.paths.tempDir, "setup-voices.json");
  run(
    pythonExe,
    [
      worker,
      "--list-voices",
      `--precision=${config.tts.local.precision}`,
      `--mode=${config.tts.local.mode}`,
      `--backend=${config.tts.local.backend}`,
      "--out-json",
      outJson,
    ],
    process.env
  );

  if (fs.existsSync(outJson)) {
    const parsed = JSON.parse(fs.readFileSync(outJson, "utf8")) as {
      ok: boolean;
      voices?: Array<{ label: string; id: string }>;
    };
    fs.rmSync(outJson, { force: true });
    if (parsed.ok && parsed.voices) {
      console.log(`\nLoaded ${parsed.voices.length} offline preset voices!`);
    }
  }

  console.log("\n[OK] Offline VieNeu-TTS-v3-Turbo is ready! All packages & models are stored off C: drive.");
  console.log('Set "tts.provider" to "auto" (cloud + offline fallback) or "vieneu-local" (100% offline) in studio.config.json.\n');
}

main();
