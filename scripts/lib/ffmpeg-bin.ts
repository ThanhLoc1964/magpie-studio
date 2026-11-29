import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const COMPOSITOR_DIRS = [
  "compositor-win32-x64-msvc",
  "compositor-darwin-arm64",
  "compositor-darwin-x64",
  "compositor-linux-x64-gnu",
  "compositor-linux-arm64-gnu",
];

/**
 * Resolves an ffmpeg executable:
 * 1. `FFMPEG_BIN` env override
 * 2. Remotion's bundled compositor binary in `node_modules/@remotion/compositor-*`
 * 3. System `ffmpeg` on PATH
 */
export function resolveFfmpegBin(workspaceRoot = process.cwd()): string {
  const envBin = process.env.FFMPEG_BIN?.trim();
  if (envBin && fs.existsSync(envBin)) {
    return envBin;
  }

  const exeName = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
  for (const dir of COMPOSITOR_DIRS) {
    const candidate = path.join(workspaceRoot, "node_modules", "@remotion", dir, exeName);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return "ffmpeg";
}

export function runFfmpeg(
  args: string[],
  options: { workspaceRoot?: string; timeoutMs?: number } = {}
): string {
  const bin = resolveFfmpegBin(options.workspaceRoot);
  const out = execFileSync(bin, args, {
    encoding: "utf8",
    timeout: options.timeoutMs ?? 600_000,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out;
}

/**
 * Copies the video stream untouched (`-c:v copy`) while normalizing the audio
 * track to broadcast/social loudness (-14 LUFS, -1.5 dBTP true peak).
 */
export function normalizeVideoAudio(
  inputMp4: string,
  outputMp4: string,
  options: {
    targetLufs?: number;
    truePeakDb?: number;
    lra?: number;
    workspaceRoot?: string;
  } = {}
): void {
  const targetLufs = options.targetLufs ?? -14;
  const truePeakDb = options.truePeakDb ?? -1.5;
  const lra = options.lra ?? 11;

  const sameFile = path.resolve(inputMp4) === path.resolve(outputMp4);
  const target = sameFile ? `${outputMp4}.norm.tmp.mp4` : outputMp4;

  try {
    runFfmpeg(
      [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        inputMp4,
        "-c:v",
        "copy",
        "-af",
        `loudnorm=I=${targetLufs}:TP=${truePeakDb}:LRA=${lra}`,
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "44100",
        "-movflags",
        "+faststart",
        target,
      ],
      { workspaceRoot: options.workspaceRoot }
    );

    if (sameFile) {
      fs.renameSync(target, outputMp4);
    }
  } catch (err) {
    if (sameFile && fs.existsSync(target)) {
      try {
        fs.rmSync(target, { force: true });
      } catch {
        // ignore cleanup error
      }
    }
    throw err;
  }
}

/**
 * Extracts a silent video-only copy (`-c:v copy -an`) so audio/BGM/voice
 * can be remixed later in seconds without re-rendering frames.
 */
export function extractSilentVideo(
  inputMp4: string,
  silentMp4: string,
  workspaceRoot?: string
): void {
  fs.mkdirSync(path.dirname(silentMp4), { recursive: true });
  runFfmpeg(
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      inputMp4,
      "-c:v",
      "copy",
      "-an",
      silentMp4,
    ],
    { workspaceRoot }
  );
}

/**
 * Builds a single contact sheet JPG (grid of all rendered scene stills)
 * so AI or humans can visually QA the entire video in one glance.
 * Uses Pillow in workspace `.venv` first (works even with Remotion's slim ffmpeg),
 * falling back to system ffmpeg `tile` filter if available.
 */
export function buildContactSheet(
  imagePaths: string[],
  outputJpg: string,
  options: {
    cols?: number;
    tileWidth?: number;
    workspaceRoot?: string;
  } = {}
): string | null {
  const existing = imagePaths.filter((p) => fs.existsSync(p));
  if (existing.length === 0) return null;

  const root = options.workspaceRoot ?? process.cwd();
  const cols = options.cols ?? Math.min(4, existing.length);
  const tileWidth = options.tileWidth ?? 360;
  fs.mkdirSync(path.dirname(outputJpg), { recursive: true });

  // 1. Prefer Pillow via workspace `.venv` (fast, crisp, numbered badges, works offline)
  const venvPy = path.join(
    root,
    ".venv",
    process.platform === "win32" ? "Scripts" : "bin",
    process.platform === "win32" ? "python.exe" : "python"
  );
  const pyScript = path.join(root, "scripts", "python", "make_contact_sheet.py");

  if (fs.existsSync(venvPy) && fs.existsSync(pyScript)) {
    const tmpManifest = `${outputJpg}.manifest.json`;
    fs.writeFileSync(
      tmpManifest,
      JSON.stringify({ images: existing, output: outputJpg, cols, tileWidth }),
      "utf8"
    );
    try {
      execFileSync(venvPy, [pyScript, "--manifest", tmpManifest], {
        encoding: "utf8",
        timeout: 60_000,
        env: { ...process.env, PYTHONUTF8: "1" },
        stdio: ["ignore", "pipe", "pipe"],
      });
      if (fs.existsSync(outputJpg)) {
        return outputJpg;
      }
    } finally {
      try {
        fs.rmSync(tmpManifest, { force: true });
      } catch {
        // ignore
      }
    }
  }

  // 2. Fallback to system ffmpeg `tile` filter
  const rows = Math.ceil(existing.length / cols);
  const inputArgs: string[] = [];
  const filterParts: string[] = [];
  const scaledLabels: string[] = [];

  existing.forEach((img, i) => {
    inputArgs.push("-i", img);
    filterParts.push(`[${i}:v]scale=${tileWidth}:-1[v${i}]`);
    scaledLabels.push(`[v${i}]`);
  });

  filterParts.push(
    `${scaledLabels.join("")}concat=n=${existing.length}:v=1:a=0,tile=layout=${cols}x${rows}:padding=8:margin=12:color=0x18181b[out]`
  );

  runFfmpeg(
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      ...inputArgs,
      "-filter_complex",
      filterParts.join(";"),
      "-map",
      "[out]",
      "-q:v",
      "3",
      outputJpg,
    ],
    { workspaceRoot: root }
  );

  return outputJpg;
}

export interface AudioTrackEvent {
  file: string;
  startSec: number;
  volume?: number;
}

/**
 * Fast audio remix & mux: combines a silent video with voice clips,
 * transition SFX, and an optional looping BGM track, then normalizes
 * the final mix to -14 LUFS without re-encoding video frames.
 */
export function remixVideoAudio(options: {
  silentMp4: string;
  outputMp4: string;
  durationSec: number;
  voiceEvents: AudioTrackEvent[];
  sfxEvents?: AudioTrackEvent[];
  bgm?: { file: string; volume: number } | null;
  normalizeLoudness?: boolean;
  workspaceRoot?: string;
}): void {
  const {
    silentMp4,
    outputMp4,
    durationSec,
    voiceEvents,
    sfxEvents = [],
    bgm = null,
    normalizeLoudness = true,
    workspaceRoot,
  } = options;

  const inputArgs: string[] = ["-i", silentMp4];
  const filterParts: string[] = [];
  const mixInputs: string[] = [];
  let inputIdx = 1;

  // Base silent bed so amix always has exact video duration
  filterParts.push(
    `anullsrc=channel_layout=stereo:sample_rate=44100,atrim=0:${durationSec.toFixed(3)}[base]`
  );
  mixInputs.push("[base]");

  // Add BGM (looped and trimmed to duration; uses only filters present in Remotion's bundled ffmpeg)
  if (bgm && fs.existsSync(bgm.file)) {
    inputArgs.push("-stream_loop", "-1", "-i", bgm.file);
    filterParts.push(
      `[${inputIdx}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${durationSec.toFixed(3)},volume=${bgm.volume.toFixed(3)}[bgm]`
    );
    mixInputs.push("[bgm]");
    inputIdx++;
  }

  // Add voiceover clips at exact timeline delays
  for (const ev of voiceEvents) {
    if (!fs.existsSync(ev.file)) continue;
    inputArgs.push("-i", ev.file);
    const delayMs = Math.max(0, Math.round(ev.startSec * 1000));
    const vol = ev.volume ?? 1.0;
    const label = `v${inputIdx}`;
    filterParts.push(
      `[${inputIdx}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${vol.toFixed(3)},adelay=${delayMs}|${delayMs}[${label}]`
    );
    mixInputs.push(`[${label}]`);
    inputIdx++;
  }

  // Add SFX clips at scene transitions
  for (const ev of sfxEvents) {
    if (!fs.existsSync(ev.file)) continue;
    inputArgs.push("-i", ev.file);
    const delayMs = Math.max(0, Math.round(ev.startSec * 1000));
    const vol = ev.volume ?? 0.28;
    const label = `s${inputIdx}`;
    filterParts.push(
      `[${inputIdx}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${vol.toFixed(3)},adelay=${delayMs}|${delayMs}[${label}]`
    );
    mixInputs.push(`[${label}]`);
    inputIdx++;
  }

  const mixFilter = `${mixInputs.join("")}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0`;
  const postFilter = normalizeLoudness
    ? `${mixFilter},loudnorm=I=-14:TP=-1.5:LRA=11[aout]`
    : `${mixFilter},volume=0.95[aout]`;
  filterParts.push(postFilter);

  fs.mkdirSync(path.dirname(outputMp4), { recursive: true });
  const tempOut = `${outputMp4}.remix.tmp.mp4`;

  try {
    runFfmpeg(
      [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        ...inputArgs,
        "-filter_complex",
        filterParts.join(";"),
        "-map",
        "0:v:0",
        "-map",
        "[aout]",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "44100",
        "-shortest",
        "-movflags",
        "+faststart",
        tempOut,
      ],
      { workspaceRoot, timeoutMs: 600_000 }
    );
    fs.renameSync(tempOut, outputMp4);
  } catch (err) {
    if (fs.existsSync(tempOut)) {
      try {
        fs.rmSync(tempOut, { force: true });
      } catch {
        // ignore
      }
    }
    throw err;
  }
}
