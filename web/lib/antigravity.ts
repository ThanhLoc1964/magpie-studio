import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type AntigravityEngine = "agy-cli" | "antigravity-desktop";

export interface AntigravityModelInfo {
  id: string;
  label: string;
}

export interface AntigravityStatus {
  agyInstalled: boolean;
  agyPath: string | null;
  desktopApiAvailable: boolean;
  desktopAddress: string | null;
  desktopProjectId: string | null;
  defaultEngine: AntigravityEngine | null;
  defaultCliModel: string | null;
  defaultDesktopModel: string;
  models: AntigravityModelInfo[];
}

const FALLBACK_MODELS: AntigravityModelInfo[] = [
  { id: "gemini-4-neon-medium", label: "Gemini 4 Neon (Medium)" },
  { id: "gemini-4-neon-high", label: "Gemini 4 Neon (High)" },
  { id: "gemini-4-neon-xhigh", label: "Gemini 4 Neon (XHigh)" },
  { id: "gemini-3.8-flash-medium", label: "Gemini 3.8 Flash (Medium)" },
  { id: "claude-sonnet-5-5-medium", label: "Claude Sonnet 5.5 (Medium)" },
  { id: "claude-opus-5-5-medium", label: "Claude Opus 5.5 (Medium)" },
];

let cachedModels: AntigravityModelInfo[] | null = null;
let cachedModelsAt = 0;

