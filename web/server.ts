import { execFile, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import {
  ASPECT_RATIOS,
  BGM_PRESETS,
  BUILTIN_LOTTIE_PRESETS,
  FONT_PRESETS,
  MEDIA_LAYOUTS,
  MOTION_25D_VARIANTS,
  STAGE_3D_PRESETS,
  THEME_NAMES,
  VIDEO_MODES,
  VIENEU_VOICES,
  type AspectRatio,
  type BgmPreset,
  type SceneMediaSpec,
} from "../src/types/storyboard";
import { ensureBgmPresetWav } from "../scripts/lib/audio-synth";
import {
  getMediaSettingsSnapshot,
  saveMediaSettings,
  type UpdateMediaSettingsInput,
} from "../scripts/lib/env-store";
import {
  ART_STYLE_PROMPTS,
  downloadMediaToCache,
  searchStockMedia,
} from "../scripts/lib/media-gen";
import { ensureActiveProjectFiles, getProjectPaths } from "../scripts/lib/project-io";
import { lintProject } from "../scripts/lib/storyboard-lint";
import {
  loadStudioConfig,
  type ImageProviderMode,
  type StockProviderMode,
} from "../scripts/lib/studio-config";
import { synthesizeScenesBatch } from "../scripts/lib/vieneu-tts";
import {
  getAntigravityStatus,
  type AntigravityEngine,
} from "./lib/antigravity";
import {
  deriveCleanTopicForSlug,
  getUploadedDocsDir,
  ingestReferencedDocuments,
  isSupportedDocumentExt,
  probeUploadedDocument,
  resolveWorkspaceDocStagingDir,
  type IngestedDocument,
  type UploadedDocRef,
} from "./lib/doc-ingest";
import { JobManager } from "./lib/jobs";
import {
  assertSafeId,
  buildCreateVideoPrompt,
  buildGenerateContentTemplatePrompt,
  buildGenerateStylePrompt,
  buildReviseVideoPrompt,
  deleteContentTemplate,
  deleteStyle,
  deleteVideoProject,
  getVideoDetail,
  listContentTemplates,
  listStyles,
  listVideos,
  saveContentTemplate,
  saveStyle,
  saveVideoStoryboard,
  slugifyVietnamese,
  updateSceneMedia,
  updateVideoDisplaySettings,
  type AttachedMediaItem,
  type ContentTemplateItem,
  type CreateVideoPromptInput,
  type VideoDisplaySettingsPatch,
} from "./lib/store";
import {
  buildCreateSlidePrompt,
  buildReviseSlidePrompt,
  deleteSlideDeck,
  deleteStudioImage,
  generateStudioImages,
  getImagesDir,
  getSlideDeckDetail,
  getSlideDeckDir,
  listSlideDecks,
  listStudioImages,
  saveSlideDeckJson,
  type StudioImageAspect,
  type StudioImageItem,
} from "./lib/studio-assets";
import {
  normalizePosterAspect,
  pickPosterStylePreset,
  resolveUploadedPosterAsset,
  saveUploadedPosterAsset,
  shouldUsePosterEngine,
  type ImageCreationMode,
  type UploadedPosterAssetRef,
} from "./lib/poster-studio";

const config = loadStudioConfig();
const jobManager = new JobManager(config);
const inFlightVoiceDemos = new Map<string, Promise<string>>();
const PUBLIC_DIR = path.join(config.workspaceRoot, "web", "public");
const PORT = Number(process.env.STUDIO_WEB_PORT || process.env.PORT || 4400);
const HOST = "127.0.0.1";
const TOKEN_FILE = path.join(config.paths.cacheDir, "agent-token.txt");

function generateAgentToken(): string {
  const seg = () => crypto.randomBytes(2).toString("hex").toUpperCase();
  return `LCC-${seg()}-${seg()}-${seg()}-${seg()}`;
}

function loadOrCreateAgentToken(): string {
  const fromEnv = process.env.AGENT_TOKEN?.trim();
  if (fromEnv && fromEnv.length >= 8) return fromEnv;
  if (fs.existsSync(TOKEN_FILE)) {
    const saved = fs.readFileSync(TOKEN_FILE, "utf8").trim();
    if (saved.length >= 8) return saved;
  }
  const fresh = generateAgentToken();
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
  fs.writeFileSync(TOKEN_FILE, fresh + "\n", "utf8");
  return fresh;
}

let activeAgentToken = loadOrCreateAgentToken();

interface AgentUpdateStatus {
  supported: boolean;
  reason?: string;
  offline?: boolean;
  branch?: string;
  localCommit?: string;
  localSubject?: string;
  remoteCommit?: string;
  behindCount: number;
  hasUpdate: boolean;
  recentChanges: string[];
  dirty: boolean;
  supervised: boolean;
  checkedAt: string;
}

let cachedUpdateStatus: { expiresAt: number; data: AgentUpdateStatus } | null = null;
let updateInProgress = false;

function normalizeGitSafeDir(dirPath: string): string {
  const normalized = dirPath.replace(/\\/g, "/");
  const trimmed = normalized.length > 3 ? normalized.replace(/\/+$/, "") : normalized;
  return /^[a-z]:/.test(trimmed) ? trimmed[0].toUpperCase() + trimmed.slice(1) : trimmed;
}

const GIT_SAFE_DIRECTORY_ARGS: string[] = (() => {
  const dirs = new Set<string>([normalizeGitSafeDir(config.workspaceRoot)]);
  try {
    dirs.add(normalizeGitSafeDir(fs.realpathSync(config.workspaceRoot)));
  } catch {}
  const args: string[] = [];
  for (const dir of dirs) {
    args.push("-c", `safe.directory=${dir}`);
  }
  args.push("-c", "safe.directory=*");
  return args;
})();

function runGit(
  args: string[],
  timeoutMs = 10000
): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execFile(
      "git",
      [...GIT_SAFE_DIRECTORY_ARGS, ...args],
      {
        cwd: config.workspaceRoot,
        timeout: timeoutMs,
        windowsHide: true,
        encoding: "utf8",
        maxBuffer: 2 * 1024 * 1024,
      },
      (err, stdout, stderr) => {
        resolve({
          ok: !err,
          stdout: (stdout || "").trim(),
          stderr: (stderr || "").trim(),
        });
      }
    );
  });
}

function runNpmInstallInWorkspace(): Promise<{ ok: boolean; output: string }> {
  return new Promise((resolve) => {
    const env = {
      ...process.env,
      TEMP: config.paths.tempDir,
      TMP: config.paths.tempDir,
      TMPDIR: config.paths.tempDir,
      npm_config_cache: config.paths.npmCacheDir,
      PUPPETEER_CACHE_DIR: config.paths.browserCacheDir,
    };
    const isWin = process.platform === "win32";
    const bin = isWin ? process.env.ComSpec || "cmd.exe" : "npm";
    const args = isWin
      ? ["/d", "/s", "/c", "npm", "install", "--no-audit", "--no-fund"]
      : ["install", "--no-audit", "--no-fund"];

    execFile(
      bin,
      args,
      {
        cwd: config.workspaceRoot,
        env,
        timeout: 180_000,
        windowsHide: true,
        encoding: "utf8",
        maxBuffer: 8 * 1024 * 1024,
      },
      (err, stdout, stderr) => {
        resolve({
          ok: !err,
          output: `${stdout || ""}\n${stderr || ""}`.trim(),
        });
      }
    );
  });
}

async function getAgentUpdateStatus(forceRefresh = false): Promise<AgentUpdateStatus> {
  const now = Date.now();
  if (!forceRefresh && cachedUpdateStatus && cachedUpdateStatus.expiresAt > now) {
    return cachedUpdateStatus.data;
  }

  const supervised = process.env.STUDIO_SUPERVISED === "1";
  const checkedAt = new Date().toISOString();
  const gitDir = path.join(config.workspaceRoot, ".git");
  if (!fs.existsSync(gitDir)) {
    const res: AgentUpdateStatus = {
      supported: false,
      reason: "Thư mục cài đặt không phải git repository (tải ZIP thủ công).",
      behindCount: 0,
      hasUpdate: false,
      recentChanges: [],
      dirty: false,
      supervised,
      checkedAt,
    };
    cachedUpdateStatus = { expiresAt: now + 180_000, data: res };
    return res;
  }

  const [branchRes, localRes, subjectRes, dirtyRes] = await Promise.all([
    runGit(["rev-parse", "--abbrev-ref", "HEAD"]),
    runGit(["rev-parse", "--short", "HEAD"]),
    runGit(["log", "-1", "--pretty=%s"]),
    runGit(["status", "--porcelain", "--untracked-files=no"]),
  ]);

  const branch =
    branchRes.ok && branchRes.stdout && branchRes.stdout !== "HEAD"
      ? branchRes.stdout
      : "main";
  const localCommit = localRes.ok ? localRes.stdout : "";
  const localSubject = subjectRes.ok ? subjectRes.stdout : "";
  const dirty = Boolean(dirtyRes.ok && dirtyRes.stdout.length > 0);

  const fetchRes = await runGit(["fetch", "origin", branch, "--quiet"], 8000);
  if (!fetchRes.ok) {
    const res: AgentUpdateStatus = {
      supported: true,
      offline: true,
      branch,
      localCommit,
      localSubject,
      behindCount: 0,
      hasUpdate: false,
      recentChanges: [],
      dirty,
      supervised,
      checkedAt,
    };
    cachedUpdateStatus = { expiresAt: now + 60_000, data: res };
    return res;
  }

  const [remoteRes, behindRes, logRes] = await Promise.all([
    runGit(["rev-parse", "--short", `origin/${branch}`]),
    runGit(["rev-list", "--count", `HEAD..origin/${branch}`]),
    runGit(["log", "--pretty=%s", "-n", "5", `HEAD..origin/${branch}`]),
  ]);

  const behindCount = behindRes.ok ? Math.max(0, Number.parseInt(behindRes.stdout, 10) || 0) : 0;
  const recentChanges =
    logRes.ok && logRes.stdout
      ? logRes.stdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
      : [];

  const res: AgentUpdateStatus = {
    supported: true,
    offline: false,
    branch,
    localCommit,
    localSubject,
    remoteCommit: remoteRes.ok ? remoteRes.stdout : localCommit,
    behindCount,
    hasUpdate: behindCount > 0,
    recentChanges,
    dirty,
    supervised,
    checkedAt,
  };
  cachedUpdateStatus = { expiresAt: now + 180_000, data: res };
  return res;
}

