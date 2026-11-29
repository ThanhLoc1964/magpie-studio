import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { buildContactSheet } from "./lib/ffmpeg-bin";
import { syncActiveProject } from "./lib/project-io";
import { formatLintReport, lintProject } from "./lib/storyboard-lint";
import { loadStudioConfig } from "./lib/studio-config";

export async function runRenderStills(slug: string): Promise<string[]> {
  const config = loadStudioConfig();
  const { paths: p, storyboard, timeline } = syncActiveProject(config, slug);

  // Run automated Vietnamese & safe-zone QA checks first
  const lintReport = lintProject(config, slug);
  console.log(`\n${formatLintReport(lintReport)}`);

  fs.mkdirSync(p.previewsDir, { recursive: true });
  fs.mkdirSync(p.publicDir, { recursive: true });

  console.log(`\n[Stills] Bundling "${slug}" (TEMP -> ${config.paths.tempDir})...`);
  const serveUrl = await bundle({
    entryPoint: path.join(config.workspaceRoot, "src", "index.ts"),
    publicDir: p.publicDir,
  });

  const browserExecutable = config.render.resolvedBrowserExecutable ?? undefined;
  const has3DScene = storyboard.scenes.some((s) => s.type === "scene-3d");
  const chromiumOptions = has3DScene ? { gl: config.render.gl } : undefined;
  const composition = await selectComposition({
    serveUrl,
    id: "StoryboardVideo",
    browserExecutable,
    chromiumOptions,
  });

  const outputFiles: string[] = [];
  let activeGl = config.render.gl;
  for (let i = 0; i < timeline.scenes.length; i++) {
    const entry = timeline.scenes[i];
    // Capture at ~45% into each scene so animations have settled cleanly
    const targetFrame = Math.min(
      timeline.totalDurationInFrames - 1,
      entry.startFrame + Math.floor(entry.durationInFrames * 0.45)
    );
    const outPng = path.join(p.previewsDir, `${entry.id}.png`);
    const glOpts = has3DScene ? { gl: activeGl } : undefined;
    try {
      await renderStill({
        composition,
        serveUrl,
        output: outPng,
        frame: targetFrame,
        imageFormat: "png",
        browserExecutable,
        chromiumOptions: glOpts,
      });
    } catch (err) {
      if (has3DScene && activeGl !== "swiftshader") {
        console.warn(
          `  [3D WebGL] Still with gl=${activeGl} failed; switching to gl=swiftshader...`
        );
        activeGl = "swiftshader";
        await renderStill({
          composition,
          serveUrl,
          output: outPng,
          frame: targetFrame,
          imageFormat: "png",
          browserExecutable,
          chromiumOptions: { gl: "swiftshader" },
        });
      } else {
        throw err;
      }
    }
    outputFiles.push(outPng);
    console.log(
      `  [${i + 1}/${timeline.scenes.length}] ${entry.id} (frame ${targetFrame}) -> ${outPng}`
    );
  }

  // Build a single tiled contact sheet (preview-sheet.jpg) for fast whole-video QA
  try {
    const sheet = buildContactSheet(outputFiles, p.contactSheetPath, {
      cols: Math.min(4, Math.max(1, outputFiles.length)),
      tileWidth: storyboard.aspect === "16:9" ? 480 : 360,
      workspaceRoot: config.workspaceRoot,
    });
    if (sheet) {
      console.log(`  [Contact Sheet] ${sheet}`);
    }
  } catch (err) {
    console.warn(`  [Contact Sheet] Skipped: ${(err as Error).message}`);
  }

  console.log(`\n[Stills] Rendered ${outputFiles.length} QA keyframes for "${storyboard.title}".\n`);
  return outputFiles;
}

if (process.argv[1]?.endsWith("render-stills.ts")) {
  const slug = process.argv.slice(2).find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: npm run video:stills -- <slug>");
    process.exit(1);
  }
  runRenderStills(slug).catch((err) => {
    console.error("[Stills] Failed:", err);
    process.exit(1);
  });
}
