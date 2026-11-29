import fs from "node:fs";
import path from "node:path";
import {
  StoryboardSchema,
  type Storyboard,
  type TimelineData,
} from "../../src/types/storyboard";
import type { ResolvedStudioConfig } from "./studio-config";
import {
  DEFAULT_SFX_BY_SCENE_TYPE,
  ensureBgmPresetWav,
  ensureSfxPresetWav,
} from "./audio-synth";
import { buildSubtitleCues } from "./vieneu-tts";

export interface ProjectPaths {
  slug: string;
  projectDir: string;
  storyboardPath: string;
  illustrationsPath: string;
  timelinePath: string;
  publicDir: string;
  audioDir: string;
  previewsDir: string;
  contactSheetPath: string;
  outputVideoPath: string;
  silentVideoPath: string;
}

export function getProjectPaths(
  config: ResolvedStudioConfig,
  slug: string
): ProjectPaths {
  const projectDir = path.join(config.paths.projectsDir, slug);
  const publicDir = path.join(projectDir, "public");
  const previewsDir = path.join(projectDir, "previews");
  return {
    slug,
    projectDir,
    storyboardPath: path.join(projectDir, "storyboard.json"),
    illustrationsPath: path.join(projectDir, "illustrations.tsx"),
    timelinePath: path.join(projectDir, "timeline.json"),
    publicDir,
    audioDir: path.join(publicDir, "audio"),
    previewsDir,
    contactSheetPath: path.join(previewsDir, "preview-sheet.jpg"),
    outputVideoPath: path.join(config.paths.outputDir, `${slug}.mp4`),
    silentVideoPath: path.join(config.paths.cacheDir, "silent", `${slug}.silent.mp4`),
  };
}

export function loadStoryboard(
  config: ResolvedStudioConfig,
  slug: string
): Storyboard {
  const p = getProjectPaths(config, slug);
  if (!fs.existsSync(p.storyboardPath)) {
    throw new Error(`Storyboard not found: ${p.storyboardPath}`);
  }
  const raw = JSON.parse(fs.readFileSync(p.storyboardPath, "utf8"));
  const parsed = StoryboardSchema.parse(raw);
  return {
    ...parsed,
    channelName: parsed.channelName ?? config.branding.channelName,
    voice: parsed.voice ?? config.tts.defaultVoice,
  };
}

/**
 * Estimates a temporary timeline when TTS audio hasn't been generated yet
 * (useful for quick Remotion Studio layout preview).
 */
export function buildEstimatedTimeline(
  config: ResolvedStudioConfig,
  storyboard: Storyboard
): TimelineData {
  const fps = storyboard.fps || config.render.fps;
  let cursor = 0;

  const scenes = storyboard.scenes.map((scene, idx) => {
    const words = scene.narration.trim().split(/\s+/).length;
    const estAudioSec = scene.durationOverrideSec ?? Math.max(2.2, words / 2.7);
    const delaySec = idx === 0 ? config.tts.introSilenceSec : 0.15;
    const padSec =
      scene.paddingSec ??
      (idx === storyboard.scenes.length - 1
        ? config.tts.outroSilenceSec
        : config.tts.scenePaddingSec);

    const audioDelayFrames = Math.round(delaySec * fps);
    const durationInFrames = Math.max(
      fps,
      Math.round((delaySec + estAudioSec + padSec) * fps)
    );
    const startFrame = cursor;
    cursor += durationInFrames;

    return {
      id: scene.id,
      audioFile: null,
      audioDurationSec: Number(estAudioSec.toFixed(3)),
      startFrame,
      durationInFrames,
      audioDelayFrames,
      voice: scene.voice ?? storyboard.voice ?? config.tts.defaultVoice,
      subtitleCues: buildSubtitleCues(
        scene.subtitle ?? scene.narration,
        estAudioSec,
        fps,
        audioDelayFrames,
        durationInFrames
      ),
    };
  });

  return {
    slug: storyboard.slug,
    fps,
    generatedAt: new Date().toISOString(),
    totalDurationInFrames: cursor,
    totalDurationInSec: Number((cursor / fps).toFixed(2)),
    scenes,
  };
}

export function loadTimeline(
  config: ResolvedStudioConfig,
  slug: string,
  storyboard: Storyboard
): { timeline: TimelineData; hasAudio: boolean } {
  const p = getProjectPaths(config, slug);
  if (fs.existsSync(p.timelinePath)) {
    const timeline = JSON.parse(
      fs.readFileSync(p.timelinePath, "utf8")
    ) as TimelineData;
    return { timeline, hasAudio: true };
  }
  return {
    timeline: buildEstimatedTimeline(config, storyboard),
    hasAudio: false,
  };
}