async function performAgentOneTapUpdate(): Promise<{
  updated: boolean;
  previousCommit: string;
  currentCommit: string;
  depsInstalled: boolean;
  autoRestarting: boolean;
  message: string;
}> {
  if (updateInProgress) {
    throw Object.assign(new Error("Quá trình cập nhật đang chạy, vui lòng đợi vài giây."), {
      statusCode: 409,
    });
  }
  const hasRunningJob = jobManager.listJobs().some((j) => j.status === "running");
  if (hasRunningJob) {
    throw Object.assign(
      new Error("Đang có tiến trình tạo Video/Poster/Slide chạy dở — hãy đợi xong rồi cập nhật."),
      { statusCode: 409 }
    );
  }
  if (!fs.existsSync(path.join(config.workspaceRoot, ".git"))) {
    throw Object.assign(
      new Error("Bản cài hiện tại không dùng Git — hãy chạy lại lệnh cài 1 dòng để cập nhật."),
      { statusCode: 400 }
    );
  }

  updateInProgress = true;
  try {
    const dirtyRes = await runGit(["status", "--porcelain", "--untracked-files=no"]);
    if (dirtyRes.ok && dirtyRes.stdout.length > 0) {
      throw Object.assign(
        new Error("Phát hiện tệp mã nguồn đang sửa cục bộ chưa commit — không tự ghi đè để bảo vệ code của bạn."),
        { statusCode: 409 }
      );
    }

    const branchRes = await runGit(["rev-parse", "--abbrev-ref", "HEAD"]);
    const branch =
      branchRes.ok && branchRes.stdout && branchRes.stdout !== "HEAD"
        ? branchRes.stdout
        : "main";
    const prevFullRes = await runGit(["rev-parse", "HEAD"]);
    const prevShortRes = await runGit(["rev-parse", "--short", "HEAD"]);
    const previousFull = prevFullRes.stdout;
    const previousCommit = prevShortRes.stdout;

    const fetchRes = await runGit(["fetch", "origin", branch, "--quiet"], 12_000);
    if (!fetchRes.ok) {
      throw Object.assign(
        new Error(`Không thể kết nối GitHub để tải bản mới (${fetchRes.stderr || "kiểm tra mạng"}).`),
        { statusCode: 502 }
      );
    }

    const pullRes = await runGit(["pull", "--ff-only", "origin", branch], 20_000);
    if (!pullRes.ok) {
      throw Object.assign(
        new Error(`Không thể tự cập nhật nhanh (git pull --ff-only thất bại): ${pullRes.stderr || pullRes.stdout}`),
        { statusCode: 409 }
      );
    }

    const currFullRes = await runGit(["rev-parse", "HEAD"]);
    const currShortRes = await runGit(["rev-parse", "--short", "HEAD"]);
    const currentFull = currFullRes.stdout;
    const currentCommit = currShortRes.stdout;
    const updated = Boolean(previousFull && currentFull && previousFull !== currentFull);

    let depsInstalled = false;
    if (updated) {
      const diffRes = await runGit(["diff", "--name-only", previousFull, currentFull]);
      const changedFiles = (diffRes.stdout || "").split(/\r?\n/).map((s) => s.trim());
      if (changedFiles.includes("package.json") || changedFiles.includes("package-lock.json")) {
        const npmRes = await runNpmInstallInWorkspace();
        if (!npmRes.ok) {
          throw Object.assign(
            new Error(`Đã tải mã mới (${currentCommit}) nhưng npm install lỗi: ${npmRes.output.slice(-300)}`),
            { statusCode: 500 }
          );
        }
        depsInstalled = true;
      }
      ensureActiveProjectFiles(config);
    }

    cachedUpdateStatus = null;
    const autoRestarting = updated && process.env.STUDIO_SUPERVISED === "1";
    const message = !updated
      ? `Local Agent đã ở phiên bản mới nhất (${currentCommit}).`
      : autoRestarting
        ? `Đã cập nhật ${previousCommit} → ${currentCommit}. Đang tự khởi động lại Local Agent…`
        : `Đã cập nhật ${previousCommit} → ${currentCommit}. Hãy khởi động lại cửa sổ Local Agent để áp dụng.`;

    return {
      updated,
      previousCommit,
      currentCommit,
      depsInstalled,
      autoRestarting,
      message,
    };
  } finally {
    updateInProgress = false;
  }
}

function rotateAgentToken(): string {
  const fresh = generateAgentToken();
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
  fs.writeFileSync(TOKEN_FILE, fresh + "\n", "utf8");
  activeAgentToken = fresh;
  return fresh;
}

function loadConfiguredWebUiUrl(): string {
  const fromEnv = (process.env.WEB_UI_URL || "").trim().replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  try {
    const cfgFile = path.join(config.workspaceRoot, "studio.config.json");
    if (fs.existsSync(cfgFile)) {
      const raw = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
      if (typeof raw.web?.publicUrl === "string" && raw.web.publicUrl.trim()) {
        return raw.web.publicUrl.trim().replace(/\/+$/, "");
      }
    }
  } catch {
    // ignore
  }
  return "";
}

function openExternalBrowser(targetUrl: string): void {
  try {
    if (process.platform === "win32") {
      // rundll32 avoids cmd.exe & escaping pitfalls on query-string URLs
      const child = spawn("rundll32.exe", ["url.dll,FileProtocolHandler", targetUrl], {
        detached: true,
        stdio: "ignore",
        windowsHide: true,
      });
      child.unref();
    } else if (process.platform === "darwin") {
      const child = spawn("open", [targetUrl], { detached: true, stdio: "ignore" });
      child.unref();
    } else {
      const child = spawn("xdg-open", [targetUrl], { detached: true, stdio: "ignore" });
      child.unref();
    }
  } catch {
    // ignore if headless or no default browser
  }
}

function loadConfiguredAllowedOrigins(): string[] {
  const out = new Set<string>();
  const publicUrl = loadConfiguredWebUiUrl();
  if (publicUrl) {
    try {
      const parsed = new URL(publicUrl);
      if (parsed.origin && parsed.origin !== "null") {
        out.add(parsed.origin);
      }
    } catch {
      // ignore invalid URL
    }
  }
  const envRaw = process.env.STUDIO_ALLOWED_ORIGINS || "";
  for (const s of envRaw.split(",")) {
    const cleaned = s.trim().replace(/\/+$/, "");
    if (cleaned) out.add(cleaned);
  }
  try {
    const cfgFile = path.join(config.workspaceRoot, "studio.config.json");
    if (fs.existsSync(cfgFile)) {
      const raw = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
      if (Array.isArray(raw.web?.allowedOrigins)) {
        for (const s of raw.web.allowedOrigins) {
          if (typeof s === "string" && s.trim()) {
            out.add(s.trim().replace(/\/+$/, ""));
          }
        }
      }
    }
  } catch {
    // ignore
  }
  return Array.from(out);
}

function isLocalOriginString(origin: string): boolean {
  return (
    origin === `http://${HOST}:${PORT}` ||
    origin === `http://localhost:${PORT}` ||
    /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin)
  );
}

function isSameOriginLocal(req: IncomingMessage): boolean {
  const origin = (req.headers.origin || "").trim();
  if (origin) {
    return (
      origin === `http://${HOST}:${PORT}` ||
      origin === `http://localhost:${PORT}`
    );
  }
  // For <img> / <video> / <audio> cross-origin requests where browser sends Referer instead of Origin
  const referer = (req.headers.referer || "").trim();
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return (
        refOrigin === `http://${HOST}:${PORT}` ||
        refOrigin === `http://localhost:${PORT}`
      );
    } catch {
      return false;
    }
  }
  return true;
}

function isAllowedRemoteOrigin(origin: string): boolean {
  const clean = origin.trim().replace(/\/+$/, "");
  if (!clean) return false;
  if (isLocalOriginString(clean)) return true;
  if (/^https:\/\/[a-z0-9][a-z0-9-]*\.vercel\.app$/i.test(clean)) return true;
  const extra = loadConfiguredAllowedOrigins();
  if (extra.includes("*")) return /^https:\/\//i.test(clean);
  return extra.includes(clean);
}

function isAllowedOrigin(req: IncomingMessage): boolean {
  const origin = (req.headers.origin || "").trim();
  if (!origin) return true;
  return isAllowedRemoteOrigin(origin);
}

function applyCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
  const origin = (req.headers.origin || "").trim();
  if (origin && isAllowedRemoteOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Agent-Token, X-Filename");
    res.setHeader("Access-Control-Allow-Private-Network", "true");
    res.setHeader("Access-Control-Max-Age", "86400");
    res.setHeader("Vary", "Origin");
  }
  // Allow cross-origin <img>/<video>/<audio> from Vercel UI while still gated by Pairing Token
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
}

function extractRequestToken(req: IncomingMessage, url: URL): string {
  const headerToken = req.headers["x-agent-token"];
  if (typeof headerToken === "string" && headerToken.trim()) {
    return headerToken.trim();
  }
  const qToken = url.searchParams.get("token");
  return qToken ? qToken.trim() : "";
}

function tokensEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function isAuthorizedRequest(req: IncomingMessage, url: URL): boolean {
  if (isSameOriginLocal(req)) return true;
  const supplied = extractRequestToken(req, url);
  return tokensEqual(supplied, activeAgentToken);
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".wav": "audio/wav",
  ".ps1": "text/plain; charset=utf-8",
  ".sh": "text/plain; charset=utf-8",
};

const ALLOWED_MEDIA_EXTS: Record<string, "image" | "video" | "lottie"> = {
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".webp": "image",
  ".mp4": "video",
  ".webm": "video",
  ".mov": "video",
  ".m4v": "video",
  ".json": "lottie",
};

async function streamUploadToFile(
  req: IncomingMessage,
  destPath: string,
  maxBytes = 250 * 1024 * 1024
): Promise<number> {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  return new Promise<number>((resolve, reject) => {
    const out = fs.createWriteStream(destPath);
    let total = 0;
    let aborted = false;
    req.on("data", (chunk: Buffer) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        out.destroy();
        try { fs.rmSync(destPath, { force: true }); } catch {}
        reject(new Error("Tệp vượt quá giới hạn 250 MB."));
        req.destroy();
        return;
      }
      out.write(chunk);
    });
    req.on("end", () => {
      if (aborted) return;
      out.end(() => resolve(total));
    });
    req.on("error", (err) => {
      aborted = true;
      out.destroy();
      try { fs.rmSync(destPath, { force: true }); } catch {}
      reject(err);
    });
  });
}

function isAllowedHost(req: IncomingMessage): boolean {
  const host = (req.headers.host || "").toLowerCase();
  return (
    host === `${HOST}:${PORT}` ||
    host === `localhost:${PORT}` ||
    host === HOST ||
    host === "localhost"
  );
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

async function readJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage,
  maxBytes = 2 * 1024 * 1024
): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on("data", (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Dữ liệu gửi lên vượt quá giới hạn 2 MB."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({} as T);
        return;
      }
      try {
        resolve(JSON.parse(raw) as T);
      } catch {
        reject(new Error("Body JSON không hợp lệ."));
      }
    });
    req.on("error", reject);
  });
}

function serveFileWithRange(
  req: IncomingMessage,
  res: ServerResponse,
  filePath: string,
  options: { download?: boolean } = {}
): void {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    sendJson(res, 404, { error: "Không tìm thấy tệp." });
    return;
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const range = req.headers.range;
  const baseName = path.basename(filePath);
  const asciiFallback = baseName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  const extraHeaders: Record<string, string> = options.download
    ? {
        "Content-Disposition": `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(baseName)}`,
      }
    : {};

  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
    if (start >= stat.size || start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
      ...extraHeaders,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": ext === ".html" ? "no-store" : "no-cache",
    ...extraHeaders,
  });
  fs.createReadStream(filePath).pipe(res);
}

function resolveRequestedEngine(raw?: string): AntigravityEngine {
  const status = getAntigravityStatus();
  if (raw === "antigravity-desktop" && status.desktopApiAvailable) {
    return "antigravity-desktop";
  }
  if (raw === "agy-cli" && status.agyInstalled) {
    return "agy-cli";
  }
  if (status.defaultEngine) return status.defaultEngine;
  throw new Error(
    "Chưa kết nối được Antigravity CLI (`agy`) hay Desktop API. Hãy cài đặt `agy` và đăng nhập."
  );
}

function getVoiceDemoPath(voice: string): string {
  const dir = path.join(config.paths.cacheDir, "audio", "voice-demos");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `demo-${slugifyVietnamese(voice)}.wav`);
}

function listCachedVoiceDemos(): string[] {
  return VIENEU_VOICES.filter((v) => fs.existsSync(getVoiceDemoPath(v)));
}

async function ensureVoiceDemoWav(
  voice: string,
  options: { offline?: boolean; force?: boolean } = {}
): Promise<string> {
  const outFile = getVoiceDemoPath(voice);
  if (!options.force && fs.existsSync(outFile)) {
    return outFile;
  }

  const key = `${voice}:${options.offline ? "offline" : "auto"}`;
  const existing = inFlightVoiceDemos.get(key);
  if (existing) return existing;

  const taskPromise = (async () => {
    const sampleText = `Xin chào, tôi là ${voice}, giọng đọc của Lộc Chôm Chỉa. Chúc bạn tạo được thật nhiều video thú vị!`;
    await synthesizeScenesBatch(
      config,
      [
        {
          id: `demo-${slugifyVietnamese(voice)}`,
          text: sampleText,
          voice,
          outFile,
        },
      ],
      {
        providerOverride: options.offline ? "vieneu-local" : undefined,
        forceRefresh: Boolean(options.force),
      }
    );
    return outFile;
  })();

  inFlightVoiceDemos.set(key, taskPromise);
  try {
    return await taskPromise;
  } finally {
    inFlightVoiceDemos.delete(key);
  }
}