export function resolveAgyBin(): string | null {
  const envBin = process.env.AGY_BIN?.trim();
  if (envBin && fs.existsSync(envBin)) return envBin;

  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) {
      const candidate = path.join(localAppData, "agy", "bin", "agy.exe");
      if (fs.existsSync(candidate)) return candidate;
    }
    try {
      const out = execFileSync("where.exe", ["agy"], {
        encoding: "utf8",
        timeout: 4000,
        stdio: ["ignore", "pipe", "ignore"],
      });
      const first = out.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
      if (first && fs.existsSync(first)) return first;
    } catch {
      // not on PATH
    }
    return null;
  }

  const localUnixCandidate = path.join(os.homedir(), ".local", "bin", "agy");
  if (fs.existsSync(localUnixCandidate)) return localUnixCandidate;

  try {
    const out = execFileSync("which", ["agy"], {
      encoding: "utf8",
      timeout: 4000,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

export function fetchAgyModels(forceRefresh = false): AntigravityModelInfo[] {
  const now = Date.now();
  if (!forceRefresh && cachedModels && now - cachedModelsAt < 5 * 60_000) {
    return cachedModels;
  }

  const agy = resolveAgyBin();
  if (!agy) return FALLBACK_MODELS;

  try {
    const out = execFileSync(agy, ["models"], {
      encoding: "utf8",
      timeout: 10_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const parsed: AntigravityModelInfo[] = [];
    for (const rawLine of out.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || !line.includes("\t")) continue;
      const [id, label] = line.split("\t").map((s) => s.trim());
      if (id && label) parsed.push({ id, label });
    }
    if (parsed.length > 0) {
      cachedModels = parsed;
      cachedModelsAt = now;
      return parsed;
    }
  } catch {
    // Fall back gracefully
  }

  return cachedModels ?? FALLBACK_MODELS;
}

export function readAgyDefaultModel(): string | null {
  try {
    const settingsPath = path.join(os.homedir(), ".gemini", "antigravity-cli", "settings.json");
    if (!fs.existsSync(settingsPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(settingsPath, "utf8")) as { model?: unknown };
    return typeof parsed.model === "string" && parsed.model.trim()
      ? parsed.model.trim()
      : null;
  } catch {
    return null;
  }
}

export function getAntigravityStatus(refreshModels = false): AntigravityStatus {
  const agyPath = resolveAgyBin();
  const desktopAddress = process.env.ANTIGRAVITY_LS_ADDRESS?.trim() || null;
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN?.trim() || null;
  const desktopProjectId = process.env.ANTIGRAVITY_PROJECT_ID?.trim() || null;
  const desktopApiAvailable = Boolean(desktopAddress && csrf);

  const defaultEngine: AntigravityEngine | null = agyPath
    ? "agy-cli"
    : desktopApiAvailable
      ? "antigravity-desktop"
      : null;

  return {
    agyInstalled: Boolean(agyPath),
    agyPath,
    desktopApiAvailable,
    desktopAddress,
    desktopProjectId,
    defaultEngine,
    defaultCliModel: readAgyDefaultModel(),
    defaultDesktopModel: "Flash",
    models: fetchAgyModels(refreshModels),
  };
}

/**
 * Calls Antigravity Desktop's documented ConversationService HTTP+JSON API
 * (`ANTIGRAVITY_LS_ADDRESS` + `ANTIGRAVITY_CSRF_TOKEN`) to create a live conversation.
 */
export async function createDesktopConversation(options: {
  title: string;
  prompt: string;
  model?: string;
  tags?: string[];
}): Promise<{ id: string; runState: string; title: string }> {
  const addr = process.env.ANTIGRAVITY_LS_ADDRESS?.trim();
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN?.trim();
  const projectId = process.env.ANTIGRAVITY_PROJECT_ID?.trim();

  if (!addr || !csrf) {
    throw new Error(
      "Chưa có ANTIGRAVITY_LS_ADDRESS / ANTIGRAVITY_CSRF_TOKEN (chỉ khả dụng khi khởi chạy server từ phiên Antigravity). Hãy dùng engine agy-cli."
    );
  }

  const body: Record<string, unknown> = {
    title: options.title,
    tags: options.tags ?? ["viet-2d-video-studio"],
    prompt: [{ text: options.prompt }],
  };
  if (projectId) body.projectId = projectId;
  if (options.model) body.model = options.model;

  const res = await fetch(
    `http://${addr}/product.v1.ConversationService/CreateConversation`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1",
        "x-antigravity-csrf-token": csrf,
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Antigravity Desktop API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    conversation?: {
      id?: string;
      state?: { runState?: string; summary?: string };
      annotations?: { title?: string };
    };
  };

  return {
    id: data.conversation?.id ?? "",
    runState: data.conversation?.state?.runState ?? "RUN_STATE_RUNNING",
    title: data.conversation?.annotations?.title ?? options.title,
  };
}

export async function getDesktopConversationState(
  conversationId: string
): Promise<{ runState: string; summary: string; updateTime?: string }> {
  const addr = process.env.ANTIGRAVITY_LS_ADDRESS?.trim();
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN?.trim();
  if (!addr || !csrf) {
    throw new Error("Antigravity Desktop API is not configured.");
  }

  const res = await fetch(
    `http://${addr}/product.v1.ConversationService/GetConversation`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1",
        "x-antigravity-csrf-token": csrf,
      },
      body: JSON.stringify({ conversationId }),
    }
  );

  if (!res.ok) {
    throw new Error(`GetConversation failed (${res.status})`);
  }

  const data = (await res.json()) as {
    conversation?: { state?: { runState?: string; summary?: string; updateTime?: string } };
    state?: { runState?: string; summary?: string; updateTime?: string };
  };
  const st = data.conversation?.state ?? data.state;
  return {
    runState: st?.runState ?? "RUN_STATE_IDLE",
    summary: st?.summary ?? "",
    updateTime: st?.updateTime,
  };
}

export interface AgentStreamEvent {
  stepKey: string;
  kind: "init" | "tool" | "thinking" | "response" | "phase" | "error";
  state: "active" | "done" | "error";
  title: string;
  detail?: string;
  durationSec?: number;
  tokens?: number;
  time: string;
}

export interface SpawnAgyOptions {
  prompt: string;
  cwd: string;
  model?: string;
  mode?: "auto" | "accept-edits" | "plan";
  onLog: (chunk: string) => void;
  onEvent?: (ev: AgentStreamEvent) => void;
  onExit: (code: number | null) => void;
}

function shortWorkspacePath(raw: unknown, cwd: string): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  const cleaned = raw.trim();
  const rel = path.relative(cwd, cleaned);
  if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) {
    return rel.replace(/\\/g, "/");
  }
  return cleaned.replace(/\\/g, "/");
}

function trimCleanText(text: string, maxLen: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen);
  const lastBreak = Math.max(slice.lastIndexOf("\n"), slice.lastIndexOf(" "));
  const cut = lastBreak > maxLen * 0.65 ? slice.slice(0, lastBreak) : slice;
  return `${cut.trimEnd()}…`;
}

