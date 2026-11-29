import fs from "node:fs";
import path from "node:path";
import { BGM_PRESETS, type BgmPreset, type SfxPreset } from "../src/types/storyboard";
import {
  DEFAULT_SFX_BY_SCENE_TYPE,
  ensureBgmPresetWav,
  ensureSfxPresetWav,
} from "./lib/audio-synth";
import {
  extractSilentVideo,
  remixVideoAudio,
  type AudioTrackEvent,
} from "./lib/ffmpeg-bin";
import { getProjectPaths, loadStoryboard, loadTimeline } from "./lib/project-io";
import { loadStudioConfig } from "./lib/studio-config";

export interface RemixAudioOptions {
  bgmPreset?: BgmPreset;
  bgmFile?: string;
  bgmVolume?: number;
  sfxEnabled?: boolean;
  sfxVolume?: number;
  normalizeLoudness?: boolean;
  outOverride?: string;
  saveToStoryboard?: boolean;
}

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  const opts: RemixAudioOptions = {};

  for (const a of args) {
    if (a.startsWith("--bgm=")) {
      const val = a.slice(6).trim();
      if ((BGM_PRESETS as readonly string[]).includes(val)) {
        opts.bgmPreset = val as BgmPreset;
      } else {
        opts.bgmFile = val;
      }
    } else if (a.startsWith("--bgm-volume=")) {
      opts.bgmVolume = Number(a.slice(13));
    } else if (a === "--no-sfx") {
      opts.sfxEnabled = false;
    } else if (a === "--sfx") {
      opts.sfxEnabled = true;
    } else if (a.startsWith("--sfx-volume=")) {
      opts.sfxVolume = Number(a.slice(13));
    } else if (a === "--no-loudnorm") {
      opts.normalizeLoudness = false;
    } else if (a.startsWith("--out=")) {
      opts.outOverride = a.slice(6);
    } else if (a === "--save") {
      opts.saveToStoryboard = true;
    } else if (!a.startsWith("--") && !slug) {
      slug = a;
    }
  }
  return { slug, opts };
}

/**
 * Remixes BGM, transition SFX, and voiceover onto the cached silent video master
 * in ~2 seconds — zero frame re-rendering required.
 */