async function handleApi(
  req: IncomingMessage,
  res: ServerResponse,
  url: URL
): Promise<boolean> {
  const method = req.method || "GET";
  const p = url.pathname;

  if (method !== "GET" && method !== "HEAD" && !isAllowedOrigin(req)) {
    sendJson(res, 403, { error: "Origin không được phép." });
    return true;
  }

  // Local Agent health ping (safe read-only discovery for Vercel Web UI)
  if (method === "GET" && p === "/api/agent/ping") {
    const status = getAntigravityStatus(false);
    sendJson(res, 200, {
      ok: true,
      mode: "local-agent",
      version: "2.0",
      host: HOST,
      port: PORT,
      requiresToken: !isSameOriginLocal(req),
      authorized: isAuthorizedRequest(req, url),
      antigravityReady: status.agyInstalled || status.desktopApiAvailable,
    });
    return true;
  }

  // Enforce Pairing Token for every cross-origin remote API call
  if (!isAuthorizedRequest(req, url)) {
    sendJson(res, 401, {
      error: "Thiếu hoặc sai Mã ghép nối Local Agent (Agent Token).",
      code: "AUTH_REQUIRED",
    });
    return true;
  }

  if (method === "GET" && p === "/api/agent/info") {
    sendJson(res, 200, {
      agentUrl: `http://${HOST}:${PORT}`,
      token: activeAgentToken,
      allowedOrigins: loadConfiguredAllowedOrigins(),
      webUiUrl: loadConfiguredWebUiUrl(),
      outputDir: config.paths.outputDir,
      sameOrigin: isSameOriginLocal(req),
    });
    return true;
  }

  if (method === "POST" && p === "/api/agent/rotate-token") {
    const nextToken = rotateAgentToken();
    sendJson(res, 200, { token: nextToken });
    return true;
  }

  if (method === "GET" && p === "/api/agent/update-status") {
    const refresh = url.searchParams.get("refresh") === "1";
    const status = await getAgentUpdateStatus(refresh);
    sendJson(res, 200, status);
    return true;
  }

  if (method === "POST" && p === "/api/agent/update") {
    try {
      const result = await performAgentOneTapUpdate();
      sendJson(res, 200, { ok: true, ...result });
      if (result.autoRestarting) {
        setTimeout(() => {
          console.log(
            `\n  [Cap nhat] Da tai phien ban moi (${result.currentCommit}) — dang khoi dong lai Local Agent...`
          );
          server.close(() => process.exit(75));
          setTimeout(() => process.exit(75), 1500).unref();
        }, 350);
      }
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      sendJson(res, e.statusCode || 500, { error: e.message || "Cập nhật thất bại." });
    }
    return true;
  }

  // Voice & BGM audio demo preview endpoints
  if (method === "GET" && p === "/api/audio/voice-preview") {
    const voice = (url.searchParams.get("voice") || "").trim();
    if (!(VIENEU_VOICES as readonly string[]).includes(voice)) {
      sendJson(res, 400, { error: `Giọng đọc không hợp lệ: "${voice}"` });
      return true;
    }
    const offline = url.searchParams.get("offline") === "1";
    const force = url.searchParams.get("force") === "1";
    const wavPath = await ensureVoiceDemoWav(voice, { offline, force });
    serveFileWithRange(req, res, wavPath);
    return true;
  }

  if (method === "GET" && p === "/api/audio/bgm-preview") {
    const preset = (url.searchParams.get("preset") || "").trim() as BgmPreset;
    if (
      !preset ||
      preset === "none" ||
      !(BGM_PRESETS as readonly string[]).includes(preset)
    ) {
      sendJson(res, 400, { error: `Nhạc nền không hợp lệ: "${preset}"` });
      return true;
    }
    const wavPath = ensureBgmPresetWav(config.paths.cacheDir, preset);
    serveFileWithRange(req, res, wavPath);
    return true;
  }

  // Bootstrap snapshot
  if (method === "GET" && p === "/api/bootstrap") {
    const refreshModels = url.searchParams.get("refresh") === "1";
    sendJson(res, 200, {
      status: getAntigravityStatus(refreshModels),
      workspace: {
        outputDir: config.paths.outputDir,
        projectsDir: config.paths.projectsDir,
        defaultVoice: config.tts.defaultVoice,
        defaultAspect: config.branding.defaultAspect,
        channelName: config.branding.channelName,
      },
      options: {
        voices: [...VIENEU_VOICES],
        cachedVoiceDemos: listCachedVoiceDemos(),
        themes: [...THEME_NAMES],
        fontPresets: [...FONT_PRESETS],
        bgmPresets: [...BGM_PRESETS],
        aspects: [...ASPECT_RATIOS],
        videoModes: [...VIDEO_MODES],
        artStyles: Object.keys(ART_STYLE_PROMPTS),
        stage3dPresets: [...STAGE_3D_PRESETS],
        motion25dVariants: [...MOTION_25D_VARIANTS],
        builtinLotties: [...BUILTIN_LOTTIE_PRESETS],
        mediaLayouts: [...MEDIA_LAYOUTS],
      },
      mediaSettings: getMediaSettingsSnapshot(config),
      styles: listStyles(config),
      contentTemplates: listContentTemplates(config),
      videos: listVideos(config),
      images: listStudioImages(config),
      slides: listSlideDecks(config),
      jobs: jobManager.listJobs().slice(0, 25),
    });
    return true;
  }

  if (method === "GET" && p === "/api/antigravity/status") {
    sendJson(res, 200, getAntigravityStatus(url.searchParams.get("refresh") === "1"));
    return true;
  }

  // ---------------- STYLES ----------------
  if (method === "GET" && p === "/api/styles") {
    sendJson(res, 200, { styles: listStyles(config) });
    return true;
  }

  if (method === "POST" && p === "/api/styles") {
    const body = await readJsonBody<{ id: string; content: string }>(req);
    const saved = saveStyle(config, body.id || "", body.content || "");
    sendJson(res, 201, { style: saved });
    return true;
  }

  if (method === "POST" && p === "/api/styles/generate") {
    const body = await readJsonBody<{
      prompt: string;
      suggestedId?: string;
      engine?: string;
      model?: string;
    }>(req);
    if (!body.prompt?.trim()) {
      sendJson(res, 400, { error: "Vui lòng nhập mô tả mẫu video cần tạo." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const compiled = buildGenerateStylePrompt({
      prompt: body.prompt,
      suggestedId: body.suggestedId,
    });
    const job = await jobManager.startAntigravityJob({
      kind: "generate-style",
      title: `Tạo mẫu video: ${body.suggestedId || body.prompt.slice(0, 42)}`,
      prompt: compiled,
      engine,
      model: body.model,
    });
    sendJson(res, 202, { job });
    return true;
  }

  // Upload a raw video file straight to Drive D cache (streaming, zero RAM bloat, max 250 MB)
  if (method === "POST" && p === "/api/styles/upload-video") {
    const maxBytes = 250 * 1024 * 1024;
    const rawName = decodeURIComponent(
      String(req.headers["x-filename"] || "reference.mp4")
    );
    const ext = path.extname(rawName).toLowerCase();
    const safeExt = [".mp4", ".mov", ".webm", ".mkv", ".m4v"].includes(ext)
      ? ext
      : ".mp4";
    const refId = `ref-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
    const refDir = path.join(config.paths.cacheDir, "style-refs", refId);
    fs.mkdirSync(refDir, { recursive: true });
    const dstPath = path.join(refDir, `video${safeExt}`);

    await new Promise<void>((resolve, reject) => {
      const ws = fs.createWriteStream(dstPath);
      let total = 0;
      req.on("data", (chunk: Buffer) => {
        total += chunk.length;
        if (total > maxBytes) {
          req.destroy();
          ws.destroy();
          try {
            fs.rmSync(refDir, { recursive: true, force: true });
          } catch {
            // ignore
          }
          reject(new Error("File video vượt quá giới hạn 250 MB."));
          return;
        }
        ws.write(chunk);
      });
      req.on("end", () => ws.end(() => resolve()));
      req.on("error", (err) => {
        ws.destroy();
        reject(err);
      });
      ws.on("error", reject);
    });

    const sizeMb = Number((fs.statSync(dstPath).size / (1024 * 1024)).toFixed(2));
    sendJson(res, 201, { refId, fileName: rawName, sizeMb });
    return true;
  }

  // Generate Style Guide from a TikTok/YouTube/Facebook URL, uploaded video, or local file path
  if (method === "POST" && p === "/api/styles/from-video") {
    const body = await readJsonBody<{
      url?: string;
      uploadedRefId?: string;
      localPath?: string;
      notes?: string;
      suggestedId?: string;
      engine?: string;
      model?: string;
    }>(req);

    let uploadedVideoPath: string | undefined;
    if (body.uploadedRefId) {
      const safeRefId = assertSafeId(body.uploadedRefId, "Ref ID");
      const refDir = path.join(config.paths.cacheDir, "style-refs", safeRefId);
      if (!fs.existsSync(refDir)) {
        sendJson(res, 404, { error: "Không tìm thấy video vừa tải lên." });
        return true;
      }
      const found = fs
        .readdirSync(refDir)
        .find((f) => /^video\.(mp4|mov|webm|mkv|m4v)$/i.test(f));
      if (!found) {
        sendJson(res, 404, { error: "Tệp video tải lên không tồn tại hoặc đã bị dọn." });
        return true;
      }
      uploadedVideoPath = path.join(refDir, found);
    }

    if (!body.url?.trim() && !uploadedVideoPath && !body.localPath?.trim()) {
      sendJson(res, 400, {
        error: "Vui lòng dán link TikTok/YouTube/Facebook, chọn file video tải lên hoặc nhập đường dẫn file.",
      });
      return true;
    }

    const engine = resolveRequestedEngine(body.engine);
    const job = jobManager.startStyleFromVideoJob({
      url: body.url?.trim() || undefined,
      uploadedRefId: body.uploadedRefId,
      uploadedVideoPath,
      localPath: body.localPath?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
      suggestedId: body.suggestedId?.trim() || undefined,
      engine,
      model: body.model,
    });
    sendJson(res, 202, { job });
    return true;
  }

  const styleMatch = p.match(/^\/api\/styles\/([^/]+)$/);
  if (styleMatch) {
    const id = decodeURIComponent(styleMatch[1]);
    if (method === "PUT") {
      const body = await readJsonBody<{ content: string }>(req);
      const saved = saveStyle(config, id, body.content || "");
      sendJson(res, 200, { style: saved });
      return true;
    }
    if (method === "DELETE") {
      deleteStyle(config, id);
      sendJson(res, 200, { ok: true });
      return true;
    }
  }

  // ---------------- CONTENT TEMPLATES ----------------
  if (method === "GET" && p === "/api/content-templates") {
    sendJson(res, 200, { contentTemplates: listContentTemplates(config) });
    return true;
  }

  if (method === "POST" && p === "/api/content-templates") {
    const body = await readJsonBody<ContentTemplateItem>(req);
    const saved = saveContentTemplate(config, body);
    sendJson(res, 201, { template: saved });
    return true;
  }

  if (method === "POST" && p === "/api/content-templates/generate") {
    const body = await readJsonBody<{
      prompt: string;
      suggestedId?: string;
      engine?: string;
      model?: string;
    }>(req);
    if (!body.prompt?.trim()) {
      sendJson(res, 400, { error: "Vui lòng nhập mô tả mẫu nội dung cần tạo." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const compiled = buildGenerateContentTemplatePrompt({
      prompt: body.prompt,
      suggestedId: body.suggestedId,
    });
    const job = await jobManager.startAntigravityJob({
      kind: "generate-content-template",
      title: `Tạo mẫu nội dung: ${body.suggestedId || body.prompt.slice(0, 40)}`,
      prompt: compiled,
      engine,
      model: body.model,
    });
    sendJson(res, 202, { job });
    return true;
  }

  const tplMatch = p.match(/^\/api\/content-templates\/([^/]+)$/);
  if (tplMatch) {
    const id = decodeURIComponent(tplMatch[1]);
    if (method === "PUT") {
      const body = await readJsonBody<ContentTemplateItem>(req);
      const saved = saveContentTemplate(config, { ...body, id });
      sendJson(res, 200, { template: saved });
      return true;
    }
    if (method === "DELETE") {
      deleteContentTemplate(config, id);
      sendJson(res, 200, { ok: true });
      return true;
    }
  }

  // ---------------- MEDIA SETTINGS, STOCK SEARCH & STAGED UPLOADS ----------------
  if (method === "GET" && p === "/api/media/settings") {
    sendJson(res, 200, { settings: getMediaSettingsSnapshot(config) });
    return true;
  }

  if (method === "PUT" && p === "/api/media/settings") {
    const body = await readJsonBody<UpdateMediaSettingsInput>(req);
    const settings = saveMediaSettings(config, body);
    sendJson(res, 200, { settings });
    return true;
  }

  if (method === "GET" && p === "/api/media/stock-search") {
    const query = (url.searchParams.get("q") || "").trim();
    const kind = url.searchParams.get("kind") === "image" ? "image" : "video";
    const aspect = (url.searchParams.get("aspect") || "9:16") as AspectRatio;
    const provider = (url.searchParams.get("provider") || "auto") as StockProviderMode;
    if (!query) {
      sendJson(res, 400, { error: "Vui lòng nhập từ khóa tìm kiếm stock." });
      return true;
    }
    const hits = await searchStockMedia(config, {
      query,
      kind,
      aspect,
      providerOverride: provider,
      perPage: 8,
    });
    sendJson(res, 200, {
      hits,
      hasApiKeys: Boolean(config.media.pexelsApiKey || config.media.pixabayApiKey),
      hasFreeSources: true,
    });
    return true;
  }

  if (method === "POST" && p === "/api/media/upload-staged") {
    const rawName = decodeURIComponent(String(req.headers["x-filename"] || "clip.mp4"));
    const ext = path.extname(rawName).toLowerCase();
    const kind = ALLOWED_MEDIA_EXTS[ext];
    if (!kind) {
      sendJson(res, 400, {
        error: "Định dạng không hỗ trợ. Chọn MP4, WebM, MOV, PNG, JPG, WebP hoặc Lottie JSON.",
      });
      return true;
    }
    const id = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
    const safeStem = slugifyVietnamese(path.basename(rawName, ext)).slice(0, 32);
    const storedName = `${id}-${safeStem}${ext}`;
    const stagedDir = path.join(config.paths.tempDir, "staged-media");
    const dest = path.join(stagedDir, storedName);
    const bytes = await streamUploadToFile(req, dest);
    if (bytes < 64) {
      try { fs.rmSync(dest, { force: true }); } catch {}
      sendJson(res, 400, { error: "Tệp tải lên rỗng hoặc quá nhỏ." });
      return true;
    }
    const relPath = kind === "lottie" ? `lottie/${safeStem}-${id.slice(-4)}.json` : `media/${safeStem}-${id.slice(-4)}${ext}`;
    const item: AttachedMediaItem = {
      id: storedName,
      filename: path.basename(rawName),
      relPath,
      kind,
    };
    sendJson(res, 200, {
      item,
      sizeMb: Number((bytes / (1024 * 1024)).toFixed(2)),
    });
    return true;
  }

  // ---------------- DOCUMENT UPLOAD & EXTRACTION ----------------
  if (method === "POST" && p === "/api/documents/upload") {
    const rawName = decodeURIComponent(String(req.headers["x-filename"] || "document.docx"));
    const baseName = path.basename(rawName);
    const ext = path.extname(baseName).toLowerCase();
    if (!ext || !isSupportedDocumentExt(ext)) {
      sendJson(res, 400, {
        error:
          "Định dạng tài liệu chưa hỗ trợ. Hãy chọn DOCX, PDF, PPTX, XLSX, ODT, MD, TXT, CSV, JSON, HTML, RTF hoặc ảnh PNG/JPG/WebP.",
      });
      return true;
    }

    const id = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
    const safeStem = slugifyVietnamese(path.basename(baseName, ext)).slice(0, 40) || "tai-lieu";
    const storedName = `${id}-${safeStem}${ext}`;
    const dest = path.join(getUploadedDocsDir(config), storedName);

    const bytes = await streamUploadToFile(req, dest, 80 * 1024 * 1024);
    if (bytes < 1) {
      try { fs.rmSync(dest, { force: true }); } catch {}
      sendJson(res, 400, { error: "Tệp tài liệu tải lên bị rỗng." });
      return true;
    }

    try {
      const doc = probeUploadedDocument(config, dest, baseName);
      sendJson(res, 201, { doc });
    } catch (err) {
      try { fs.rmSync(dest, { force: true }); } catch {}
      sendJson(res, 400, { error: (err as Error).message || "Không đọc được tệp tài liệu." });
    }
    return true;
  }

  // ---------------- PROMPT COMPILER & VIDEO EXECUTION ----------------
  if (method === "POST" && p === "/api/prompt/compile") {
    const body = await readJsonBody<CreateVideoPromptInput>(req);
    const hasDocs = Array.isArray(body.attachedDocs) && body.attachedDocs.length > 0;
    if (!body.topic?.trim() && !hasDocs) {
      sendJson(res, 400, { error: "Vui lòng nhập chủ đề hoặc đính kèm tài liệu nguồn." });
      return true;
    }
    const compiled = buildCreateVideoPrompt(config, {
      ...body,
      topic: body.topic?.trim() || "",
    });
    sendJson(res, 200, compiled);
    return true;
  }

  if (method === "POST" && p === "/api/jobs/create-video") {
    const body = await readJsonBody<
      CreateVideoPromptInput & {
        customPrompt?: string;
        engine?: string;
        model?: string;
      }
    >(req);
    const hasDocs = Array.isArray(body.attachedDocs) && body.attachedDocs.length > 0;
    if (!body.topic?.trim() && !body.customPrompt?.trim() && !hasDocs) {
      sendJson(res, 400, { error: "Vui lòng nhập chủ đề, prompt hoặc đính kèm tệp tài liệu." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const topicText = body.topic?.trim() || "";
    const preliminarySlug = body.slug?.trim()
      ? assertSafeId(slugifyVietnamese(body.slug), "Slug")
      : slugifyVietnamese(deriveCleanTopicForSlug(topicText, body.attachedDocs) || "video-moi");
    const docStagingDir = resolveWorkspaceDocStagingDir(
      config,
      path.join(config.paths.projectsDir, preliminarySlug, "sources"),
      preliminarySlug
    );
    const compiled = buildCreateVideoPrompt(config, {
      ...body,
      slug: preliminarySlug,
      topic: topicText,
      authorFilesOnly: engine === "agy-cli",
      docStagingDir,
      strictDocuments: true,
    });

    let finalPrompt = compiled.prompt;
    let ingestedDocs: IngestedDocument[] = compiled.ingestedDocs;
    let docWarnings: string[] = compiled.docWarnings;

    if (body.customPrompt?.trim()) {
      const customIngest = ingestReferencedDocuments(config, body.customPrompt.trim(), {
        stagingDir: docStagingDir,
        attachedDocs: body.attachedDocs,
        strict: true,
      });
      finalPrompt = customIngest.promptContextBlock
        ? `${customIngest.sanitizedText}\n\n${customIngest.promptContextBlock}`
        : customIngest.sanitizedText;
      if (customIngest.documents.length > 0) {
        ingestedDocs = customIngest.documents;
        docWarnings = customIngest.warnings;
      }
    }

    const stagedDir = path.join(config.paths.tempDir, "staged-media");
    const stagedMedia = Array.isArray(body.attachedMedia)
      ? body.attachedMedia
          .map((att) => {
            const safeId = path.basename(att.id || "");
            const stagedPath = path.join(stagedDir, safeId);
            if (!safeId || !fs.existsSync(stagedPath)) return null;
            return { stagedPath, targetRelPath: att.relPath };
          })
          .filter((x): x is { stagedPath: string; targetRelPath: string } => Boolean(x))
      : [];

    const job = await jobManager.startVideoPipelineJob({
      kind: "create-video",
      title: `Tạo video: ${compiled.slug}`,
      slug: compiled.slug,
      prompt: finalPrompt,
      engine,
      model: body.model,
      ttsOffline: body.ttsOffline,
      stagedMedia,
      ingestedDocs,
      docWarnings,
      displaySettings: {
        showProgressBar: body.showProgressBar ?? config.branding.showProgressBar,
        showChannelBadge: body.showChannelBadge ?? config.branding.showChannelBadge,
        showSubtitles: body.showSubtitles ?? true,
        channelName: body.channelName,
        fps: body.fps,
        normalizeLoudness: body.normalizeLoudness,
      },
    });
    sendJson(res, 202, { job, slug: compiled.slug });
    return true;
  }

  // ---------------- VIDEOS LIBRARY ----------------
  if (method === "GET" && p === "/api/videos") {
    sendJson(res, 200, { videos: listVideos(config) });
    return true;
  }

  const videoDetailMatch = p.match(/^\/api\/videos\/([^/]+)$/);
  if (videoDetailMatch) {
    const slug = decodeURIComponent(videoDetailMatch[1]);
    if (method === "GET") {
      sendJson(res, 200, getVideoDetail(config, slug));
      return true;
    }
    if (method === "DELETE") {
      deleteVideoProject(config, slug);
      sendJson(res, 200, { ok: true });
      return true;
    }
  }

  const videoSbMatch = p.match(/^\/api\/videos\/([^/]+)\/storyboard$/);
  if (videoSbMatch && method === "PUT") {
    const slug = decodeURIComponent(videoSbMatch[1]);
    const body = await readJsonBody<{ storyboardRaw: string }>(req);
    const updated = saveVideoStoryboard(config, slug, body.storyboardRaw || "");
    sendJson(res, 200, updated);
    return true;
  }

  const videoSettingsMatch = p.match(/^\/api\/videos\/([^/]+)\/settings$/);
  if (videoSettingsMatch && (method === "PATCH" || method === "PUT")) {
    const slug = assertSafeId(decodeURIComponent(videoSettingsMatch[1]), "Slug");
    const body = await readJsonBody<VideoDisplaySettingsPatch & { rerender?: boolean }>(req);
    const updated = updateVideoDisplaySettings(config, slug, {
      showProgressBar: body.showProgressBar,
      showChannelBadge: body.showChannelBadge,
      showSubtitles: body.showSubtitles,
      channelName: body.channelName,
      fps: body.fps,
      normalizeLoudness: body.normalizeLoudness,
    });
    let job = null;
    if (body.rerender) {
      job = jobManager.startNpmScriptJob({
        kind: "render-video",
        title: `Render lại (${slug}) theo cấu hình hiển thị mới`,
        scriptName: "video:render",
        scriptArgs: [slug],
        targetSlug: slug,
      });
    }
    sendJson(res, job ? 202 : 200, { ...updated, job });
    return true;
  }

  const videoMediaGenMatch = p.match(/^\/api\/videos\/([^/]+)\/media\/generate$/);
  if (videoMediaGenMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(videoMediaGenMatch[1]), "Slug");
    const body = await readJsonBody<{
      sceneId?: string;
      force?: boolean;
      provider?: ImageProviderMode;
    }>(req);
    const args = [slug];
    if (body.force) args.push("--force");
    if (body.sceneId) args.push(`--scene=${assertSafeId(body.sceneId, "Scene ID")}`);
    if (body.provider) args.push(`--provider=${body.provider}`);
    const job = jobManager.startNpmScriptJob({
      kind: "generate-media",
      title: body.sceneId
        ? `Tạo media cảnh ${body.sceneId} (${slug})`
        : `Tạo ảnh AI / Stock B-Roll: ${slug}`,
      scriptName: "video:media",
      scriptArgs: args,
      targetSlug: slug,
    });
    sendJson(res, 202, { job });
    return true;
  }

  const sceneMediaUploadMatch = p.match(
    /^\/api\/videos\/([^/]+)\/scenes\/([^/]+)\/media\/upload$/
  );
  if (sceneMediaUploadMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(sceneMediaUploadMatch[1]), "Slug");
    const sceneId = assertSafeId(decodeURIComponent(sceneMediaUploadMatch[2]), "Scene ID");
    const rawName = decodeURIComponent(String(req.headers["x-filename"] || "media.png"));
    const ext = path.extname(rawName).toLowerCase();
    const kind = ALLOWED_MEDIA_EXTS[ext];
    if (!kind) {
      sendJson(res, 400, {
        error: "Định dạng không hỗ trợ. Chọn MP4, WebM, MOV, PNG, JPG, WebP hoặc Lottie JSON.",
      });
      return true;
    }
    const proj = getProjectPaths(config, slug);
    const relPath =
      kind === "lottie"
        ? `lottie/${sceneId}-${Date.now().toString(36)}.json`
        : `media/${sceneId}-${Date.now().toString(36)}${ext}`;
    const dest = path.join(proj.publicDir, relPath);
    const bytes = await streamUploadToFile(req, dest);
    if (bytes < 64) {
      try { fs.rmSync(dest, { force: true }); } catch {}
      sendJson(res, 400, { error: "Tệp tải lên rỗng." });
      return true;
    }
    const updated =
      kind === "lottie"
        ? updateSceneMedia(config, slug, sceneId, { lottie: relPath })
        : updateSceneMedia(config, slug, sceneId, {
            media: { kind, src: relPath },
            convertToMediaStory: true,
          });
    sendJson(res, 200, { ...updated, relPath, kind });
    return true;
  }

  const sceneMediaStockMatch = p.match(
    /^\/api\/videos\/([^/]+)\/scenes\/([^/]+)\/media\/stock$/
  );
  if (sceneMediaStockMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(sceneMediaStockMatch[1]), "Slug");
    const sceneId = assertSafeId(decodeURIComponent(sceneMediaStockMatch[2]), "Scene ID");
    const body = await readJsonBody<{ downloadUrl: string; kind: "video" | "image" }>(req);
    if (!body.downloadUrl || !/^https?:\/\//i.test(body.downloadUrl)) {
      sendJson(res, 400, { error: "URL tải stock không hợp lệ." });
      return true;
    }
    const dl = await downloadMediaToCache(config, body.downloadUrl, body.kind);
    const proj = getProjectPaths(config, slug);
    const relPath = `media/${sceneId}-${Date.now().toString(36)}${dl.ext}`;
    const dest = path.join(proj.publicDir, relPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(dl.filePath, dest);
    const updated = updateSceneMedia(config, slug, sceneId, {
      media: { kind: body.kind, src: relPath },
      convertToMediaStory: true,
    });
    sendJson(res, 200, { ...updated, relPath });
    return true;
  }

  const sceneMediaPatchMatch = p.match(/^\/api\/videos\/([^/]+)\/scenes\/([^/]+)\/media$/);
  if (sceneMediaPatchMatch && (method === "PATCH" || method === "PUT")) {
    const slug = assertSafeId(decodeURIComponent(sceneMediaPatchMatch[1]), "Slug");
    const sceneId = assertSafeId(decodeURIComponent(sceneMediaPatchMatch[2]), "Scene ID");
    const body = await readJsonBody<{
      media?: Partial<SceneMediaSpec>;
      lottie?: string;
      convertToMediaStory?: boolean;
    }>(req);
    const updated = updateSceneMedia(config, slug, sceneId, body);
    sendJson(res, 200, updated);
    return true;
  }

  const videoCheckMatch = p.match(/^\/api\/videos\/([^/]+)\/check$/);
  if (videoCheckMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(videoCheckMatch[1]), "Slug");
    const report = lintProject(config, slug);
    sendJson(res, 200, { report });
    return true;
  }

  const videoRemixMatch = p.match(/^\/api\/videos\/([^/]+)\/remix-audio$/);
  if (videoRemixMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(videoRemixMatch[1]), "Slug");
    const body = await readJsonBody<{
      bgmPreset?: BgmPreset;
      bgmVolume?: number;
      sfxEnabled?: boolean;
      normalizeLoudness?: boolean;
      save?: boolean;
    }>(req);

    const args = [slug];
    if (body.bgmPreset) args.push(`--bgm=${body.bgmPreset}`);
    if (typeof body.bgmVolume === "number") args.push(`--bgm-volume=${body.bgmVolume}`);
    if (body.sfxEnabled === false) args.push("--no-sfx");
    if (body.sfxEnabled === true) args.push("--sfx");
    if (body.normalizeLoudness === false) args.push("--no-loudnorm");
    if (body.save !== false) args.push("--save");

    const job = jobManager.startNpmScriptJob({
      kind: "remix-audio",
      title: `Remix âm thanh: ${slug}`,
      scriptName: "video:audio",
      scriptArgs: args,
      targetSlug: slug,
    });
    sendJson(res, 202, { job });
    return true;
  }

  const videoActionMatch = p.match(/^\/api\/videos\/([^/]+)\/action$/);
  if (videoActionMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(videoActionMatch[1]), "Slug");
    const body = await readJsonBody<{
      action: "tts" | "stills" | "render" | "build";
      offline?: boolean;
      voice?: string;
    }>(req);

    const map = {
      tts: { script: "video:tts", kind: "generate-tts" as const, label: "Tạo giọng đọc TTS" },
      stills: { script: "video:stills", kind: "render-stills" as const, label: "Xuất ảnh xem trước" },
      render: { script: "video:render", kind: "render-video" as const, label: "Render MP4" },
      build: { script: "video:build", kind: "render-video" as const, label: "Build trọn gói" },
    };
    const cfg = map[body.action];
    if (!cfg) {
      sendJson(res, 400, { error: "Action không hợp lệ." });
      return true;
    }

    const args = [slug];
    if (body.offline && (body.action === "tts" || body.action === "build")) {
      args.push("--offline");
    }
    if (body.voice && (body.action === "tts" || body.action === "build")) {
      args.push(`--voice=${body.voice}`);
    }

    const job = jobManager.startNpmScriptJob({
      kind: cfg.kind,
      title: `${cfg.label}: ${slug}`,
      scriptName: cfg.script,
      scriptArgs: args,
      targetSlug: slug,
    });
    sendJson(res, 202, { job });
    return true;
  }

  const videoReviseMatch = p.match(/^\/api\/videos\/([^/]+)\/revise$/);
  if (videoReviseMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(videoReviseMatch[1]), "Slug");
    const body = await readJsonBody<{
      instruction: string;
      engine?: string;
      model?: string;
      ttsOffline?: boolean;
    }>(req);
    if (!body.instruction?.trim()) {
      sendJson(res, 400, { error: "Vui lòng nhập yêu cầu chỉnh sửa video." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const revised = buildReviseVideoPrompt({
      config,
      slug,
      instruction: body.instruction,
      ttsOffline: body.ttsOffline,
      authorFilesOnly: engine === "agy-cli",
      strictDocuments: true,
    });
    const job = await jobManager.startVideoPipelineJob({
      kind: "revise-video",
      title: `Sửa video (${slug}): ${body.instruction.slice(0, 36)}`,
      slug,
      prompt: revised.prompt,
      engine,
      model: body.model,
      ttsOffline: body.ttsOffline,
      ingestedDocs: revised.ingestedDocs,
      docWarnings: revised.docWarnings,
    });
    sendJson(res, 202, { job });
    return true;
  }

  // ---------------- IMAGE & POSTER STUDIO ----------------
  if (method === "GET" && p === "/api/images") {
    sendJson(res, 200, { images: listStudioImages(config) });
    return true;
  }

  if (method === "POST" && p === "/api/images/upload-asset") {
    const rawHeader = req.headers["x-filename"];
    const rawFilename =
      typeof rawHeader === "string" && rawHeader.trim()
        ? decodeURIComponent(rawHeader.trim())
        : "logo.png";
    const chunks: Buffer[] = [];
    let total = 0;
    const maxBytes = 15 * 1024 * 1024;
    await new Promise<void>((resolve, reject) => {
      req.on("data", (c: Buffer) => {
        total += c.length;
        if (total > maxBytes) {
          reject(new Error("Ảnh đính kèm vượt quá 15 MB."));
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on("end", () => resolve());
      req.on("error", reject);
    });
    const saved = saveUploadedPosterAsset(config, rawFilename, Buffer.concat(chunks));
    sendJson(res, 201, { asset: saved });
    return true;
  }

  if (method === "POST" && p === "/api/images/generate") {
    const body = await readJsonBody<{
      prompt: string;
      creationMode?: ImageCreationMode;
      artStyle?: string;
      posterStyle?: string;
      aspect?: StudioImageAspect;
      provider?: ImageProviderMode;
      count?: number;
      negativeNotes?: string;
      attachedAssets?: string[];
      attachedDocs?: UploadedDocRef[];
      engine?: string;
      model?: string;
    }>(req);

    const promptText = (body.prompt || "").trim();
    const hasAttachedDocs = Array.isArray(body.attachedDocs) && body.attachedDocs.length > 0;
    if (!promptText && !hasAttachedDocs) {
      sendJson(res, 400, { error: "Vui lòng nhập mô tả ảnh, nội dung poster hoặc đính kèm tệp tài liệu." });
      return true;
    }

    const uploadedRefs = (body.attachedAssets || [])
      .map((f) => resolveUploadedPosterAsset(config, f))
      .filter((x): x is UploadedPosterAssetRef => Boolean(x));

    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
    const shortHash = crypto.randomBytes(2).toString("hex");
    const slugPart =
      slugifyVietnamese(deriveCleanTopicForSlug(promptText, body.attachedDocs)).slice(0, 26) || "poster";
    const posterId = `${stamp}-${slugPart}-${shortHash}`;
    const posterDocStagingDir = resolveWorkspaceDocStagingDir(
      config,
      path.join(config.paths.cacheDir, "doc-sources", posterId),
      posterId
    );
    const posterDocIngest = ingestReferencedDocuments(config, promptText, {
      stagingDir: posterDocStagingDir,
      attachedDocs: body.attachedDocs,
      strict: true,
    });
    const basePosterText =
      posterDocIngest.sanitizedText.trim() ||
      (posterDocIngest.documents.length > 0
        ? `Thiết kế poster tóm tắt nội dung từ tài liệu đính kèm (${posterDocIngest.documents.map((d) => d.fileName).join(", ")}).`
        : promptText);
    const enrichedPosterPrompt = posterDocIngest.promptContextBlock
      ? `${basePosterText}\n\n${posterDocIngest.promptContextBlock}`
      : basePosterText;

    const usePoster = shouldUsePosterEngine(
      enrichedPosterPrompt,
      body.creationMode || "auto",
      uploadedRefs.length > 0 || posterDocIngest.documents.length > 0
    );

    if (usePoster) {
      const engine = resolveRequestedEngine(body.engine);
      const aspect = normalizePosterAspect(body.aspect);
      const preset = pickPosterStylePreset(body.posterStyle, enrichedPosterPrompt);
      const cleanTitleSrc = deriveCleanTopicForSlug(promptText, body.attachedDocs) || "Poster tài liệu";
      const shortTitle =
        cleanTitleSrc
          .split(/\r?\n/)
          .map((l) => l.trim())
          .find((l) => l.length > 8 && !/^kính\s+gửi/i.test(l)) || cleanTitleSrc;

      const job = await jobManager.startPosterDesignJob({
        kind: "create-poster",
        title: `Thiết kế poster: ${shortTitle.slice(0, 56)}`,
        posterId,
        userPrompt: enrichedPosterPrompt,
        aspect,
        posterStyle: preset.id,
        negativeNotes: body.negativeNotes,
        uploadedAssets: uploadedRefs,
        engine,
        model: body.model,
        ingestedDocs: posterDocIngest.documents,
        docWarnings: posterDocIngest.warnings,
      });
      sendJson(res, 202, { mode: "poster", posterId, job });
      return true;
    }

    const images = await generateStudioImages(config, body);
    sendJson(res, 201, { mode: "ai-art", images });
    return true;
  }

  const imageReviseMatch = p.match(/^\/api\/images\/([^/]+)\/revise$/);
  if (imageReviseMatch && method === "POST") {
    const id = assertSafeId(decodeURIComponent(imageReviseMatch[1]), "Image ID");
    const body = await readJsonBody<{
      instruction: string;
      attachedAssets?: string[];
      engine?: string;
      model?: string;
    }>(req);
    if (!body.instruction?.trim()) {
      sendJson(res, 400, { error: "Vui lòng nhập yêu cầu chỉnh sửa poster." });
      return true;
    }

    const dir = getImagesDir(config);
    const metaPath = path.join(dir, `${id}.json`);
    const htmlPath = path.join(dir, `${id}.html`);
    if (!fs.existsSync(metaPath) || !fs.existsSync(htmlPath)) {
      sendJson(res, 404, {
        error: "Ảnh này không phải Poster HTML có thể chỉnh sửa bằng Antigravity.",
      });
      return true;
    }

    const existing = JSON.parse(fs.readFileSync(metaPath, "utf8")) as StudioImageItem;
    const uploadedRefs = (body.attachedAssets || [])
      .map((f) => resolveUploadedPosterAsset(config, f))
      .filter((x): x is UploadedPosterAssetRef => Boolean(x));
    const engine = resolveRequestedEngine(body.engine);
    const aspect = normalizePosterAspect(existing.aspect);
    const revDocStagingDir = resolveWorkspaceDocStagingDir(
      config,
      path.join(config.paths.cacheDir, "doc-sources", `rev-${id}`),
      `rev-${id}`
    );
    const revDocIngest = ingestReferencedDocuments(config, body.instruction.trim(), {
      stagingDir: revDocStagingDir,
      strict: true,
    });
    const revPrompt = revDocIngest.promptContextBlock
      ? `${revDocIngest.sanitizedText}\n\n${revDocIngest.promptContextBlock}`
      : revDocIngest.sanitizedText;

    const job = await jobManager.startPosterDesignJob({
      kind: "revise-poster",
      title: `Sửa poster: ${existing.title.slice(0, 48)}`,
      posterId: id,
      userPrompt: revPrompt,
      aspect,
      posterStyle: existing.artStyle || "institutional",
      uploadedAssets: uploadedRefs,
      existingCreatedAt: existing.createdAt,
      engine,
      model: body.model,
      ingestedDocs: revDocIngest.documents,
      docWarnings: revDocIngest.warnings,
    });
    sendJson(res, 202, { mode: "poster", posterId: id, job });
    return true;
  }

  const imageDelMatch = p.match(/^\/api\/images\/([^/]+)$/);
  if (imageDelMatch && method === "DELETE") {
    deleteStudioImage(config, decodeURIComponent(imageDelMatch[1]));
    sendJson(res, 200, { ok: true });
    return true;
  }

  // ---------------- SLIDE DECK STUDIO ----------------
  if (method === "GET" && p === "/api/slides") {
    sendJson(res, 200, { slides: listSlideDecks(config) });
    return true;
  }

  if (method === "POST" && p === "/api/slides/generate") {
    const body = await readJsonBody<{
      topic: string;
      slug?: string;
      slideCount?: number;
      deckType?: string;
      styleId?: string;
      aspect?: "16:9" | "4:3";
      notes?: string;
      audience?: string;
      attachedDocs?: UploadedDocRef[];
      engine?: string;
      model?: string;
    }>(req);
    const hasDocs = Array.isArray(body.attachedDocs) && body.attachedDocs.length > 0;
    if (!body.topic?.trim() && !hasDocs) {
      sendJson(res, 400, { error: "Vui lòng nhập chủ đề hoặc đính kèm tệp tài liệu để tạo slide." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const compiled = buildCreateSlidePrompt(config, {
      ...body,
      topic: body.topic?.trim() || "",
      strictDocuments: true,
    });
    const job = await jobManager.startSlideDeckJob({
      kind: "create-slide",
      title: `Tạo slide: ${compiled.slug}`,
      slug: compiled.slug,
      prompt: compiled.prompt,
      engine,
      model: body.model,
      ingestedDocs: compiled.ingestedDocs,
      docWarnings: compiled.docWarnings,
    });
    sendJson(res, 202, { job, slug: compiled.slug });
    return true;
  }

  const slideReviseMatch = p.match(/^\/api\/slides\/([^/]+)\/revise$/);
  if (slideReviseMatch && method === "POST") {
    const slug = assertSafeId(decodeURIComponent(slideReviseMatch[1]), "Slide slug");
    const body = await readJsonBody<{
      instruction: string;
      engine?: string;
      model?: string;
    }>(req);
    if (!body.instruction?.trim()) {
      sendJson(res, 400, { error: "Vui lòng nhập yêu cầu chỉnh sửa slide." });
      return true;
    }
    const engine = resolveRequestedEngine(body.engine);
    const compiled = buildReviseSlidePrompt(config, slug, body.instruction, true);
    const job = await jobManager.startSlideDeckJob({
      kind: "revise-slide",
      title: `Sửa slide (${slug}): ${body.instruction.slice(0, 32)}`,
      slug,
      prompt: compiled.prompt,
      engine,
      model: body.model,
      ingestedDocs: compiled.ingestedDocs,
      docWarnings: compiled.docWarnings,
    });
    sendJson(res, 202, { job, slug });
    return true;
  }

  const slideDetailMatch = p.match(/^\/api\/slides\/([^/]+)$/);
  if (slideDetailMatch) {
    const slug = decodeURIComponent(slideDetailMatch[1]);
    if (method === "GET") {
      sendJson(res, 200, getSlideDeckDetail(config, slug));
      return true;
    }
    if (method === "PUT") {
      const body = await readJsonBody<{ rawJson: string }>(req);
      sendJson(res, 200, saveSlideDeckJson(config, slug, body.rawJson || ""));
      return true;
    }
    if (method === "DELETE") {
      deleteSlideDeck(config, slug);
      sendJson(res, 200, { ok: true });
      return true;
    }
  }

  // ---------------- JOBS & SSE LIVE STREAM ----------------
  if (method === "GET" && p === "/api/jobs") {
    sendJson(res, 200, { jobs: jobManager.listJobs().slice(0, 30) });
    return true;
  }

  const jobStreamMatch = p.match(/^\/api\/jobs\/([^/]+)\/stream$/);
  if (jobStreamMatch && method === "GET") {
    const id = decodeURIComponent(jobStreamMatch[1]);
    const job = jobManager.getJob(id);
    if (!job) {
      sendJson(res, 404, { error: "Không tìm thấy tiến trình." });
      return true;
    }
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    const sendState = (j: typeof job) => {
      res.write(`data: ${JSON.stringify(j)}\n\n`);
    };
    const isLive = (st: string) => st === "running" || st === "queued";
    sendState(job);
    if (!isLive(job.status)) {
      res.end();
      return true;
    }
    const unsub = jobManager.subscribe(id, (updated) => {
      sendState(updated);
      if (!isLive(updated.status)) {
        unsub();
        res.end();
      }
    });
    req.on("close", () => {
      unsub();
    });
    return true;
  }

  const jobCancelMatch = p.match(/^\/api\/jobs\/([^/]+)\/cancel$/);
  if (jobCancelMatch && method === "POST") {
    const id = decodeURIComponent(jobCancelMatch[1]);
    const updated = jobManager.cancelJob(id);
    if (!updated) {
      sendJson(res, 404, { error: "Không tìm thấy tiến trình." });
      return true;
    }
    sendJson(res, 200, { job: updated });
    return true;
  }

  const jobMatch = p.match(/^\/api\/jobs\/([^/]+)$/);
  if (jobMatch && method === "GET") {
    const id = decodeURIComponent(jobMatch[1]);
    const job = jobManager.getJob(id);
    if (!job) {
      sendJson(res, 404, { error: "Không tìm thấy tiến trình." });
      return true;
    }
    sendJson(res, 200, { job });
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    if (!isAllowedHost(req)) {
      sendJson(res, 403, { error: "Host không được phép." });
      return;
    }

    applyCorsHeaders(req, res);

    // Handle CORS & Chromium Private Network Access (PNA) preflight from Vercel HTTPS -> 127.0.0.1
    if (req.method === "OPTIONS") {
      if (!isAllowedOrigin(req)) {
        sendJson(res, 403, { error: "Origin không được phép." });
        return;
      }
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);

    // 1. API endpoints
    if (url.pathname.startsWith("/api/")) {
      const handled = await handleApi(req, res, url);
      if (!handled) {
        sendJson(res, 404, { error: `API không tồn tại: ${url.pathname}` });
      }
      return;
    }

    // 2. Media endpoints (rendered videos + preview stills — token-gated for remote origins)
    if (url.pathname.startsWith("/media/") && !isAuthorizedRequest(req, url)) {
      sendJson(res, 401, {
        error: "Thiếu hoặc sai Mã ghép nối Local Agent (Agent Token).",
        code: "AUTH_REQUIRED",
      });
      return;
    }

    const wantDownload = url.searchParams.get("download") === "1";

    const outMatch = url.pathname.match(/^\/media\/output\/([^/]+)\.mp4$/);
    if (outMatch) {
      const slug = assertSafeId(decodeURIComponent(outMatch[1]), "Slug");
      const file = getProjectPaths(config, slug).outputVideoPath;
      serveFileWithRange(req, res, file, { download: wantDownload });
      return;
    }

    const prevMatch = url.pathname.match(/^\/media\/previews\/([^/]+)\/([^/]+)$/);
    if (prevMatch) {
      const slug = assertSafeId(decodeURIComponent(prevMatch[1]), "Slug");
      const filename = path.basename(decodeURIComponent(prevMatch[2]));
      const file = path.join(getProjectPaths(config, slug).previewsDir, filename);
      serveFileWithRange(req, res, file);
      return;
    }

    const projMediaMatch = url.pathname.match(
      /^\/media\/project\/([^/]+)\/(media|lottie)\/([^/]+)$/
    );
    if (projMediaMatch) {
      const slug = assertSafeId(decodeURIComponent(projMediaMatch[1]), "Slug");
      const folder = projMediaMatch[2];
      const filename = path.basename(decodeURIComponent(projMediaMatch[3]));
      const file = path.join(getProjectPaths(config, slug).publicDir, folder, filename);
      serveFileWithRange(req, res, file);
      return;
    }

    const refMediaMatch = url.pathname.match(/^\/media\/style-refs\/([^/]+)\/([^/]+)$/);
    if (refMediaMatch) {
      const refId = assertSafeId(decodeURIComponent(refMediaMatch[1]), "Ref ID");
      const filename = path.basename(decodeURIComponent(refMediaMatch[2]));
      const file = path.join(config.paths.cacheDir, "style-refs", refId, filename);
      serveFileWithRange(req, res, file);
      return;
    }

    const imageMediaMatch = url.pathname.match(/^\/media\/images\/([^/]+)$/);
    if (imageMediaMatch) {
      const filename = path.basename(decodeURIComponent(imageMediaMatch[1]));
      const file = path.join(getImagesDir(config), filename);
      serveFileWithRange(req, res, file, { download: wantDownload });
      return;
    }

    const posterUploadMatch = url.pathname.match(/^\/media\/poster-uploads\/([^/]+)$/);
    if (posterUploadMatch) {
      const filename = path.basename(decodeURIComponent(posterUploadMatch[1]));
      const file = path.join(config.paths.cacheDir, "poster-uploads", filename);
      serveFileWithRange(req, res, file);
      return;
    }

    const slideMediaMatch = url.pathname.match(/^\/media\/slides\/([^/]+)\/([^/]+)$/);
    if (slideMediaMatch) {
      const slug = assertSafeId(decodeURIComponent(slideMediaMatch[1]), "Slide slug");
      const filename = path.basename(decodeURIComponent(slideMediaMatch[2]));
      const file = path.join(getSlideDeckDir(config, slug), filename);
      serveFileWithRange(req, res, file);
      return;
    }

    // 3. Static web frontend + SPA history fallback for clean slug routes
    const cleanPath = url.pathname === "/" ? "/index.html" : url.pathname;
    const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
    if (!resolved.startsWith(PUBLIC_DIR)) {
      sendJson(res, 403, { error: "Đường dẫn không hợp lệ." });
      return;
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      serveFileWithRange(req, res, resolved);
      return;
    }
    const reqExt = path.extname(cleanPath).toLowerCase();
    const STATIC_EXTS = new Set([
      ".js",
      ".mjs",
      ".css",
      ".map",
      ".svg",
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".ico",
      ".woff",
      ".woff2",
      ".ttf",
      ".json",
      ".mp4",
      ".webm",
      ".wav",
      ".ps1",
      ".sh",
    ]);
    if (req.method === "GET" && (!reqExt || !STATIC_EXTS.has(reqExt))) {
      serveFileWithRange(req, res, path.join(PUBLIC_DIR, "index.html"));
      return;
    }
    sendJson(res, 404, { error: "Không tìm thấy tệp." });
  } catch (err) {
    sendJson(res, 500, { error: (err as Error).message || "Lỗi máy chủ nội bộ." });
  }
});

server.listen(PORT, HOST, () => {
  const status = getAntigravityStatus();
  const webUiUrl = loadConfiguredWebUiUrl();
  const magicLink = webUiUrl
    ? `${webUiUrl}/?agent=${encodeURIComponent(`http://${HOST}:${PORT}`)}&token=${encodeURIComponent(activeAgentToken)}`
    : "";
  console.log(`\n=============================================================`);
  console.log(`  Lộc Chôm Chỉa · AI Video Studio — Local Agent`);
  console.log(`  Local URL:    http://${HOST}:${PORT}`);
  console.log(`  Agent Token:  ${activeAgentToken}`);
  if (magicLink) {
    console.log(`  Vercel 1-Tap: ${magicLink}`);
  } else {
    console.log(`  Vercel Ready: Cho phép ghép nối từ https://*.vercel.app (bảo vệ bằng Token)`);
  }
  console.log(`  Antigravity:  ${status.agyInstalled ? `agy CLI ready (${status.agyPath})` : "agy CLI not found"}`);
  console.log(`  Desktop API:  ${status.desktopApiAvailable ? `connected (${status.desktopAddress})` : "standalone mode"}`);
  console.log(`  Output Dir:   ${config.paths.outputDir}`);
  console.log(`=============================================================\n`);

  if (process.env.STUDIO_AUTO_OPEN === "1") {
    const target = magicLink || `http://${HOST}:${PORT}`;
    console.log(`  -> Dang tu dong mo trinh duyet va ghep noi 1 cham...`);
    openExternalBrowser(target);
  }
});
