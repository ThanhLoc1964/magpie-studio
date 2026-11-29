import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { syncActiveProject } from "./lib/project-io";
import { loadStudioConfig } from "./lib/studio-config";

function main() {
  const config = loadStudioConfig();
  let slug = process.argv.slice(2).find((a) => !a.startsWith("--"));

  if (!slug) {
    const dirs = fs
      .readdirSync(config.paths.projectsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(config.paths.projectsDir, d.name, "storyboard.json")))
      .map((d) => d.name);
    slug = dirs[0];
  }

  if (!slug) {
    console.error("No project found. Create one first with: npm run video:new -- <slug>");
    process.exit(1);
  }

  const { paths: p } = syncActiveProject(config, slug);
  fs.mkdirSync(p.publicDir, { recursive: true });

  console.log(`Opening Remotion Studio for project "${slug}"...`);
  console.log(`  Public dir: ${p.publicDir}`);
  console.log(`  TEMP dir:   ${config.paths.tempDir}\n`);

  const remotionBin = path.join(
    config.workspaceRoot,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "remotion.cmd" : "remotion"
  );

  const child = spawn(
    remotionBin,
    ["studio", "src/index.ts", `--public-dir=${p.publicDir}`],
    {
      stdio: "inherit",
      env: process.env,
      shell: process.platform === "win32",
    }
  );

  child.on("exit", (code) => process.exit(code ?? 0));
}

main();