/**
 * Syncs `src/active-project.ts` (and copies custom `illustrations.tsx` if present)
 * so Remotion Studio and headless bundling work even when `projectsDir` is on
 * an external drive (e.g. E:\Videos\projects).
 */
export function syncActiveProject(
  config: ResolvedStudioConfig,
  slug: string
): { paths: ProjectPaths; storyboard: Storyboard; timeline: TimelineData } {
  const p = getProjectPaths(config, slug);
  const storyboard = loadStoryboard(config, slug);
  const { timeline } = loadTimeline(config, slug, storyboard);

  // Resolve BGM: either procedural preset or custom file from assetsDir
  if (storyboard.bgm?.preset && storyboard.bgm.preset !== "none") {
    const presetWav = ensureBgmPresetWav(config.paths.cacheDir, storyboard.bgm.preset);
    const relPath = `bgm/preset-${storyboard.bgm.preset}.wav`;
    const targetBgm = path.join(p.publicDir, relPath);
    fs.mkdirSync(path.dirname(targetBgm), { recursive: true });
    if (!fs.existsSync(targetBgm)) {
      fs.copyFileSync(presetWav, targetBgm);
    }
    storyboard.bgm = {
      ...storyboard.bgm,
      file: relPath,
    };
  } else if (storyboard.bgm?.file) {
    const targetBgm = path.join(p.publicDir, storyboard.bgm.file);
    if (!fs.existsSync(targetBgm)) {
      const candidateAsset = path.join(config.paths.assetsDir, path.basename(storyboard.bgm.file));
      if (fs.existsSync(candidateAsset)) {
        fs.mkdirSync(path.dirname(targetBgm), { recursive: true });
        fs.copyFileSync(candidateAsset, targetBgm);
      }
    }
  }

  // Provision procedural SFX WAVs into project public/sfx/ when SFX is enabled
  if (storyboard.sfx !== false) {
    const sfxDir = path.join(p.publicDir, "sfx");
    fs.mkdirSync(sfxDir, { recursive: true });
    const neededPresets = new Set<string>();
    for (const sc of storyboard.scenes) {
      const preset = sc.sfx ?? DEFAULT_SFX_BY_SCENE_TYPE[sc.type];
      if (preset && preset !== "none") {
        neededPresets.add(preset);
      }
    }
    for (const preset of neededPresets) {
      const srcWav = ensureSfxPresetWav(
        config.paths.cacheDir,
        preset as Exclude<typeof preset, "none"> & keyof Record<string, unknown> as Parameters<typeof ensureSfxPresetWav>[1]
      );
      const dstWav = path.join(sfxDir, `${preset}.wav`);
      if (!fs.existsSync(dstWav)) {
        fs.copyFileSync(srcWav, dstWav);
      }
    }
  }

  // Provision referenced media & Lottie assets into project public/
  const builtinLottieDir = path.join(config.paths.assetsDir, "lottie");
  for (const sc of storyboard.scenes) {
    if (sc.media?.src) {
      const targetMedia = path.join(p.publicDir, sc.media.src);
      if (!fs.existsSync(targetMedia)) {
        const candidateAsset = path.join(config.paths.assetsDir, sc.media.src);
        const candidateByName = path.join(
          config.paths.assetsDir,
          "media",
          path.basename(sc.media.src)
        );
        const found = fs.existsSync(candidateAsset)
          ? candidateAsset
          : fs.existsSync(candidateByName)
            ? candidateByName
            : null;
        if (found) {
          fs.mkdirSync(path.dirname(targetMedia), { recursive: true });
          fs.copyFileSync(found, targetMedia);
        }
      }
    }

    const lottieRef =
      sc.motion25d?.lottie ||
      (sc.media?.kind === "lottie" ? sc.media.src : undefined);
    if (lottieRef) {
      const normalized = lottieRef.endsWith(".json")
        ? lottieRef
        : `lottie/${lottieRef}.json`;
      const targetLottie = path.join(p.publicDir, normalized);
      if (!fs.existsSync(targetLottie)) {
        const builtinFile = path.join(builtinLottieDir, path.basename(normalized));
        if (fs.existsSync(builtinFile)) {
          fs.mkdirSync(path.dirname(targetLottie), { recursive: true });
          fs.copyFileSync(builtinFile, targetLottie);
        }
      }
    }
  }

  const activeIllusDest = path.join(config.workspaceRoot, "src", ".active-illustrations.tsx");
  const hasCustomIllus = fs.existsSync(p.illustrationsPath);

  if (hasCustomIllus) {
    let source = fs.readFileSync(p.illustrationsPath, "utf8");
    // Rewrite relative imports to src/lib if project lives outside workspace or nested
    source = source.replace(
      /from\s+["'](?:\.\.\/)+src\/([^"']+)["']/g,
      'from "./$1"'
    );
    fs.writeFileSync(activeIllusDest, source, "utf8");
  } else {
    fs.writeFileSync(
      activeIllusDest,
      `import type { IllustrationMap } from "./types/storyboard";\nexport const ILLUSTRATIONS: IllustrationMap = {};\n`,
      "utf8"
    );
  }

  const activeFile = path.join(config.workspaceRoot, "src", "active-project.ts");
  const content = `// AUTO-GENERATED by CLI (do not edit manually — edit your project's storyboard.json & illustrations.tsx)
import type { IllustrationMap, Storyboard, TimelineData } from "./types/storyboard";
import { ILLUSTRATIONS } from "./.active-illustrations";

export const ACTIVE_PROJECT: {
  storyboard: Storyboard;
  timeline: TimelineData;
  illustrations: IllustrationMap;
} = {
  storyboard: ${JSON.stringify(storyboard, null, 2)},
  timeline: ${JSON.stringify(timeline, null, 2)},
  illustrations: ILLUSTRATIONS,
};
`;

  fs.writeFileSync(activeFile, content, "utf8");
  return { paths: p, storyboard, timeline };
}

