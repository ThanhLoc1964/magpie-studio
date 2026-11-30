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
 * Fallback order:
 * 1. Pillow via workspace `.venv` Python (`scripts/python/make_contact_sheet.py`)
 * 2. Pillow via system Python (`python` / `python3`)
 * 3. Built-in Windows PowerShell `System.Drawing` (zero dependencies on Windows!)
 * 4. System `ffmpeg` on PATH with `tile` filter (avoiding Remotion's slim ffmpeg that lacks `tile`)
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

  const venvPy = path.join(
    root,
    ".venv",
    process.platform === "win32" ? "Scripts" : "bin",
    process.platform === "win32" ? "python.exe" : "python"
  );
  const pyScript = path.join(root, "scripts", "python", "make_contact_sheet.py");
  const tmpManifest = `${outputJpg}.manifest.json`;

  const writeManifest = () => {
    fs.writeFileSync(
      tmpManifest,
      JSON.stringify({ images: existing, output: outputJpg, cols, tileWidth }),
      "utf8"
    );
  };

  const cleanupManifest = () => {
    try {
      fs.rmSync(tmpManifest, { force: true });
    } catch {
      // ignore
    }
  };

  // 1 & 2. Prefer Pillow via workspace `.venv` Python, then system Python
  if (fs.existsSync(pyScript)) {
    const pyCandidates = [
      ...(fs.existsSync(venvPy) ? [venvPy] : []),
      ...(process.platform === "win32" ? ["python", "python3"] : ["python3", "python"]),
    ];
    writeManifest();
    try {
      for (const pyBin of pyCandidates) {
        try {
          execFileSync(pyBin, [pyScript, "--manifest", tmpManifest], {
            encoding: "utf8",
            timeout: 60_000,
            windowsHide: true,
            env: { ...process.env, PYTHONUTF8: "1" },
            stdio: ["ignore", "pipe", "pipe"],
          });
          if (fs.existsSync(outputJpg)) {
            return outputJpg;
          }
        } catch {
          // try next python / fallback
        }
      }
    } finally {
      cleanupManifest();
    }
  }

  // 3. Windows built-in PowerShell System.Drawing (GDI+) — works out of the box with zero installs
  if (process.platform === "win32") {
    writeManifest();
    const psScript = [
      "$ErrorActionPreference = 'Stop'",
      "Add-Type -AssemblyName System.Drawing",
      "$raw = [System.IO.File]::ReadAllText($env:CONTACT_SHEET_MANIFEST, [System.Text.Encoding]::UTF8)",
      "$cfg = ConvertFrom-Json $raw",
      "$imgs = @($cfg.images | Where-Object { Test-Path $_ })",
      "if ($imgs.Count -eq 0) { exit 1 }",
      "$cols = [Math]::Max(1, [int]$cfg.cols)",
      "$tileW = [Math]::Max(80, [int]$cfg.tileWidth)",
      "$pad = 10; $margin = 14",
      "$loaded = New-Object System.Collections.ArrayList",
      "$tileH = 0",
      "try {",
      "  for ($i = 0; $i -lt $imgs.Count; $i++) {",
      "    $src = [System.Drawing.Image]::FromFile($imgs[$i])",
      "    try {",
      "      $sh = [Math]::Max(1, [int][Math]::Round($src.Height * ($tileW / [double][Math]::Max(1, $src.Width))))",
      "      $bmp = New-Object System.Drawing.Bitmap($tileW, $sh)",
      "      $g = [System.Drawing.Graphics]::FromImage($bmp)",
      "      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic",
      "      $g.DrawImage($src, 0, 0, $tileW, $sh)",
      "      $g.Dispose()",
      "      if ($sh -gt $tileH) { $tileH = $sh }",
      "      [void]$loaded.Add($bmp)",
      "    } finally { $src.Dispose() }",
      "  }",
      "  $rows = [int][Math]::Ceiling($loaded.Count / [double]$cols)",
      "  $sheetW = $margin * 2 + $cols * $tileW + ($cols - 1) * $pad",
      "  $sheetH = $margin * 2 + $rows * $tileH + ($rows - 1) * $pad",
      "  $sheet = New-Object System.Drawing.Bitmap($sheetW, $sheetH)",
      "  $sg = [System.Drawing.Graphics]::FromImage($sheet)",
      "  $sg.Clear([System.Drawing.Color]::FromArgb(18, 21, 28))",
      "  $badgeBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(220, 11, 13, 17))",
      "  $badgeFg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 158, 11))",
      "  $font = New-Object System.Drawing.Font('Consolas', 10, [System.Drawing.FontStyle]::Bold)",
      "  try {",
      "    for ($i = 0; $i -lt $loaded.Count; $i++) {",
      "      $r = [int][Math]::Floor($i / $cols)",
      "      $c = $i % $cols",
      "      $x = $margin + $c * ($tileW + $pad)",
      "      $y = $margin + $r * ($tileH + $pad)",
      "      $sg.DrawImage($loaded[$i], $x, $y)",
      "      $sg.FillRectangle($badgeBg, $x + 6, $y + 6, 36, 20)",
      "      $label = '#' + ($i + 1).ToString('D2')",
      "      $sg.DrawString($label, $font, $badgeFg, [float]($x + 9), [float]($y + 8))",
      "    }",
      "    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1",
      "    $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)",
      "    $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]88)",
      "    $sheet.Save($cfg.output, $codec, $encParams)",
      "  } finally {",
      "    $font.Dispose(); $badgeBg.Dispose(); $badgeFg.Dispose(); $sg.Dispose(); $sheet.Dispose()",
      "  }",
      "} finally {",
      "  foreach ($b in $loaded) { $b.Dispose() }",
      "}",
    ].join("\n");

    try {
      execFileSync(
        "powershell.exe",
        ["-NoProfile", "-NonInteractive", "-Command", psScript],
        {
          encoding: "utf8",
          timeout: 60_000,
          windowsHide: true,
          env: { ...process.env, CONTACT_SHEET_MANIFEST: tmpManifest },
          stdio: ["ignore", "pipe", "pipe"],
        }
      );
      if (fs.existsSync(outputJpg)) {
        return outputJpg;
      }
    } catch {
      // fall through to system ffmpeg
    } finally {
      cleanupManifest();
    }
  }

  // 4. Fallback to full system `ffmpeg` on PATH (Remotion's slim ffmpeg lacks `tile`)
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

  const ffmpegArgs = [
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
  ];

  const systemFfmpeg = process.env.FFMPEG_BIN?.trim() || "ffmpeg";
  execFileSync(systemFfmpeg, ffmpegArgs, {
    encoding: "utf8",
    timeout: 60_000,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });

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