function summarizeToolStep(
  toolName: string,
  params: Record<string, unknown> | undefined,
  output: unknown,
  cwd: string
): { title: string; detail?: string } {
  const name = (toolName || "tool").toLowerCase();
  const target =
    params?.Path ??
    params?.path ??
    params?.TargetFile ??
    params?.AbsolutePath ??
    params?.DirectoryPath ??
    params?.CommandLine ??
    params?.Query ??
    params?.query ??
    "";
  const relTarget = shortWorkspacePath(target, cwd);
  const outStr = typeof output === "string" ? output.trim().slice(0, 140) : undefined;

  if (name === "read_file" || name === "view_file") {
    return {
      title: `Đọc file: ${relTarget || "tài liệu"}`,
      detail: outStr,
    };
  }
  if (name === "write_file" || name === "write_to_file") {
    return {
      title: `Ghi file: ${relTarget || "tệp mới"}`,
      detail: outStr,
    };
  }
  if (
    name === "edit_file" ||
    name === "replace_file_content" ||
    name === "multi_replace_file_content"
  ) {
    return {
      title: `Chỉnh sửa file: ${relTarget || "tệp"}`,
      detail: outStr,
    };
  }
  if (name === "list_dir" || name === "find_by_name" || name === "grep_search") {
    return {
      title: `Tìm kiếm dự án (${toolName}): ${relTarget || String(target).slice(0, 60)}`,
      detail: outStr,
    };
  }
  if (name === "search_web") {
    return {
      title: `Tra cứu web: ${String(target).slice(0, 80)}`,
      detail: outStr,
    };
  }
  if (name === "run_command") {
    return {
      title: `Chạy lệnh: ${String(target).slice(0, 80)}`,
      detail: outStr,
    };
  }
  return {
    title: `Công cụ ${toolName}${relTarget ? `: ${relTarget}` : ""}`,
    detail: outStr,
  };
}

/**
 * Spawns the official Antigravity CLI (`agy`) in non-interactive `--print` mode
 * using `--output-format stream-json` so every tool call (read_file, write_file,
 * edit_file), reasoning turn, and response text delta streams live in real time!
 */
