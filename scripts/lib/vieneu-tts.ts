import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { SubtitleCue } from "../../src/types/storyboard";
import {
  normalizeProviderMode,
  type ResolvedStudioConfig,
  type TtsProviderMode,
} from "./studio-config";

export interface SceneTtsTask {
  id: string;
  text: string;
  voice?: string;
  refAudioPath?: string | null;
  outFile: string;
}

export interface SceneTtsResult {
  id: string;
  outFile: string;
  durationSec: number;
  cached: boolean;
  voice: string;
  usedProvider: "vieneu-hf-space" | "vieneu-local" | "cache";
}

interface GradioFileData {
  path: string;
  url?: string;
  orig_name?: string;
  meta?: { _type: "gradio.FileData" };
}

/**
 * Reads exact WAV audio duration directly from RIFF binary header (zero ffprobe dependency).
 */
export function getWavDurationSec(filePath: string): number {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") {
    throw new Error(`Invalid WAV file (missing RIFF header): ${filePath}`);
  }

  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "fmt ") {
      byteRate = buf.readUInt32LE(offset + 8 + 8);
    } else if (chunkId === "data") {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (!byteRate || !dataSize) {
    throw new Error(`Could not determine WAV duration from header: ${filePath}`);
  }
  return dataSize / byteRate;
}

function buildAuthHeaders(hfToken: string | null): Record<string, string> {
  const headers: Record<string, string> = {};
  if (hfToken) {
    headers.Authorization = `Bearer ${hfToken}`;
  }
  return headers;
}

function computeCacheFile(
  config: ResolvedStudioConfig,
  engineTag: string,
  text: string,
  voice: string,
  refAudioPath: string | null
): string {
  let refHash = "none";
  if (refAudioPath && fs.existsSync(refAudioPath)) {
    refHash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(refAudioPath))
      .digest("hex")
      .slice(0, 16);
  }

  const key = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        engineTag,
        text: text.trim(),
        voice,
        refHash,
        ...(engineTag === "hf-space"
          ? {
              spaceUrl: config.tts.spaceUrl,
              temperature: config.tts.temperature,
              topK: config.tts.topK,
              topP: config.tts.topP,
              repetitionPenalty: config.tts.repetitionPenalty,
              maxNewFrames: config.tts.maxNewFrames,
              maxChars: config.tts.maxChars,
              usePyvi: config.tts.usePyvi,
            }
          : {
              precision: config.tts.local.precision,
              mode: config.tts.local.mode,
              backend: config.tts.local.backend,
            }),
      })
    )
    .digest("hex");

  return path.join(config.paths.cacheDir, "tts", `${key}.wav`);
}

async function uploadRefAudioToSpace(
  spaceUrl: string,
  refAudioPath: string,
  hfToken: string | null
): Promise<GradioFileData> {
  const absPath = path.resolve(refAudioPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Reference audio file not found: ${absPath}`);
  }
  const bytes = fs.readFileSync(absPath);
  const fileName = path.basename(absPath);
  const form = new FormData();
  form.append("files", new Blob([bytes]), fileName);

  const res = await fetch(`${spaceUrl}/gradio_api/upload`, {
    method: "POST",
    headers: buildAuthHeaders(hfToken),
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Failed uploading ref_audio (${res.status}): ${await res.text()}`);
  }
  const uploaded = (await res.json()) as string[];
  const serverPath = uploaded[0];
  if (!serverPath) {
    throw new Error("Gradio upload returned empty path");
  }
  return {
    path: serverPath,
    orig_name: fileName,
    meta: { _type: "gradio.FileData" },
  };
}