/**
 * Ensures `src/active-project.ts` and `src/.active-illustrations.tsx` exist so
 * `tsc --noEmit` works cleanly on fresh clones before any render has run.
 * When `slug` is provided, syncs that project directly (falling back to a valid
 * placeholder stub if its storyboard has syntax errors yet to be linted/fixed).
 */
export function ensureActiveProjectFiles(
  config: ResolvedStudioConfig,
  slug?: string
): void {
  const activeFile = path.join(config.workspaceRoot, "src", "active-project.ts");
  const activeIllusDest = path.join(config.workspaceRoot, "src", ".active-illustrations.tsx");

  if (slug) {
    try {
      syncActiveProject(config, slug);
      return;
    } catch {
      // Fall through to guarantee valid stub files exist for TypeScript.
    }
  }

  if (fs.existsSync(activeFile) && fs.existsSync(activeIllusDest)) {
    return;
  }

  const demoStoryboard = path.join(
    config.paths.projectsDir,
    "demo-ca-phe-sua-da",
    "storyboard.json"
  );
  if (fs.existsSync(demoStoryboard)) {
    try {
      syncActiveProject(config, "demo-ca-phe-sua-da");
      return;
    } catch {
      // Fall through to empty placeholder stub below.
    }
  }

  fs.mkdirSync(path.dirname(activeFile), { recursive: true });
  if (!fs.existsSync(activeIllusDest)) {
    fs.writeFileSync(
      activeIllusDest,
      `import type { IllustrationMap } from "./types/storyboard";\nexport const ILLUSTRATIONS: IllustrationMap = {};\n`,
      "utf8"
    );
  }
  if (!fs.existsSync(activeFile)) {
    const stubStoryboard: Storyboard = {
      slug: "placeholder",
      title: "Placeholder",
      aspect: "9:16",
      fps: 30,
      defaultTheme: "warm-folk",
      showProgressBar: false,
      showChannelBadge: false,
      scenes: [{ id: "s01", type: "title-hero", narration: "Placeholder" }],
    };
    const stubTimeline: TimelineData = {
      slug: "placeholder",
      fps: 30,
      generatedAt: new Date().toISOString(),
      totalDurationInFrames: 90,
      totalDurationInSec: 3,
      scenes: [],
    };
    fs.writeFileSync(
      activeFile,
      `// AUTO-GENERATED placeholder stub (will be overwritten on first render/sync)
import type { IllustrationMap, Storyboard, TimelineData } from "./types/storyboard";
import { ILLUSTRATIONS } from "./.active-illustrations";

export const ACTIVE_PROJECT: {
  storyboard: Storyboard;
  timeline: TimelineData;
  illustrations: IllustrationMap;
} = {
  storyboard: ${JSON.stringify(stubStoryboard, null, 2)},
  timeline: ${JSON.stringify(stubTimeline, null, 2)},
  illustrations: ILLUSTRATIONS,
};
`,
      "utf8"
    );
  }
}