export function spawnAgyPrompt(options: SpawnAgyOptions): ChildProcess {
  const agy = resolveAgyBin();
  if (!agy) {
    throw new Error(
      "Không tìm thấy Antigravity CLI (`agy`). Hãy cài đặt `agy` hoặc cấu hình biến môi trường AGY_BIN."
    );
  }

  const args = [
    "--mode",
    options.mode ?? "accept-edits",
    "--output-format",
    "stream-json",
  ];

  if (options.model && options.model !== "default") {
    args.push("--model", options.model);
  }

  // `--print` takes the prompt as its value (`--print <prompt>`), so it MUST come last after all other flags.
  args.push("--print", options.prompt);

  const child = spawn(agy, args, {
    cwd: options.cwd,
    shell: false,
    windowsHide: true,
    env: {
      ...process.env,
      PYTHONUTF8: "1",
      FORCE_COLOR: "0",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let stdoutBuf = "";
  let inResponseStream = false;
  const responseAccum = new Map<number, string>();

  const handleJsonLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line) return;

    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(line) as Record<string, unknown>;
    } catch {
      // Plain text fallback line
      options.onLog(line + "\n");
      return;
    }

    const now = new Date().toISOString();
    const evType = String(msg.event || "");

    if (evType === "init") {
      const initObj = (msg.init as Record<string, unknown>) || {};
      const model = String(initObj.model || options.model || "mặc định");
      options.onLog(`[Antigravity] Khởi chạy phiên (${model})\n`);
      options.onEvent?.({
        stepKey: `agy-init-${String(msg.conversation_id || "0")}`,
        kind: "init",
        state: "done",
        title: `Kết nối Antigravity (${model})`,
        detail: `Workspace: ${options.cwd}`,
        time: now,
      });
      return;
    }

    if (evType === "step_update") {
      const su = (msg.step_update as Record<string, unknown>) || {};
      const stepIdx = Number(su.step_index ?? 0);
      const stepType = String(su.step_type || "");
      const stateRaw = String(su.state || "ACTIVE").toUpperCase();
      const state: "active" | "done" | "error" =
        stateRaw === "DONE" ? "done" : stateRaw === "ERROR" || stateRaw === "FAILED" ? "error" : "active";
      const dur = typeof su.duration_seconds === "number" ? Number(su.duration_seconds.toFixed(2)) : undefined;
      const usage = su.usage as { total_tokens?: number; thinking_tokens?: number } | undefined;
      const stepKey = `agy-${String(su.conversation_id || "s")}-${stepIdx}`;

      if (stepType === "tool") {
        if (inResponseStream) {
          options.onLog("\n");
          inResponseStream = false;
        }
        const toolInfo = (su.tool_info as Record<string, unknown>) || {};
        const toolName = String(su.tool_name || toolInfo.name || "tool");
        const params = toolInfo.parameters as Record<string, unknown> | undefined;
        const sum = summarizeToolStep(toolName, params, toolInfo.output, options.cwd);

        if (state === "active") {
          options.onLog(`  ▸ ${sum.title}...\n`);
        } else {
          const extra = [sum.detail, dur !== undefined ? `${dur}s` : null].filter(Boolean).join(" · ");
          options.onLog(`  ✓ ${sum.title}${extra ? ` (${extra})` : ""}\n`);
        }

        options.onEvent?.({
          stepKey,
          kind: "tool",
          state,
          title: sum.title,
          detail: sum.detail,
          durationSec: dur,
          time: now,
        });
        return;
      }

      if (stepType === "agent_response") {
        const delta = typeof su.text_delta === "string" ? su.text_delta : "";
        const thoughtDelta = typeof su.thinking_delta === "string" ? su.thinking_delta : "";

        if (thoughtDelta) {
          options.onEvent?.({
            stepKey: `${stepKey}-think`,
            kind: "thinking",
            state: "active",
            title: "Antigravity đang phân tích & lên phương án…",
            time: now,
          });
        }

        if (delta) {
          if (!inResponseStream) {
            options.onLog("\n");
            inResponseStream = true;
          }
          options.onLog(delta);
          const prev = responseAccum.get(stepIdx) || "";
          const next = prev.length < 8000 ? (prev + delta).slice(0, 8000) : prev;
          responseAccum.set(stepIdx, next);
          options.onEvent?.({
            stepKey,
            kind: "response",
            state: "active",
            title: "Antigravity đang trả lời…",
            detail: trimCleanText(next, 320),
            time: now,
          });
        }

        if (state === "done") {
          if (inResponseStream) {
            options.onLog("\n");
            inResponseStream = false;
          }
          const full = (responseAccum.get(stepIdx) || "").trim();
          const tok = usage?.total_tokens;
          if (full) {
            options.onEvent?.({
              stepKey,
              kind: "response",
              state: "done",
              title: "Phản hồi từ Antigravity",
              detail: trimCleanText(full, 2400),
              durationSec: dur,
              tokens: tok,
              time: now,
            });
          } else if (dur !== undefined || tok) {
            options.onEvent?.({
              stepKey: `${stepKey}-think`,
              kind: "thinking",
              state: "done",
              title: "Hoàn tất lượt suy luận",
              durationSec: dur,
              tokens: tok,
              time: now,
            });
          }
        }
        return;
      }
    }

    if (evType === "error") {
      const errMsg = String(msg.error || msg.message || line);
      options.onLog(`\n[ERROR] ${errMsg}\n`);
      options.onEvent?.({
        stepKey: `agy-err-${Date.now()}`,
        kind: "error",
        state: "error",
        title: "Lỗi từ Antigravity",
        detail: errMsg,
        time: now,
      });
    }
  };

  child.stdout?.on("data", (buf: Buffer) => {
    stdoutBuf += buf.toString("utf8");
    const lines = stdoutBuf.split(/\r?\n/);
    stdoutBuf = lines.pop() ?? "";
    for (const line of lines) {
      handleJsonLine(line);
    }
  });

  child.stderr?.on("data", (buf: Buffer) => {
    const text = buf.toString("utf8");
    options.onLog(text);
  });

  child.on("error", (err) => {
    options.onLog(`\n[ERROR] Không thể chạy agy: ${err.message}\n`);
    options.onExit(1);
  });

  child.on("close", (code) => {
    if (stdoutBuf.trim()) {
      handleJsonLine(stdoutBuf);
      stdoutBuf = "";
    }
    options.onExit(code);
  });

  return child;
}