async function callVieNeuSpaceOnce(
  config: ResolvedStudioConfig,
  text: string,
  voice: string,
  refAudioPath: string | null
): Promise<Buffer> {
  const { tts } = config;
  const authHeaders = buildAuthHeaders(tts.hfToken);

  let refAudioPayload: GradioFileData | null = null;
  if (refAudioPath) {
    refAudioPayload = await uploadRefAudioToSpace(
      tts.spaceUrl,
      refAudioPath,
      tts.hfToken
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), tts.timeoutMs);

  try {
    // Exact parameter signature of nam194/VieNeu-TTS-v3-Turbo `/synthesize`:
    // [text, voice, ref_audio, temperature, top_k, top_p, repetition_penalty, max_new_frames, max_chars, use_pyvi]
    const postRes = await fetch(`${tts.spaceUrl}/gradio_api/call/synthesize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        data: [
          text,
          voice,
          refAudioPayload,
          tts.temperature,
          tts.topK,
          tts.topP,
          tts.repetitionPenalty,
          tts.maxNewFrames,
          tts.maxChars,
          tts.usePyvi,
        ],
      }),
      signal: controller.signal,
    });

    if (!postRes.ok) {
      throw new Error(
        `HF Space POST /synthesize failed (${postRes.status}): ${await postRes.text()}`
      );
    }

    const { event_id } = (await postRes.json()) as { event_id?: string };
    if (!event_id) {
      throw new Error("HF Space did not return event_id");
    }

    const sseRes = await fetch(
      `${tts.spaceUrl}/gradio_api/call/synthesize/${event_id}`,
      {
        headers: authHeaders,
        signal: controller.signal,
      }
    );

    if (!sseRes.ok || !sseRes.body) {
      throw new Error(`HF Space SSE stream failed (${sseRes.status})`);
    }

    const reader = sseRes.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let currentEvent = "";
    let completeData: unknown = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          const payload = line.slice(5).trim();
          if (currentEvent === "error") {
            throw new Error(`HF Space error: ${payload}`);
          }
          if (currentEvent === "complete") {
            completeData = JSON.parse(payload);
          }
        }
      }
    }

    if (!Array.isArray(completeData) || !completeData[0]) {
      throw new Error("HF Space SSE stream ended without audio payload");
    }

    const fileObj = completeData[0] as GradioFileData;
    const audioUrl =
      fileObj.url ||
      `${tts.spaceUrl}/gradio_api/file=${encodeURIComponent(fileObj.path)}`;

    const audioRes = await fetch(audioUrl, {
      headers: authHeaders,
      signal: controller.signal,
    });
    if (!audioRes.ok) {
      throw new Error(`Failed downloading synthesized WAV (${audioRes.status})`);
    }

    return Buffer.from(await audioRes.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeOneViaSpace(
  config: ResolvedStudioConfig,
  task: SceneTtsTask,
  cacheFile: string
): Promise<SceneTtsResult> {
  const voice = task.voice || config.tts.defaultVoice;
  const refAudioPath = task.refAudioPath ?? config.tts.refAudioPath;
  fs.mkdirSync(path.dirname(task.outFile), { recursive: true });

  let lastErr: unknown;
  for (let attempt = 1; attempt <= config.tts.retryCount; attempt++) {
    try {
      const wavBuffer = await callVieNeuSpaceOnce(
        config,
        task.text.trim(),
        voice,
        refAudioPath
      );
      if (config.tts.cacheEnabled) {
        fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
        fs.writeFileSync(cacheFile, wavBuffer);
      }
      fs.writeFileSync(task.outFile, wavBuffer);
      return {
        id: task.id,
        outFile: task.outFile,
        durationSec: getWavDurationSec(task.outFile),
        cached: false,
        voice,
        usedProvider: "vieneu-hf-space",
      };
    } catch (err) {
      lastErr = err;
      if (attempt < config.tts.retryCount) {
        const delay = 1200 * attempt;
        console.warn(
          `    [HF Space] Attempt ${attempt} failed (${(err as Error).message}). Retrying in ${delay}ms...`
        );
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

function runPythonWorker(
  config: ResolvedStudioConfig,
  args: string[]
): Promise<{ stdout: string; stderr: string; code: number }> {
  if (!config.tts.local.isInstalled) {
    return Promise.reject(
      new Error(
        `Offline VieNeu-TTS environment not installed at ${config.paths.venvDir}. Run: npm run tts:setup-offline`
      )
    );
  }
  const workerPath = path.join(
    config.workspaceRoot,
    "scripts",
    "python",
    "vieneu_local.py"
  );

  return new Promise((resolve, reject) => {
    const child = spawn(
      config.tts.local.pythonExecutable,
      [workerPath, ...args],
      {
        env: process.env,
        stdio: ["ignore", "pipe", "pipe"],
      }
    );

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += d.toString("utf8");
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString("utf8");
    });
    child.on("error", (err) => reject(err));
    child.on("close", (code) => {
      resolve({ stdout, stderr, code: code ?? 1 });
    });
  });
}

/**
 * Runs a batch of scenes locally via ONNX Runtime inside the Drive-D `.venv`,
 * loading VieNeu-TTS-v3-Turbo ONLY ONCE for the entire batch.
 */
async function synthesizeBatchViaLocal(
  config: ResolvedStudioConfig,
  tasks: Array<{ task: SceneTtsTask; cacheFile: string }>
): Promise<Map<string, SceneTtsResult>> {
  const runId = crypto.randomBytes(6).toString("hex");
  const manifestPath = path.join(config.paths.tempDir, `vieneu-manifest-${runId}.json`);
  const outJsonPath = path.join(config.paths.tempDir, `vieneu-result-${runId}.json`);

  const manifest = {
    precision: config.tts.local.precision,
    mode: config.tts.local.mode,
    backend: config.tts.local.backend,
    tasks: tasks.map(({ task, cacheFile }) => ({
      id: task.id,
      text: task.text.trim(),
      voice: task.voice || config.tts.defaultVoice,
      refAudioPath: task.refAudioPath ?? config.tts.refAudioPath,
      outFile: task.outFile,
      cacheFile: config.tts.cacheEnabled ? cacheFile : null,
    })),
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

  try {
    console.log(
      `  [VieNeu-Local] Loading ONNX model (${config.tts.local.precision}, ${config.tts.local.backend}) for ${tasks.length} scene(s)...`
    );
    const { code, stderr, stdout } = await runPythonWorker(config, [
      "--batch",
      manifestPath,
      "--out-json",
      outJsonPath,
    ]);

    if (!fs.existsSync(outJsonPath)) {
      throw new Error(
        `Local VieNeu worker exited (${code}) without output.\nSTDERR: ${stderr.slice(-800)}\nSTDOUT: ${stdout.slice(-400)}`
      );
    }

    const parsed = JSON.parse(fs.readFileSync(outJsonPath, "utf8")) as {
      ok: boolean;
      error?: string;
      initSec?: number;
      results?: Array<{ id: string; outFile: string; elapsedSec: number; voice: string }>;
    };

    if (!parsed.ok || !parsed.results) {
      throw new Error(`Local VieNeu worker error: ${parsed.error || stderr}`);
    }

    console.log(`  [VieNeu-Local] Model initialized in ${parsed.initSec ?? "?"}s`);

    const map = new Map<string, SceneTtsResult>();
    for (const r of parsed.results) {
      const durationSec = getWavDurationSec(r.outFile);
      map.set(r.id, {
        id: r.id,
        outFile: r.outFile,
        durationSec,
        cached: false,
        voice: r.voice,
        usedProvider: "vieneu-local",
      });
    }
    return map;
  } finally {
    fs.rmSync(manifestPath, { force: true });
    fs.rmSync(outJsonPath, { force: true });
  }
}

/**
 * High-level orchestrator supporting:
 *  - `vieneu-local`:    100% offline ONNX synthesis (single batch load!)
 *  - `vieneu-hf-space`: Cloud Hugging Face Space only
 *  - `auto`:            Tries HF Space first, automatically falls back to offline local ONNX on failure
 */
export async function synthesizeScenesBatch(
  config: ResolvedStudioConfig,
  tasks: SceneTtsTask[],
  options: {
    providerOverride?: string;
    forceRefresh?: boolean;
    onSceneDone?: (idx: number, total: number, res: SceneTtsResult) => void;
  } = {}
): Promise<SceneTtsResult[]> {
  const mode: TtsProviderMode = options.providerOverride
    ? normalizeProviderMode(options.providerOverride)
    : config.tts.provider;

  const results = new Map<string, SceneTtsResult>();
  const pending: SceneTtsTask[] = [];

  const primaryTag = mode === "vieneu-local" ? "local" : "hf-space";

  // 1. Resolve cache hits first
  for (const task of tasks) {
    const voice = task.voice || config.tts.defaultVoice;
    const refAudioPath = task.refAudioPath ?? config.tts.refAudioPath;
    const primaryCache = computeCacheFile(config, primaryTag, task.text, voice, refAudioPath);
    const localCache = computeCacheFile(config, "local", task.text, voice, refAudioPath);

    fs.mkdirSync(path.dirname(task.outFile), { recursive: true });

    const hitFile =
      config.tts.cacheEnabled && !options.forceRefresh
        ? fs.existsSync(primaryCache)
          ? primaryCache
          : mode === "auto" && fs.existsSync(localCache)
          ? localCache
          : null
        : null;

    if (hitFile) {
      fs.copyFileSync(hitFile, task.outFile);
      const res: SceneTtsResult = {
        id: task.id,
        outFile: task.outFile,
        durationSec: getWavDurationSec(task.outFile),
        cached: true,
        voice,
        usedProvider: "cache",
      };
      results.set(task.id, res);
    } else {
      pending.push(task);
    }
  }

  // 2. Synthesize pending scenes according to mode
  if (pending.length > 0) {
    if (mode === "vieneu-local") {
      const batchInput = pending.map((task) => ({
        task,
        cacheFile: computeCacheFile(
          config,
          "local",
          task.text,
          task.voice || config.tts.defaultVoice,
          task.refAudioPath ?? config.tts.refAudioPath
        ),
      }));
      const localMap = await synthesizeBatchViaLocal(config, batchInput);
      for (const [id, r] of localMap) results.set(id, r);
    } else {
      // `vieneu-hf-space` or `auto`
      let fallbackStartIndex = -1;
      for (let i = 0; i < pending.length; i++) {
        const task = pending[i];
        const cacheFile = computeCacheFile(
          config,
          "hf-space",
          task.text,
          task.voice || config.tts.defaultVoice,
          task.refAudioPath ?? config.tts.refAudioPath
        );
        try {
          const r = await synthesizeOneViaSpace(config, task, cacheFile);
          results.set(task.id, r);
        } catch (err) {
          if (mode === "auto" && config.tts.local.isInstalled) {
            console.warn(
              `\n  [Fallback] Hugging Face Space unavailable (${(err as Error).message}).`
            );
            console.warn(
              `  [Fallback] Switching remaining ${pending.length - i} scene(s) to OFFLINE VieNeu-TTS local!\n`
            );
            fallbackStartIndex = i;
            break;
          }
          if (mode === "auto" && !config.tts.local.isInstalled) {
            throw new Error(
              `Hugging Face Space failed (${(err as Error).message}) and offline mode is not set up yet. Run "npm run tts:setup-offline" to enable offline fallback.`
            );
          }
          throw err;
        }
      }

      if (fallbackStartIndex >= 0) {
        const remaining = pending.slice(fallbackStartIndex).map((task) => ({
          task,
          cacheFile: computeCacheFile(
            config,
            "local",
            task.text,
            task.voice || config.tts.defaultVoice,
            task.refAudioPath ?? config.tts.refAudioPath
          ),
        }));
        const localMap = await synthesizeBatchViaLocal(config, remaining);
        for (const [id, r] of localMap) results.set(id, r);
      }
    }
  }

  // 3. Return ordered array and notify callback
  const ordered: SceneTtsResult[] = [];
  for (let i = 0; i < tasks.length; i++) {
    const res = results.get(tasks[i].id);
    if (!res) {
      throw new Error(`Missing synthesized TTS result for scene "${tasks[i].id}"`);
    }
    ordered.push(res);
    options.onSceneDone?.(i, tasks.length, res);
  }
  return ordered;
}

export async function inspectVieNeuSpace(
  config: ResolvedStudioConfig
): Promise<{ ok: boolean; voices: string[]; defaultVoice: string; error?: string }> {
  try {
    const res = await fetch(`${config.tts.spaceUrl}/gradio_api/info`, {
      headers: buildAuthHeaders(config.tts.hfToken),
    });
    if (!res.ok) {
      return {
        ok: false,
        voices: [],
        defaultVoice: config.tts.defaultVoice,
        error: `HTTP ${res.status}`,
      };
    }
    const info = (await res.json()) as {
      named_endpoints?: {
        "/synthesize"?: {
          parameters?: Array<{
            parameter_name?: string;
            parameter_default?: string;
            type?: { enum?: string[] };
          }>;
        };
      };
    };
    const voiceParam = info.named_endpoints?.["/synthesize"]?.parameters?.find(
      (p) => p.parameter_name === "voice"
    );
    return {
      ok: true,
      voices: voiceParam?.type?.enum ?? [],
      defaultVoice: voiceParam?.parameter_default ?? config.tts.defaultVoice,
    };
  } catch (err) {
    return {
      ok: false,
      voices: [],
      defaultVoice: config.tts.defaultVoice,
      error: (err as Error).message,
    };
  }
}

export async function inspectLocalVieNeu(
  config: ResolvedStudioConfig
): Promise<{ ok: boolean; voices: Array<{ label: string; id: string }>; error?: string }> {
  if (!config.tts.local.isInstalled) {
    return { ok: false, voices: [], error: "Not installed (run `npm run tts:setup-offline`)" };
  }
  const outJsonPath = path.join(
    config.paths.tempDir,
    `vieneu-voices-${crypto.randomBytes(4).toString("hex")}.json`
  );
  try {
    const { code, stderr } = await runPythonWorker(config, [
      "--list-voices",
      `--precision=${config.tts.local.precision}`,
      `--mode=${config.tts.local.mode}`,
      `--backend=${config.tts.local.backend}`,
      "--out-json",
      outJsonPath,
    ]);
    if (!fs.existsSync(outJsonPath)) {
      return { ok: false, voices: [], error: `Exit ${code}: ${stderr.slice(-300)}` };
    }
    const parsed = JSON.parse(fs.readFileSync(outJsonPath, "utf8")) as {
      ok: boolean;
      voices?: Array<{ label: string; id: string }>;
      error?: string;
    };
    return {
      ok: Boolean(parsed.ok),
      voices: parsed.voices ?? [],
      error: parsed.error,
    };
  } finally {
    fs.rmSync(outJsonPath, { force: true });
  }
}

/**
 * Splits Vietnamese narration cleanly into readable 1-2 line subtitle cards
 * and distributes them proportionally across the spoken audio frames.
 */
export function buildSubtitleCues(
  subtitleOrNarration: string | string[],
  audioDurationSec: number,
  fps: number,
  audioDelayFrames: number,
  totalSceneFrames: number
): SubtitleCue[] {
  let chunks: string[];
  if (Array.isArray(subtitleOrNarration)) {
    chunks = subtitleOrNarration.map((s) => s.trim()).filter(Boolean);
  } else {
    const raw = subtitleOrNarration.trim();
    const sentences = raw
      .split(/(?<=[.!?…])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    chunks = [];
    for (const s of sentences) {
      if (s.length <= 92) {
        chunks.push(s);
      } else {
        const parts = s.split(/(?<=[,;–—:])\s+/);
        let acc = "";
        for (const p of parts) {
          if (acc && acc.length + p.length + 1 > 88) {
            chunks.push(acc.trim());
            acc = p;
          } else {
            acc = acc ? `${acc} ${p}` : p;
          }
        }
        if (acc.trim()) chunks.push(acc.trim());
      }
    }
  }

  if (chunks.length === 0) return [];
  if (chunks.length === 1) {
    return [{ text: chunks[0], startFrame: 0, endFrame: totalSceneFrames }];
  }

  const audioFrames = Math.max(chunks.length * 10, Math.round(audioDurationSec * fps));
  const weights = chunks.map((c) => Math.max(8, c.replace(/\s+/g, "").length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const cues: SubtitleCue[] = [];
  let cursor = 0;

  for (let i = 0; i < chunks.length; i++) {
    const isFirst = i === 0;
    const isLast = i === chunks.length - 1;
    const span = Math.round((weights[i] / totalWeight) * audioFrames);
    const startFrame = isFirst ? 0 : audioDelayFrames + cursor;
    cursor += span;
    const endFrame = isLast
      ? totalSceneFrames
      : Math.min(totalSceneFrames, audioDelayFrames + cursor);

    cues.push({
      text: chunks[i],
      startFrame,
      endFrame: Math.max(startFrame + 1, endFrame),
    });
  }

  return cues;
}
