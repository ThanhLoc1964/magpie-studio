import fs from "node:fs";
import path from "node:path";
import type { TimelineData, TimelineSceneEntry } from "../src/types/storyboard";
import { getProjectPaths, loadStoryboard, syncActiveProject } from "./lib/project-io";
import { loadStudioConfig, normalizeProviderMode } from "./lib/studio-config";
import {
  buildSubtitleCues,
  synthesizeScenesBatch,
  type SceneTtsTask,
} from "./lib/vieneu-tts";

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  let force = false;
  let voiceOverride: string | undefined;
  let providerOverride: string | undefined;

  for (const a of args) {
    if (a === "--force") force = true;
    else if (a.startsWith("--voice=")) voiceOverride = a.slice(8);
    else if (a.startsWith("--provider=")) providerOverride = a.slice(11);
    else if (a === "--offline" || a === "--local") providerOverride = "vieneu-local";
    else if (a === "--online" || a === "--space") providerOverride = "vieneu-hf-space";
    else if (!a.startsWith("--") && !slug) slug = a;
  }
  return { slug, force, voiceOverride, providerOverride };
}

export async function runGenerateTts(
  slug: string,
  options: { force?: boolean; voiceOverride?: string; providerOverride?: string } = {}
): Promise<TimelineData> {
  const config = loadStudioConfig();
  const p = getProjectPaths(config, slug);
  const storyboard = loadStoryboard(config, slug);
  const fps = storyboard.fps || config.render.fps;
  const effectiveMode = options.providerOverride
    ? normalizeProviderMode(options.providerOverride)
    : config.tts.provider;

  fs.mkdirSync(p.audioDir, { recursive: true });

  console.log(`\n[VieNeu-TTS] Project:  ${slug}`);
  console.log(`[VieNeu-TTS] Provider: ${effectiveMode}`);
  if (effectiveMode !== "vieneu-local") {
    console.log(`[VieNeu-TTS] HF Space: ${config.tts.spaceUrl}`);
  }
  if (effectiveMode !== "vieneu-hf-space") {
    console.log(
      `[VieNeu-TTS] Local:    ${config.tts.local.isInstalled ? `READY (${config.tts.local.precision}/${config.tts.local.backend})` : "NOT INSTALLED (run npm run tts:setup-offline)"}`
    );
  }
  console.log(`[VieNeu-TTS] Cache:    ${path.join(config.paths.cacheDir, "tts")}\n`);

  const tasks: SceneTtsTask[] = storyboard.scenes.map((scene) => ({
    id: scene.id,
    text: scene.narration,
    voice: options.voiceOverride || scene.voice || storyboard.voice || config.tts.defaultVoice,
    refAudioPath: storyboard.refAudioPath ?? config.tts.refAudioPath,
    outFile: path.join(p.audioDir, `${scene.id}.wav`),
  }));

  const results = await synthesizeScenesBatch(config, tasks, {
    providerOverride: options.providerOverride,
    forceRefresh: options.force,
    onSceneDone: (idx, total, res) => {
      const tag =
        res.usedProvider === "cache"
          ? "[CACHE]"
          : res.usedProvider === "vieneu-local"
          ? "[OFFLINE]"
          : "[HF-SPACE]";
      console.log(
        `  [${idx + 1}/${total}] ${res.id} (${res.voice}) -> ${res.durationSec.toFixed(2)}s ${tag}`
      );
    },
  });

  const entries: TimelineSceneEntry[] = [];
  let frameCursor = 0;

  for (let i = 0; i < storyboard.scenes.length; i++) {
    const scene = storyboard.scenes[i];
    const res = results[i];
    const relAudio = `audio/${scene.id}.wav`;

    const delaySec = i === 0 ? config.tts.introSilenceSec : 0.16;
    const padSec =
      scene.paddingSec ??
      (i === storyboard.scenes.length - 1
        ? config.tts.outroSilenceSec
        : config.tts.scenePaddingSec);

    const effectiveAudioSec = scene.durationOverrideSec ?? res.durationSec;
    const audioDelayFrames = Math.round(delaySec * fps);
    const durationInFrames = Math.max(
      fps,
      Math.round((delaySec + effectiveAudioSec + padSec) * fps)
    );
    const startFrame = frameCursor;
    frameCursor += durationInFrames;

    const subtitleCues = buildSubtitleCues(
      scene.subtitle ?? scene.narration,
      effectiveAudioSec,
      fps,
      audioDelayFrames,
      durationInFrames
    );

    entries.push({
      id: scene.id,
      audioFile: relAudio,
      audioDurationSec: Number(res.durationSec.toFixed(3)),
      startFrame,
      durationInFrames,
      audioDelayFrames,
      voice: res.voice,
      subtitleCues,
    });
  }

  const timeline: TimelineData = {
    slug,
    fps,
    generatedAt: new Date().toISOString(),
    totalDurationInFrames: frameCursor,
    totalDurationInSec: Number((frameCursor / fps).toFixed(2)),
    scenes: entries,
  };

  fs.writeFileSync(p.timelinePath, JSON.stringify(timeline, null, 2), "utf8");
  syncActiveProject(config, slug);

  console.log(
    `\n[VieNeu-TTS] Done! Total duration: ${timeline.totalDurationInSec}s (${timeline.totalDurationInFrames} frames @ ${fps}fps)`
  );
  console.log(`[VieNeu-TTS] Saved timeline: ${p.timelinePath}\n`);
  return timeline;
}

if (process.argv[1]?.endsWith("generate-tts.ts")) {
  const { slug, force, voiceOverride, providerOverride } = parseArgs(process.argv);
  if (!slug) {
    console.error(
      'Usage: npm run video:tts -- <slug> [--force] [--offline|--online|--provider=auto] [--voice="Hải Đăng"]'
    );
    process.exit(1);
  }
  runGenerateTts(slug, { force, voiceOverride, providerOverride }).catch((err) => {
    console.error("[VieNeu-TTS] Failed:", err);
    process.exit(1);
  });
}