export async function runRemixAudio(
  slug: string,
  options: RemixAudioOptions = {}
): Promise<string> {
  const config = loadStudioConfig();
  const p = getProjectPaths(config, slug);
  const storyboard = loadStoryboard(config, slug);
  const { timeline } = loadTimeline(config, slug, storyboard);

  // Ensure silent video master exists (extract from existing output MP4 if needed)
  if (!fs.existsSync(p.silentVideoPath)) {
    if (fs.existsSync(p.outputVideoPath)) {
      console.log(`[Audio] Extracting silent master from ${p.outputVideoPath}...`);
      extractSilentVideo(p.outputVideoPath, p.silentVideoPath, config.workspaceRoot);
    } else {
      throw new Error(
        `Chưa có video gốc để remix cho "${slug}". Hãy chạy "npm run video:render -- ${slug}" trước.`
      );
    }
  }

  const fps = timeline.fps || storyboard.fps || 30;
  const durationSec = timeline.totalDurationInSec;

  // Voiceover events
  const voiceEvents: AudioTrackEvent[] = [];
  for (const entry of timeline.scenes) {
    if (!entry.audioFile) continue;
    const wavPath = path.join(p.publicDir, entry.audioFile);
    if (fs.existsSync(wavPath)) {
      voiceEvents.push({
        file: wavPath,
        startSec: (entry.startFrame + entry.audioDelayFrames) / fps,
        volume: 1.0,
      });
    }
  }

  // Resolve BGM
  const effectiveBgmPreset = options.bgmPreset ?? storyboard.bgm?.preset;
  const effectiveBgmVolume = options.bgmVolume ?? storyboard.bgm?.volume ?? 0.14;
  let bgmTrack: { file: string; volume: number } | null = null;

  if (effectiveBgmPreset && effectiveBgmPreset !== "none") {
    const wavPath = ensureBgmPresetWav(config.paths.cacheDir, effectiveBgmPreset);
    bgmTrack = { file: wavPath, volume: effectiveBgmVolume };
  } else if (effectiveBgmPreset !== "none") {
    const fileRef = options.bgmFile ?? storyboard.bgm?.file;
    if (fileRef) {
      const candidates = [
        path.resolve(config.workspaceRoot, fileRef),
        path.join(p.publicDir, fileRef),
        path.join(config.paths.assetsDir, path.basename(fileRef)),
      ];
      const found = candidates.find((c) => fs.existsSync(c));
      if (found) {
        bgmTrack = { file: found, volume: effectiveBgmVolume };
      }
    }
  }

  // Resolve SFX events
  const sfxEnabled = options.sfxEnabled ?? storyboard.sfx !== false;
  const sfxVolume = options.sfxVolume ?? storyboard.sfxVolume ?? 0.24;
  const sfxEvents: AudioTrackEvent[] = [];

  if (sfxEnabled) {
    const sceneMap = new Map(storyboard.scenes.map((s) => [s.id, s]));
    for (const entry of timeline.scenes) {
      const sc = sceneMap.get(entry.id);
      if (!sc) continue;
      const preset: SfxPreset = sc.sfx ?? DEFAULT_SFX_BY_SCENE_TYPE[sc.type];
      if (!preset || preset === "none") continue;
      const wavPath = ensureSfxPresetWav(config.paths.cacheDir, preset);
      sfxEvents.push({
        file: wavPath,
        startSec: entry.startFrame / fps,
        volume: sfxVolume,
      });
    }
  }

  const outPath = options.outOverride
    ? path.resolve(config.workspaceRoot, options.outOverride)
    : p.outputVideoPath;

  const normalizeLoudness =
    options.normalizeLoudness ?? storyboard.normalizeLoudness !== false;

  console.log(`\n[Audio Remix] Project: ${slug}`);
  console.log(`  Voice clips: ${voiceEvents.length}`);
  console.log(`  BGM:         ${bgmTrack ? `${path.basename(bgmTrack.file)} (vol ${bgmTrack.volume})` : "none"}`);
  console.log(`  SFX events:  ${sfxEvents.length} (${sfxEnabled ? `vol ${sfxVolume}` : "disabled"})`);
  console.log(`  Loudnorm:    ${normalizeLoudness ? "-14 LUFS (-1.5 dBTP)" : "off"}`);

  remixVideoAudio({
    silentMp4: p.silentVideoPath,
    outputMp4: outPath,
    durationSec,
    voiceEvents,
    sfxEvents,
    bgm: bgmTrack,
    normalizeLoudness,
    workspaceRoot: config.workspaceRoot,
  });

  if (options.saveToStoryboard) {
    const raw = JSON.parse(fs.readFileSync(p.storyboardPath, "utf8"));
    if (options.bgmPreset !== undefined) {
      raw.bgm =
        options.bgmPreset === "none"
          ? { preset: "none", volume: effectiveBgmVolume }
          : { ...(raw.bgm ?? {}), preset: options.bgmPreset, volume: effectiveBgmVolume };
    } else if (options.bgmVolume !== undefined && raw.bgm) {
      raw.bgm.volume = options.bgmVolume;
    }
    if (options.sfxEnabled !== undefined) raw.sfx = options.sfxEnabled;
    if (options.sfxVolume !== undefined) raw.sfxVolume = options.sfxVolume;
    if (options.normalizeLoudness !== undefined) {
      raw.normalizeLoudness = options.normalizeLoudness;
    }
    fs.writeFileSync(p.storyboardPath, JSON.stringify(raw, null, 2) + "\n", "utf8");
    console.log(`  [Saved] Updated audio settings in ${p.storyboardPath}`);
  }

  console.log(`\n[Audio Remix] Ready: ${outPath}\n`);
  return outPath;
}

if (process.argv[1]?.endsWith("remix-audio.ts")) {
  const { slug, opts } = parseArgs(process.argv);
  if (!slug) {
    console.error(
      `Usage: npm run video:audio -- <slug> [--bgm=${BGM_PRESETS.join("|")}] [--bgm-volume=0.14] [--no-sfx] [--no-loudnorm] [--save]`
    );
    process.exit(1);
  }
  runRemixAudio(slug, opts).catch((err) => {
    console.error("[Audio Remix] Failed:", err);
    process.exit(1);
  });
}
