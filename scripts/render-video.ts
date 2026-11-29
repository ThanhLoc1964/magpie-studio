import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { extractSilentVideo, normalizeVideoAudio } from "./lib/ffmpeg-bin";
import { syncActiveProject } from "./lib/project-io";
import { loadStudioConfig } from "./lib/studio-config";

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  let outOverride: string | undefined;
  let skipLoudnorm = false;

  for (const a of args) {
    if (a.startsWith("--out=")) outOverride = a.slice(6);
    else if (a === "--no-loudnorm") skipLoudnorm = true;
    else if (!a.startsWith("--") && !slug) slug = a;
  }
  return { slug, outOverride, skipLoudnorm };
}

function cleanDirContents(dir: string) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    try {
      fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
    } catch {
      // Ignore locked entries
    }
  }
}

export async function runRenderVideo(
  slug: string,
  options: { outOverride?: string; skipLoudnorm?: boolean } = {}
): Promise<string> {
  const config = loadStudioConfig();
  const { paths: p, storyboard, timeline } = syncActiveProject(config, slug);

  fs.mkdirSync(p.publicDir, { recursive: true });
  const outPath = options.outOverride
    ? path.resolve(config.workspaceRoot, options.outOverride)
    : p.outputVideoPath;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  console.log(`\n[Render] Project:  ${slug} (${storyboard.aspect}, ${timeline.totalDurationInSec}s)`);
  console.log(`[Render] Output:   ${outPath}`);
  console.log(`[Render] Temp dir: ${config.paths.tempDir}`);
  console.log(
    `[Render] Browser:  ${config.render.resolvedBrowserExecutable ?? "Remotion bundled headless-shell"}\n`
  );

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

  let lastPrintedPct = -10;
  const renderOpts = {
    composition,
    serveUrl,
    codec: config.render.codec,
    crf: config.render.crf,
    pixelFormat: config.render.pixelFormat,
    concurrency: has3DScene ? Math.min(config.render.concurrency, 2) : config.render.concurrency,
    outputLocation: outPath,
    browserExecutable,
    chromiumOptions,
    onProgress: ({ progress }: { progress: number }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPrintedPct + 10 || pct === 100) {
        lastPrintedPct = pct;
        console.log(`  Rendering... ${pct}%`);
      }
    },
  };

  try {
    await renderMedia(renderOpts);
  } catch (err) {
    if (has3DScene && config.render.gl !== "swiftshader") {
      console.warn(
        `  [3D WebGL] Render with gl=${config.render.gl} failed (${(err as Error).message}); retrying with gl=swiftshader...`
      );
      lastPrintedPct = -10;
      await renderMedia({
        ...renderOpts,
        chromiumOptions: { gl: "swiftshader" },
      });
    } else {
      throw err;
    }
  }

  // Save a silent video master for instant audio remixing (`npm run video:audio`)
  try {
    extractSilentVideo(outPath, p.silentVideoPath, config.workspaceRoot);
    console.log(`  [Audio] Saved silent master -> ${p.silentVideoPath}`);
  } catch (err) {
    console.warn(`  [Audio] Could not save silent master (skipped): ${(err as Error).message}`);
  }

  // Normalize loudness to broadcast/social standard (-14 LUFS, -1.5 dBTP)
  const shouldNormalize =
    !options.skipLoudnorm && storyboard.normalizeLoudness !== false;
  if (shouldNormalize) {
    try {
      console.log(`  [Audio] Normalizing loudness to -14 LUFS (-1.5 dBTP)...`);
      normalizeVideoAudio(outPath, outPath, {
        targetLufs: -14,
        truePeakDb: -1.5,
        workspaceRoot: config.workspaceRoot,
      });
    } catch (err) {
      console.warn(`  [Audio] Loudness normalization skipped: ${(err as Error).message}`);
    }
  }

  if (config.render.cleanupTempAfterRender) {
    cleanDirContents(config.paths.tempDir);
  }

  const sizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(`\n[Render] Video ready: ${outPath} (${sizeMb} MB)\n`);
  return outPath;
}

if (process.argv[1]?.endsWith("render-video.ts")) {
  const { slug, outOverride, skipLoudnorm } = parseArgs(process.argv);
  if (!slug) {
    console.error("Usage: npm run video:render -- <slug> [--out=path/to/file.mp4] [--no-loudnorm]");
    process.exit(1);
  }
  runRenderVideo(slug, { outOverride, skipLoudnorm }).catch((err) => {
    console.error("[Render] Failed:", err);
    process.exit(1);
  });
}
