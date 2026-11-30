import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { storyboardHasPendingMedia } from "../../scripts/lib/media-gen";
import { ensureActiveProjectFiles, loadStoryboard } from "../../scripts/lib/project-io";
import type { ResolvedStudioConfig } from "../../scripts/lib/studio-config";
import {
  createDesktopConversation,
  getDesktopConversationState,
  spawnAgyPrompt,
  type AgentStreamEvent,
  type AgyExitMeta,
  type AntigravityEngine,
} from "./antigravity";
import type { IngestedDocument } from "./doc-ingest";
import {
  buildStyleFromVideoPrompt,
  downloadReferenceVideo,
  extractReferenceKeyframes,
} from "./style-ref";
import {
  updateVideoDisplaySettings,
  type VideoDisplaySettingsPatch,
} from "./store";
import { compileSlideDeckFiles, getImagesDir } from "./studio-assets";
import {
  buildCreatePosterPrompt,
  buildRevisePosterPrompt,
  finalizePosterFromHtml,
  preparePosterAssets,
  type PosterAspect,
  type UploadedPosterAssetRef,
} from "./poster-studio";

export type JobKind =
  | "create-video"
  | "revise-video"
  | "create-poster"
  | "revise-poster"
  | "create-slide"
  | "revise-slide"
  | "generate-style"
  | "generate-style-from-video"
  | "generate-content-template"
  | "generate-media"
  | "render-video"
  | "render-stills"
  | "generate-tts"
  | "remix-audio";

export type JobStatus = "queued" | "running" | "done" | "error" | "cancelled";

export interface StudioJob {
  id: string;
  kind: JobKind;
  title: string;
  engine: AntigravityEngine | "local-cli";
  model?: string;
  targetSlug?: string;
  prompt?: string;
  conversationId?: string;
  previewImageUrl?: string;
  queuePosition?: number;
  currentAction?: string;
  events: AgentStreamEvent[];
  status: JobStatus;
  createdAt: string;
  finishedAt?: string;
  exitCode?: number | null;
  error?: string;
  logs: string;
}

type JobListener = (job: StudioJob) => void;

function sha256File(filePath: string): string | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
  } catch {
    return null;
  }
}

function isUntouchedScaffoldStoryboard(sbPath: string, preHash: string | null): boolean {
  if (!fs.existsSync(sbPath)) return true;
  const currentHash = sha256File(sbPath);
  if (preHash && currentHash && preHash === currentHash) return true;

  try {
    const sb = JSON.parse(fs.readFileSync(sbPath, "utf8")) as {
      scenes?: Array<{ heading?: string; narration?: string }>;
    };
    const scenes = Array.isArray(sb.scenes) ? sb.scenes : [];
    const hasPlaceholderContext = scenes.some((s) =>
      String(s.narration || "").includes(
        "Đây là phần nội dung chính đầu tiên được tóm tắt từ tài liệu của bạn."
      )
    );
    const hasPlaceholderTitle = scenes.some(
      (s) => String(s.heading || "").trim() === "CHỦ ĐỀ MỚI"
    );
    const hasPlaceholderHook = scenes.some((s) =>
      String(s.narration || "").includes(
        "Có thể bạn chưa biết một sự thật cực kỳ thú vị đang chờ chúng ta khám phá hôm nay."
      )
    );
    if (hasPlaceholderContext || (hasPlaceholderTitle && hasPlaceholderHook)) {
      return true;
    }
  } catch {
    // If invalid JSON, let Step 2 QA/self-fix handle it
  }
  return false;
}

function formatAgyFailure(code: number | null, meta: AgyExitMeta): string | null {
  if (meta.permissionDenied) {
    return `Antigravity bị chặn quyền công cụ trong chế độ tự động (${meta.permissionDenied}). Nếu bạn dùng tệp nằm ngoài thư mục xưởng, hãy kiểm tra lại đường dẫn tệp có tồn tại và đúng định dạng hỗ trợ (.docx, .pdf, .md, .txt, .pptx, .xlsx).`;
  }
  if (meta.noOutputDetected) {
    return `Antigravity kết thúc mà không tạo ra nội dung (${meta.errorMessages[0] || "no output produced"}).`;
  }
  if (code !== 0) {
    return `Antigravity CLI kết thúc với mã lỗi ${code}${meta.errorMessages[0] ? `: ${meta.errorMessages[0]}` : ""}.`;
  }
  return null;
}

export class JobManager {
  private jobs = new Map<string, StudioJob>();
  private procs = new Map<string, ChildProcess>();
  private pollers = new Map<string, ReturnType<typeof setInterval>>();
  private listeners = new Map<string, Set<JobListener>>();
  private videoQueue: Array<{ job: StudioJob; execute: () => Promise<void> }> = [];
  private activeVideoJobId: string | null = null;
  private jobsDir: string;

  constructor(private config: ResolvedStudioConfig) {
    this.jobsDir = path.join(config.paths.cacheDir, "web-jobs");
    fs.mkdirSync(this.jobsDir, { recursive: true });
    this.loadPersistedJobs();
  }

  private loadPersistedJobs() {
    if (!fs.existsSync(this.jobsDir)) return;
    const files = fs
      .readdirSync(this.jobsDir)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .slice(-40);

    for (const file of files) {
      try {
        const job = JSON.parse(
          fs.readFileSync(path.join(this.jobsDir, file), "utf8")
        ) as StudioJob;
        if (!Array.isArray(job.events)) {
          job.events = [];
        }
        if (job.status === "running" || job.status === "queued") {
          job.status = "error";
          job.queuePosition = undefined;
          job.error = "Server đã khởi động lại khi tiến trình đang chạy hoặc chờ.";
          job.finishedAt = new Date().toISOString();
          this.persist(job);
        }
        this.jobs.set(job.id, job);
      } catch {
        // skip corrupted file
      }
    }
  }

  private persist(job: StudioJob) {
    try {
      fs.writeFileSync(
        path.join(this.jobsDir, `${job.id}.json`),
        JSON.stringify(job, null, 2),
        "utf8"
      );
    } catch {
      // ignore disk write issues
    }
  }

  private notify(job: StudioJob) {
    const subs = this.listeners.get(job.id);
    if (subs) {
      for (const fn of subs) {
        try {
          fn(job);
        } catch {
          // ignore closed listener
        }
      }
    }
  }

  private appendLog(job: StudioJob, chunk: string) {
    job.logs += chunk;
    if (job.logs.length > 250_000) {
      job.logs = "...(đã rút gọn log cũ)...\n" + job.logs.slice(-200_000);
    }
    this.notify(job);
  }

  private upsertEvent(job: StudioJob, ev: AgentStreamEvent) {
    if (!Array.isArray(job.events)) job.events = [];
    const idx = job.events.findIndex((e) => e.stepKey === ev.stepKey);
    if (idx >= 0) {
      job.events[idx] = { ...job.events[idx], ...ev };
    } else {
      job.events.push(ev);
      if (job.events.length > 120) {
        job.events = job.events.slice(-120);
      }
    }
    if (ev.state === "active" || ev.kind === "tool" || ev.kind === "phase") {
      job.currentAction = ev.title;
    }
    this.notify(job);
  }

  private createJobBase(params: {
    kind: JobKind;
    title: string;
    engine: StudioJob["engine"];
    model?: string;
    targetSlug?: string;
    prompt?: string;
    initialStatus?: "queued" | "running";
  }): StudioJob {
    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
    const id = `${stamp}-${crypto.randomBytes(3).toString("hex")}`;
    const job: StudioJob = {
      id,
      kind: params.kind,
      title: params.title,
      engine: params.engine,
      model: params.model,
      targetSlug: params.targetSlug,
      prompt: params.prompt,
      events: [],
      status: params.initialStatus ?? "running",
      createdAt: new Date().toISOString(),
      logs: "",
    };
    this.jobs.set(id, job);
    this.persist(job);
    return job;
  }

  private refreshQueuePositions() {
    this.videoQueue.forEach((entry, idx) => {
      entry.job.queuePosition = idx + 1;
      this.persist(entry.job);
      this.notify(entry.job);
    });
  }

  private enqueueVideoWork(job: StudioJob, execute: () => Promise<void>) {
    if (this.activeVideoJobId !== null) {
      job.status = "queued";
      this.videoQueue.push({ job, execute });
      this.refreshQueuePositions();
      this.appendLog(
        job,
        `[Hàng đợi] Đã xếp vào vị trí #${job.queuePosition} — sẽ tự động chạy ngay khi video trước hoàn tất.\n`
      );
      this.persist(job);
      this.notify(job);
      return;
    }

    this.runVideoWorkNow(job, execute);
  }

  private runVideoWorkNow(job: StudioJob, execute: () => Promise<void>) {
    if (job.status === "cancelled") {
      this.drainVideoQueue();
      return;
    }
    this.activeVideoJobId = job.id;
    job.status = "running";
    job.queuePosition = undefined;
    this.persist(job);
    this.notify(job);

    execute()
      .catch((err) => {
        if ((job.status as JobStatus) === "cancelled") return;
        job.status = "error";
        job.error = (err as Error).message;
        job.finishedAt = new Date().toISOString();
        this.appendLog(job, `\n[ERROR] ${job.error}\n`);
        this.persist(job);
        this.notify(job);
      })
      .finally(() => {
        if (this.activeVideoJobId === job.id) {
          this.activeVideoJobId = null;
        }
        this.drainVideoQueue();
      });
  }

  private drainVideoQueue() {
    if (this.activeVideoJobId !== null) return;
    while (this.videoQueue.length > 0) {
      const next = this.videoQueue.shift()!;
      this.refreshQueuePositions();
      if (next.job.status === "cancelled") continue;
      this.appendLog(next.job, `\n[Hàng đợi] Tới lượt thực thi! Đang bắt đầu...\n`);
      this.runVideoWorkNow(next.job, next.execute);
      return;
    }
  }

  listJobs(): StudioJob[] {
    return Array.from(this.jobs.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  getJob(id: string): StudioJob | undefined {
    return this.jobs.get(id);
  }

  subscribe(id: string, fn: JobListener): () => void {
    let set = this.listeners.get(id);
    if (!set) {
      set = new Set();
      this.listeners.set(id, set);
    }
    set.add(fn);
    return () => {
      set?.delete(fn);
      if (set && set.size === 0) this.listeners.delete(id);
    };
  }

  cancelJob(id: string): StudioJob | null {
    const job = this.jobs.get(id);
    if (!job || (job.status !== "running" && job.status !== "queued")) {
      return job ?? null;
    }

    // Remove from pending video queue if queued
    const qIdx = this.videoQueue.findIndex((e) => e.job.id === id);
    if (qIdx >= 0) {
      this.videoQueue.splice(qIdx, 1);
      this.refreshQueuePositions();
    }

    const proc = this.procs.get(id);
    if (proc) {
      try {
        proc.kill("SIGTERM");
      } catch {
        // ignore
      }
      this.procs.delete(id);
    }

    const poller = this.pollers.get(id);
    if (poller) {
      clearInterval(poller);
      this.pollers.delete(id);
    }

    job.status = "cancelled";
    job.queuePosition = undefined;
    job.finishedAt = new Date().toISOString();
    this.appendLog(job, "\n[Studio] Tiến trình đã được hủy bởi người dùng.\n");
    this.persist(job);
    this.notify(job);

    if (this.activeVideoJobId === id) {
      this.activeVideoJobId = null;
      this.drainVideoQueue();
    }

    return job;
  }

  /**
   * Resolves a workspace npm script directly to `node.exe <entry>` so Windows
   * Node 22+ never hits `spawn EINVAL` on `.cmd` batch wrappers and never needs `shell: true`.
   */
  private resolveNodeScriptCommand(
    scriptName: string,
    scriptArgs: string[] = []
  ): { bin: string; args: string[]; display: string } {
    const tsxCli = path.join(this.config.workspaceRoot, "node_modules", "tsx", "dist", "cli.mjs");
    const tscCli = path.join(this.config.workspaceRoot, "node_modules", "typescript", "bin", "tsc");

    const tsxScripts: Record<string, string> = {
      "video:new": "scripts/new-project.ts",
      "video:check": "scripts/check-storyboard.ts",
      "video:media": "scripts/generate-media.ts",
      "video:tts": "scripts/generate-tts.ts",
      "video:stills": "scripts/render-stills.ts",
      "video:render": "scripts/render-video.ts",
      "video:audio": "scripts/remix-audio.ts",
      "video:build": "scripts/build-video.ts",
    };

    const display = scriptArgs.length
      ? `npm run ${scriptName} -- ${scriptArgs.join(" ")}`
      : `npm run ${scriptName}`;

    if (scriptName === "typecheck" && fs.existsSync(tscCli)) {
      return { bin: process.execPath, args: [tscCli, "--noEmit"], display };
    }

    const tsEntry = tsxScripts[scriptName];
    if (tsEntry && fs.existsSync(tsxCli)) {
      return {
        bin: process.execPath,
        args: [tsxCli, path.join(this.config.workspaceRoot, tsEntry), ...scriptArgs],
        display,
      };
    }

    // Fallback for any other script
    if (process.platform === "win32") {
      const cmdArgs = scriptArgs.length
        ? ["/d", "/s", "/c", "npm", "run", scriptName, "--", ...scriptArgs]
        : ["/d", "/s", "/c", "npm", "run", scriptName];
      return { bin: process.env.ComSpec || "cmd.exe", args: cmdArgs, display };
    }
    const unixArgs = scriptArgs.length
      ? ["run", scriptName, "--", ...scriptArgs]
      : ["run", scriptName];
    return { bin: "npm", args: unixArgs, display };
  }

  /**
   * Helper: spawns a local workspace script directly via `node.exe` and awaits its completion,
   * streaming live logs into the tracked job while supporting cancellation.
   */
  private runNpmStep(
    job: StudioJob,
    scriptName: string,
    scriptArgs: string[] = []
  ): Promise<{ code: number; output: string }> {
    if (scriptName === "typecheck") {
      ensureActiveProjectFiles(this.config);
    }
    const cmd = this.resolveNodeScriptCommand(scriptName, scriptArgs);
    const stepKey = `npm-${scriptName}-${Date.now()}`;
    const startedAt = Date.now();
    this.upsertEvent(job, {
      stepKey,
      kind: "phase",
      state: "active",
      title: cmd.display,
      time: new Date().toISOString(),
    });
    this.appendLog(job, `\n$ ${cmd.display}\n`);

    return new Promise((resolve, reject) => {
      let captured = "";
      const child = spawn(cmd.bin, cmd.args, {
        cwd: this.config.workspaceRoot,
        shell: false,
        windowsHide: true,
        env: { ...process.env, PYTHONUTF8: "1" },
        stdio: ["ignore", "pipe", "pipe"],
      });
      this.procs.set(job.id, child);

      const onChunk = (b: Buffer) => {
        const s = b.toString("utf8");
        captured += s;
        const lastNonEmpty = s
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .pop();
        if (lastNonEmpty) {
          this.upsertEvent(job, {
            stepKey,
            kind: "phase",
            state: "active",
            title: cmd.display,
            detail: lastNonEmpty.slice(0, 140),
            time: new Date().toISOString(),
          });
        }
        this.appendLog(job, s);
      };
      child.stdout?.on("data", onChunk);
      child.stderr?.on("data", onChunk);
      child.on("error", (err) => {
        this.procs.delete(job.id);
        this.upsertEvent(job, {
          stepKey,
          kind: "phase",
          state: "error",
          title: cmd.display,
          detail: err.message,
          time: new Date().toISOString(),
        });
        reject(err);
      });
      child.on("close", (code) => {
        this.procs.delete(job.id);
        const exitCode = code ?? 1;
        this.upsertEvent(job, {
          stepKey,
          kind: "phase",
          state: exitCode === 0 ? "done" : "error",
          title: cmd.display,
          durationSec: Number(((Date.now() - startedAt) / 1000).toFixed(1)),
          time: new Date().toISOString(),
        });
        resolve({ code: exitCode, output: captured });
      });
    });
  }

  private logIngestedDocuments(
    job: StudioJob,
    docs?: IngestedDocument[],
    warnings?: string[]
  ) {
    if (docs && docs.length > 0) {
      for (const d of docs) {
        const metaStr =
          d.charCount > 0
            ? `${d.charCount.toLocaleString("en-US")} ký tự · ${d.extractor}${d.truncatedInPrompt ? " · rút gọn trong prompt, bản đầy đủ trong workspace" : ""}`
            : d.extractor;
        this.appendLog(
          job,
          `[Tài liệu] Đã đọc "${d.fileName}" (${metaStr}) -> ${d.workspaceRelPath}\n`
        );
      }
    }
    if (warnings && warnings.length > 0) {
      for (const w of warnings) {
        this.appendLog(job, `[Tài liệu] Lưu ý: ${w}\n`);
      }
    }
  }

  /**
   * Helper: runs a single headless Antigravity CLI turn (file-edit only) and awaits exit.
   */
  private runAgyTurn(
    job: StudioJob,
    prompt: string,
    model?: string
  ): Promise<{ code: number; output: string; meta: AgyExitMeta }> {
    return new Promise((resolve) => {
      let captured = "";
      const child = spawnAgyPrompt({
        prompt,
        cwd: this.config.workspaceRoot,
        model,
        mode: "accept-edits",
        onLog: (chunk) => {
          captured += chunk;
          this.appendLog(job, chunk);
        },
        onEvent: (ev) => this.upsertEvent(job, ev),
        onExit: (code, meta) => {
          this.procs.delete(job.id);
          resolve({ code: code ?? 1, output: captured, meta });
        },
      });
      this.procs.set(job.id, child);
    });
  }

  /**
   * Hybrid End-to-End Video Creation / Revision Pipeline:
   * - On `antigravity-desktop`: dispatches full interactive conversation to Desktop App.
   * - On `agy-cli`:
   *   1) Scaffolds project folder (`video:new`) if missing
   *   2) Calls Antigravity (file-edit only, zero shell permission blocks!) to author `storyboard.json` + `illustrations.tsx`
   *   3) Runs `typecheck` + `video:check` (with 1 automatic Antigravity self-fix round if any TS/QA error appears!)
   *   4) Runs `video:tts`, `video:stills` (populates preview-sheet.jpg), and `video:render` (-14 LUFS MP4) directly!
   */
  async startVideoPipelineJob(params: {
    kind: "create-video" | "revise-video";
    title: string;
    slug: string;
    prompt: string;
    engine: AntigravityEngine;
    model?: string;
    ttsOffline?: boolean;
    displaySettings?: VideoDisplaySettingsPatch;
    stagedMedia?: Array<{ stagedPath: string; targetRelPath: string }>;
    ingestedDocs?: IngestedDocument[];
    docWarnings?: string[];
  }): Promise<StudioJob> {
    if (params.engine === "antigravity-desktop") {
      return this.startAntigravityJob({
        kind: params.kind,
        title: params.title,
        prompt: params.prompt,
        engine: "antigravity-desktop",
        model: params.model,
        targetSlug: params.slug,
      });
    }

    const job = this.createJobBase({
      kind: params.kind,
      title: params.title,
      engine: "agy-cli",
      model: params.model,
      targetSlug: params.slug,
      prompt: params.prompt,
      initialStatus: this.activeVideoJobId ? "queued" : "running",
    });

    const isCancelled = () => (job.status as JobStatus) === "cancelled";

    const runPipeline = async () => {
      const slug = params.slug;
      const projectDir = path.join(this.config.paths.projectsDir, slug);
      const sbPath = path.join(projectDir, "storyboard.json");
      const wasFreshlyScaffolded = !fs.existsSync(sbPath);

      this.logIngestedDocuments(job, params.ingestedDocs, params.docWarnings);

      // Step 0: Scaffold project directory if it doesn't exist yet
      if (wasFreshlyScaffolded) {
        this.appendLog(job, `[Bước 1/5] Khởi tạo khung dự án "${slug}"...\n`);
        const scaf = await this.runNpmStep(job, "video:new", [slug]);
        if (isCancelled()) return;
        if (scaf.code !== 0) {
          throw new Error(`Không khởi tạo được dự án "${slug}" (exit ${scaf.code}).`);
        }
      }

      // Copy any user-attached local media files (clips/images/lottie) into project public/
      if (params.stagedMedia && params.stagedMedia.length > 0) {
        const pubDir = path.join(projectDir, "public");
        for (const item of params.stagedMedia) {
          if (fs.existsSync(item.stagedPath)) {
            const dest = path.join(pubDir, item.targetRelPath);
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.copyFileSync(item.stagedPath, dest);
          }
        }
        this.appendLog(
          job,
          `[Media] Đã đưa ${params.stagedMedia.length} tệp đính kèm vào projects/${slug}/public/.\n`
        );
      }

      const preSbHash = sha256File(sbPath);
      const cleanupUntouchedScaffold = () => {
        if (!wasFreshlyScaffolded) return;
        if (!isUntouchedScaffoldStoryboard(sbPath, preSbHash)) return;
        try {
          fs.rmSync(projectDir, { recursive: true, force: true });
          ensureActiveProjectFiles(this.config);
        } catch {
          // ignore cleanup failure
        }
      };

      // Step 1: Antigravity authors storyboard.json & illustrations.tsx (file-only, zero shell permission errors!)
      this.appendLog(
        job,
        `\n[Bước 1/5] Antigravity (${params.model && params.model !== "default" ? params.model : "mặc định"}) đang viết kịch bản & vẽ minh họa SVG 2D...\n\n`
      );
      const gen = await this.runAgyTurn(job, params.prompt, params.model);
      if (isCancelled()) return;

      const agyFailure = formatAgyFailure(gen.code, gen.meta);
      if (agyFailure) {
        cleanupUntouchedScaffold();
        throw new Error(agyFailure);
      }

      if (params.kind === "create-video" && isUntouchedScaffoldStoryboard(sbPath, preSbHash)) {
        cleanupUntouchedScaffold();
        throw new Error(
          `Antigravity chưa ghi nội dung kịch bản mới vào projects/${slug}/storyboard.json (vẫn là khung mẫu mặc định). Đã dừng tiến trình để tránh render video rỗng — hãy kiểm tra nhật ký ở trên.`
        );
      }

      if (
        params.kind === "revise-video" &&
        preSbHash &&
        sha256File(sbPath) === preSbHash &&
        gen.meta.wroteFiles.length === 0
      ) {
        throw new Error(
          `Antigravity chưa cập nhật tệp nào cho dự án "${slug}". Đã dừng tiến trình để tránh render lại bản cũ — xem nhật ký ở trên.`
        );
      }

      // Enforce user's explicit display settings deterministically onto storyboard.json
      if (params.displaySettings && fs.existsSync(sbPath)) {
        try {
          updateVideoDisplaySettings(this.config, slug, params.displaySettings);
          this.appendLog(
            job,
            `\n[Cấu hình] Đã áp dụng thiết lập hiển thị (progressBar=${params.displaySettings.showProgressBar !== false}, channelBadge=${params.displaySettings.showChannelBadge !== false}, subtitles=${params.displaySettings.showSubtitles !== false}, fps=${params.displaySettings.fps ?? 30}).\n`
          );
        } catch (err) {
          this.appendLog(
            job,
            `\n[Cấu hình] Chưa thể áp dụng trước QA (${(err as Error).message}), sẽ thử lại sau bước kiểm tra.\n`
          );
        }
      }

      // Step 2: Typecheck + Vietnamese QA check (with 1 automatic AI self-fix round if needed)
      this.appendLog(job, `\n[Bước 2/5] Kiểm tra TypeScript & QA tiếng Việt...\n`);
      ensureActiveProjectFiles(this.config, slug);
      let tc = await this.runNpmStep(job, "typecheck");
      if (isCancelled()) return;
      let qa = await this.runNpmStep(job, "video:check", [slug]);
      if (isCancelled()) return;

      if (tc.code !== 0 || qa.code !== 0) {
        this.appendLog(
          job,
          `\n[Tự sửa] Phát hiện lỗi biên dịch/QA — gửi chi tiết lỗi cho Antigravity tự sửa 1 vòng...\n`
        );
        const fixPrompt = [
          `Dự án \`projects/${slug}/\` vừa gặp lỗi kiểm tra sau. KHÔNG chạy lệnh terminal — hãy chỉ đọc và sửa trực tiếp \`projects/${slug}/storyboard.json\` và \`projects/${slug}/illustrations.tsx\` để khắc phục triệt để:`,
          ``,
          tc.code !== 0 ? `### Lỗi TypeScript:\n\`\`\`\n${tc.output.slice(-2500)}\n\`\`\`` : "",
          qa.code !== 0 ? `### Lỗi QA (video:check):\n\`\`\`\n${qa.output.slice(-2500)}\n\`\`\`` : "",
        ]
          .filter(Boolean)
          .join("\n");

        const fixTurn = await this.runAgyTurn(job, fixPrompt, params.model);
        if (isCancelled()) return;
        const fixErr = formatAgyFailure(fixTurn.code, fixTurn.meta);
        if (fixErr) {
          throw new Error(`Antigravity không thể tự sửa lỗi: ${fixErr}`);
        }

        ensureActiveProjectFiles(this.config, slug);
        tc = await this.runNpmStep(job, "typecheck");
        if (isCancelled()) return;
        qa = await this.runNpmStep(job, "video:check", [slug]);
        if (isCancelled()) return;
        if (tc.code !== 0 || qa.code !== 0) {
          throw new Error("Vẫn còn lỗi TypeScript hoặc QA sau vòng tự sửa. Xem nhật ký bên dưới.");
        }
      }

      // Optional Media Step: Generate AI artwork or fetch Stock B-Roll if storyboard declares pending media
      try {
        const sb = loadStoryboard(this.config, slug);
        const pubDir = path.join(projectDir, "public");
        if (storyboardHasPendingMedia(sb, pubDir)) {
          this.appendLog(
            job,
            `\n[Media] Đang tự động sinh ảnh AI / tải clip Stock B-Roll cho các cảnh...\n`
          );
          const med = await this.runNpmStep(job, "video:media", [slug]);
          if (isCancelled()) return;
          if (med.code !== 0) {
            this.appendLog(
              job,
              `[Media] Cảnh báo: video:media kết thúc với mã ${med.code}, tiếp tục pipeline.\n`
            );
          }
        }
      } catch (err) {
        this.appendLog(job, `[Media] Bỏ qua bước sinh media tự động: ${(err as Error).message}\n`);
      }

      // Step 3: Synthesize Vietnamese voiceover via VieNeu-TTS
      this.appendLog(job, `\n[Bước 3/5] Tạo giọng đọc VieNeu-TTS & đồng bộ timeline...\n`);
      const ttsArgs = params.ttsOffline ? [slug, "--offline"] : [slug];
      const tts = await this.runNpmStep(job, "video:tts", ttsArgs);
      if (isCancelled()) return;
      if (tts.code !== 0) {
        throw new Error(`Bước tạo giọng VieNeu-TTS thất bại (exit ${tts.code}).`);
      }

      // Step 4: Render QA stills + contact sheet
      this.appendLog(job, `\n[Bước 4/5] Xuất ảnh kiểm thử & ghép lưới preview-sheet.jpg...\n`);
      const stills = await this.runNpmStep(job, "video:stills", [slug]);
      if (isCancelled()) return;
      if (stills.code !== 0) {
        throw new Error(`Bước xuất ảnh xem trước thất bại (exit ${stills.code}).`);
      }
      job.previewImageUrl = `/media/previews/${encodeURIComponent(slug)}/preview-sheet.jpg?v=${Date.now()}`;
      this.persist(job);
      this.notify(job);

      // Step 5: Render final MP4 + -14 LUFS loudness mastering
      this.appendLog(job, `\n[Bước 5/5] Render video MP4 hoàn chỉnh & chuẩn hoá −14 LUFS...\n`);
      const rend = await this.runNpmStep(job, "video:render", [slug]);
      if (isCancelled()) return;
      if (rend.code !== 0) {
        throw new Error(`Bước render MP4 thất bại (exit ${rend.code}).`);
      }

      job.status = "done";
      job.exitCode = 0;
      job.finishedAt = new Date().toISOString();
      this.appendLog(job, `\n[Hoàn tất] Video "${slug}" đã sẵn sàng tại output/${slug}.mp4!\n`);
      this.persist(job);
      this.notify(job);
    };

    this.enqueueVideoWork(job, runPipeline);
    return job;
  }

  /**
   * Starts an Antigravity prompt job via `agy` CLI or Antigravity Desktop Conversations API.
   */
  async startAntigravityJob(params: {
    kind: JobKind;
    title: string;
    prompt: string;
    engine: AntigravityEngine;
    model?: string;
    targetSlug?: string;
  }): Promise<StudioJob> {
    const job = this.createJobBase({
      kind: params.kind,
      title: params.title,
      engine: params.engine,
      model: params.model,
      targetSlug: params.targetSlug,
      prompt: params.prompt,
    });

    if (params.engine === "antigravity-desktop") {
      this.appendLog(
        job,
        `[Antigravity Desktop] Đang mở cuộc hội thoại mới trong ứng dụng Antigravity...\n`
      );
      try {
        const conv = await createDesktopConversation({
          title: params.title,
          prompt: params.prompt,
          model: params.model && params.model !== "default" ? params.model : undefined,
          tags: ["viet-2d-video-studio", params.kind],
        });
        job.conversationId = conv.id;
        this.appendLog(
          job,
          `[Antigravity Desktop] Đã tạo hội thoại: ${conv.id}\n[Antigravity Desktop] Trạng thái ban đầu: ${conv.runState}\nBạn có thể mở trực tiếp cuộc hội thoại "${params.title}" trong ứng dụng Antigravity để theo dõi chi tiết!\n`
        );
        this.persist(job);

        const poller = setInterval(async () => {
          if (job.status !== "running") {
            clearInterval(poller);
            this.pollers.delete(job.id);
            return;
          }
          try {
            const st = await getDesktopConversationState(conv.id);
            if (st.runState === "RUN_STATE_IDLE") {
              clearInterval(poller);
              this.pollers.delete(job.id);
              job.status = "done";
              job.finishedAt = new Date().toISOString();
              this.appendLog(
                job,
                `\n[Antigravity Desktop] Hoàn tất! ${st.summary ? `Tóm tắt: ${st.summary}` : ""}\n`
              );
              this.persist(job);
              this.notify(job);
            }
          } catch (err) {
            clearInterval(poller);
            this.pollers.delete(job.id);
            job.status = "error";
            job.error = (err as Error).message;
            job.finishedAt = new Date().toISOString();
            this.appendLog(job, `\n[Antigravity Desktop] Lỗi kiểm tra trạng thái: ${job.error}\n`);
            this.persist(job);
            this.notify(job);
          }
        }, 4000);

        this.pollers.set(job.id, poller);
        return job;
      } catch (err) {
        job.status = "error";
        job.error = (err as Error).message;
        job.finishedAt = new Date().toISOString();
        this.appendLog(job, `\n[ERROR] ${job.error}\n`);
        this.persist(job);
        this.notify(job);
        return job;
      }
    }

    // Default: agy-cli streaming execution directly in workspace
    this.appendLog(
      job,
      `[Antigravity CLI] Model: ${params.model || "mặc định"} | Workspace: ${this.config.workspaceRoot}\n[Antigravity CLI] Đang thực thi prompt...\n\n`
    );

    try {
      const child = spawnAgyPrompt({
        prompt: params.prompt,
        cwd: this.config.workspaceRoot,
        model: params.model,
        mode: "accept-edits",
        onLog: (chunk) => this.appendLog(job, chunk),
        onEvent: (ev) => this.upsertEvent(job, ev),
        onExit: (code, meta) => {
          this.procs.delete(job.id);
          if (job.status === "cancelled") return;
          job.exitCode = code;
          job.finishedAt = new Date().toISOString();
          const failMsg = formatAgyFailure(code, meta);
          if (!failMsg) {
            job.status = "done";
            this.appendLog(job, `\n[Antigravity CLI] Hoàn tất thành công (exit 0).\n`);
          } else {
            job.status = "error";
            job.error = failMsg;
            this.appendLog(job, `\n[Antigravity CLI] Thất bại: ${failMsg}\n`);
          }
          this.persist(job);
          this.notify(job);
        },
      });
      this.procs.set(job.id, child);
    } catch (err) {
      job.status = "error";
      job.error = (err as Error).message;
      job.finishedAt = new Date().toISOString();
      this.appendLog(job, `\n[ERROR] ${job.error}\n`);
      this.persist(job);
      this.notify(job);
    }

    return job;
  }

  /**
   * End-to-end reference video -> Style Guide job:
   * 1) Downloads TikTok/YouTube/Facebook URL via yt-dlp OR reads uploaded/local file
   * 2) Probes dimensions/duration & extracts 16 keyframes + 4x4 contact sheet (`sheet.jpg`)
   * 3) Dispatches Antigravity (agy CLI or Desktop API) to inspect the frames visually & author `styles/<id>.md`
   * 4) Cleans up the raw reference video file after extraction while keeping lightweight `sheet.jpg`.
   */
  startStyleFromVideoJob(params: {
    url?: string;
    uploadedRefId?: string;
    uploadedVideoPath?: string;
    localPath?: string;
    notes?: string;
    suggestedId?: string;
    engine: AntigravityEngine;
    model?: string;
  }): StudioJob {
    const label = params.suggestedId
      ? params.suggestedId
      : params.url
        ? params.url.replace(/^https?:\/\//i, "").slice(0, 38)
        : path.basename(params.uploadedVideoPath || params.localPath || "video-mau");

    const job = this.createJobBase({
      kind: "generate-style-from-video",
      title: `Học phong cách từ video: ${label}`,
      engine: params.engine,
      model: params.model,
    });

    const runAsync = async () => {
      const refId = params.uploadedRefId || job.id;
      const refDir = path.join(this.config.paths.cacheDir, "style-refs", refId);
      fs.mkdirSync(refDir, { recursive: true });

      let videoPath = "";
      let sourceTitle: string | undefined;
      let shouldDeleteVideoAfter = false;
      let sourceLabel = "Video tải lên";

      if (params.url?.trim()) {
        sourceLabel = `Link: ${params.url.trim()}`;
        const dl = await downloadReferenceVideo(
          this.config,
          params.url.trim(),
          refDir,
          (chunk) => this.appendLog(job, chunk)
        );
        videoPath = dl.videoPath;
        sourceTitle = dl.sourceTitle;
        shouldDeleteVideoAfter = true;
      } else if (params.uploadedVideoPath && fs.existsSync(params.uploadedVideoPath)) {
        sourceLabel = `Tệp tải lên: ${path.basename(params.uploadedVideoPath)}`;
        videoPath = params.uploadedVideoPath;
        shouldDeleteVideoAfter = true;
      } else if (params.localPath?.trim()) {
        const resolved = path.resolve(params.localPath.trim());
        if (!fs.existsSync(resolved)) {
          throw new Error(`Không tìm thấy tệp video cục bộ: ${resolved}`);
        }
        sourceLabel = `Tệp cục bộ: ${path.basename(resolved)}`;
        videoPath = resolved;
      } else {
        throw new Error("Cần cung cấp link video (TikTok/YouTube/Facebook) hoặc tệp video.");
      }

      if (job.status === "cancelled") return;

      const bundle = extractReferenceKeyframes(
        this.config,
        refId,
        videoPath,
        refDir,
        (chunk) => this.appendLog(job, chunk),
        sourceTitle
      );

      // Remove heavy raw video once 16 keyframes + contact sheet are extracted
      if (shouldDeleteVideoAfter && fs.existsSync(videoPath)) {
        try {
          fs.rmSync(videoPath, { force: true });
        } catch {
          // ignore cleanup failure
        }
      }

      job.previewImageUrl = bundle.sheetUrl;
      const prompt = buildStyleFromVideoPrompt({
        bundle,
        notes: params.notes,
        suggestedId: params.suggestedId,
        sourceLabel,
      });
      job.prompt = prompt;
      this.persist(job);
      this.notify(job);

      if ((job.status as JobStatus) === "cancelled") return;

      if (params.engine === "antigravity-desktop") {
        this.appendLog(
          job,
          `\n[Antigravity Desktop] Đang gửi bảng 16 khung hình tới Antigravity Desktop để phân tích phong cách...\n`
        );
        const conv = await createDesktopConversation({
          title: job.title,
          prompt,
          model: params.model && params.model !== "default" ? params.model : undefined,
          tags: ["viet-2d-video-studio", "style-from-video"],
        });
        job.conversationId = conv.id;
        this.appendLog(
          job,
          `[Antigravity Desktop] Đã tạo hội thoại: ${conv.id} (${conv.runState})\n`
        );
        this.persist(job);

        const poller = setInterval(async () => {
          if (job.status !== "running") {
            clearInterval(poller);
            this.pollers.delete(job.id);
            return;
          }
          try {
            const st = await getDesktopConversationState(conv.id);
            if (st.runState === "RUN_STATE_IDLE") {
              clearInterval(poller);
              this.pollers.delete(job.id);
              job.status = "done";
              job.finishedAt = new Date().toISOString();
              this.appendLog(
                job,
                `\n[Antigravity Desktop] Hoàn tất tạo mẫu phong cách! ${st.summary || ""}\n`
              );
              this.persist(job);
              this.notify(job);
            }
          } catch (err) {
            clearInterval(poller);
            this.pollers.delete(job.id);
            job.status = "error";
            job.error = (err as Error).message;
            job.finishedAt = new Date().toISOString();
            this.appendLog(job, `\n[ERROR] ${job.error}\n`);
            this.persist(job);
            this.notify(job);
          }
        }, 4000);
        this.pollers.set(job.id, poller);
        return;
      }

      this.appendLog(
        job,
        `\n[Antigravity CLI] Đang gửi 16 khung hình (${bundle.sheetPath}) cho Antigravity phân tích & viết file styles/*.md...\n\n`
      );

      const child = spawnAgyPrompt({
        prompt,
        cwd: this.config.workspaceRoot,
        model: params.model,
        mode: "accept-edits",
        onLog: (chunk) => this.appendLog(job, chunk),
        onEvent: (ev) => this.upsertEvent(job, ev),
        onExit: (code, meta) => {
          this.procs.delete(job.id);
          if (job.status === "cancelled") return;
          job.exitCode = code;
          job.finishedAt = new Date().toISOString();
          const failMsg = formatAgyFailure(code, meta);
          if (!failMsg) {
            job.status = "done";
            this.appendLog(job, `\n[Antigravity CLI] Hoàn tất tạo mẫu phong cách (exit 0).\n`);
          } else {
            job.status = "error";
            job.error = failMsg;
            this.appendLog(job, `\n[Antigravity CLI] Thất bại: ${failMsg}\n`);
          }
          this.persist(job);
          this.notify(job);
        },
      });
      this.procs.set(job.id, child);
    };

    runAsync().catch((err) => {
      if (job.status === "cancelled") return;
      job.status = "error";
      job.error = (err as Error).message;
      job.finishedAt = new Date().toISOString();
      this.appendLog(job, `\n[ERROR] ${job.error}\n`);
      this.persist(job);
      this.notify(job);
    });

    return job;
  }

  /**
   * Runs one of the repo's local scripts (`video:tts`, `video:stills`, `video:render`, `video:audio`)
   * through the shared FIFO video queue so concurrent builds never overwrite `src/active-project.ts`.
   */
  startNpmScriptJob(params: {
    kind: JobKind;
    title: string;
    scriptName: string;
    scriptArgs: string[];
    targetSlug?: string;
  }): StudioJob {
    const job = this.createJobBase({
      kind: params.kind,
      title: params.title,
      engine: "local-cli",
      targetSlug: params.targetSlug,
      initialStatus: this.activeVideoJobId ? "queued" : "running",
    });

    const execute = async () => {
      const res = await this.runNpmStep(job, params.scriptName, params.scriptArgs);
      if ((job.status as JobStatus) === "cancelled") return;
      job.exitCode = res.code;
      job.finishedAt = new Date().toISOString();
      job.status = res.code === 0 ? "done" : "error";
      if (res.code !== 0) job.error = `Lệnh thất bại với mã lỗi ${res.code}`;
      this.appendLog(
        job,
        `\n[Studio] ${res.code === 0 ? "Hoàn tất thành công." : `Thất bại (exit ${res.code}).`}\n`
      );
      this.persist(job);
      this.notify(job);
    };

    this.enqueueVideoWork(job, execute);
    return job;
  }

  /**
   * Generates or revises a Presentation Slide Deck via Antigravity (`deck.json`),
   * then deterministically compiles `output/slides/<slug>/index.html` for live preview & PDF export.
   */
  async startSlideDeckJob(params: {
    kind: "create-slide" | "revise-slide";
    title: string;
    slug: string;
    prompt: string;
    engine: AntigravityEngine;
    model?: string;
    ingestedDocs?: IngestedDocument[];
    docWarnings?: string[];
  }): Promise<StudioJob> {
    if (params.engine === "antigravity-desktop") {
      return this.startAntigravityJob({
        kind: params.kind,
        title: params.title,
        prompt: params.prompt,
        engine: "antigravity-desktop",
        model: params.model,
        targetSlug: params.slug,
      });
    }

    const job = this.createJobBase({
      kind: params.kind,
      title: params.title,
      engine: "agy-cli",
      model: params.model,
      targetSlug: params.slug,
      prompt: params.prompt,
    });

    const runAsync = async () => {
      this.logIngestedDocuments(job, params.ingestedDocs, params.docWarnings);
      this.appendLog(
        job,
        `[Xưởng Slide] Antigravity (${params.model && params.model !== "default" ? params.model : "mặc định"}) đang biên soạn deck.json cho "${params.slug}"...\n\n`
      );
      const turn = await this.runAgyTurn(job, params.prompt, params.model);
      if ((job.status as JobStatus) === "cancelled") return;
      const failMsg = formatAgyFailure(turn.code, turn.meta);
      if (failMsg) {
        throw new Error(failMsg);
      }

      const stepKey = `compile-slide-${Date.now()}`;
      this.upsertEvent(job, {
        stepKey,
        kind: "phase",
        state: "active",
        title: `Biên dịch trình chiếu HTML: ${params.slug}`,
        time: new Date().toISOString(),
      });
      const compiled = compileSlideDeckFiles(this.config, params.slug);
      this.upsertEvent(job, {
        stepKey,
        kind: "phase",
        state: "done",
        title: `Biên dịch trình chiếu HTML: ${params.slug}`,
        detail: `${compiled.deck.slides.length} slide · ${compiled.deck.aspect} · theme ${compiled.deck.theme}`,
        time: new Date().toISOString(),
      });

      job.status = "done";
      job.exitCode = 0;
      job.finishedAt = new Date().toISOString();
      this.appendLog(
        job,
        `\n[Xưởng Slide] Hoàn tất ${compiled.deck.slides.length} slide tại output/slides/${params.slug}/index.html!\n`
      );
      this.persist(job);
      this.notify(job);
    };

    runAsync().catch((err) => {
      if ((job.status as JobStatus) === "cancelled") return;
      job.status = "error";
      job.error = (err as Error).message;
      job.finishedAt = new Date().toISOString();
      this.appendLog(job, `\n[ERROR] ${job.error}\n`);
      this.persist(job);
      this.notify(job);
    });

    return job;
  }

  /**
   * Designs or revises a Graphic Poster / Announcement / Infographic via Antigravity:
   * 1) Resolves Wikipedia/Wikimedia/direct logo URLs & uploaded logos + generates scannable QR codes.
   * 2) Prompts Antigravity to craft clean Vietnamese editorial HTML+CSS+SVG (`output/images/<id>.html`).
   * 3) Injects real logo/QR data URIs and renders a crisp 2× Retina PNG via headless Chrome/Edge on Drive D.
   */
  async startPosterDesignJob(params: {
    kind: "create-poster" | "revise-poster";
    title: string;
    posterId: string;
    userPrompt: string;
    aspect: PosterAspect;
    posterStyle: string;
    negativeNotes?: string;
    uploadedAssets?: UploadedPosterAssetRef[];
    existingCreatedAt?: string;
    engine: AntigravityEngine;
    model?: string;
    ingestedDocs?: IngestedDocument[];
    docWarnings?: string[];
  }): Promise<StudioJob> {
    const imagesDir = getImagesDir(this.config);
    const absHtmlPath = path.join(imagesDir, `${params.posterId}.html`);
    const relHtmlPath = path
      .relative(this.config.workspaceRoot, absHtmlPath)
      .replace(/\\/g, "/");

    const job = this.createJobBase({
      kind: params.kind,
      title: params.title,
      engine: params.engine,
      model: params.model,
      targetSlug: params.posterId,
      prompt: params.userPrompt,
    });

    const runAsync = async () => {
      this.logIngestedDocuments(job, params.ingestedDocs, params.docWarnings);
      // Phase 1: Resolve logos & generate real QR codes
      const assetStep = `poster-assets-${Date.now()}`;
      this.upsertEvent(job, {
        stepKey: assetStep,
        kind: "phase",
        state: "active",
        title: "Tải logo thật & tạo mã QR tự động",
        time: new Date().toISOString(),
      });
      this.appendLog(job, `[Xưởng Poster] Đang kiểm tra đường dẫn logo / hình ảnh và mã QR...\n`);

      const prepared = await preparePosterAssets(
        this.config,
        params.userPrompt,
        params.uploadedAssets || []
      );
      if ((job.status as JobStatus) === "cancelled") return;

      const assetSummary = [
        prepared.logos.length ? `${prepared.logos.length} logo/ảnh thật` : null,
        prepared.qrs.length ? `${prepared.qrs.length} mã QR quét được` : null,
      ]
        .filter(Boolean)
        .join(" · ") || "Thiết kế thuần typography & đồ họa vector";

      this.upsertEvent(job, {
        stepKey: assetStep,
        kind: "phase",
        state: "done",
        title: "Tải logo thật & tạo mã QR tự động",
        detail: assetSummary,
        time: new Date().toISOString(),
      });
      for (const l of prepared.logos) {
        this.appendLog(
          job,
          `  + Logo thật (${l.token}): ${l.label}${l.width && l.height ? ` [${l.width}×${l.height}]` : ""}\n`
        );
      }
      for (const q of prepared.qrs) {
        this.appendLog(job, `  + Mã QR (${q.token}): ${q.sourceUrl}\n`);
      }
      for (const w of prepared.warnings) {
        this.appendLog(job, `  ! Lưu ý tài nguyên: ${w}\n`);
      }

      // Phase 2: Build Art Director prompt & run Antigravity
      const agyPrompt =
        params.kind === "revise-poster"
          ? buildRevisePosterPrompt({
              relHtmlPath,
              aspect: params.aspect,
              instruction: params.userPrompt,
              prepared,
            })
          : buildCreatePosterPrompt({
              posterId: params.posterId,
              userPrompt: params.userPrompt,
              aspect: params.aspect,
              posterStyle: params.posterStyle,
              negativeNotes: params.negativeNotes,
              prepared,
              relHtmlPath,
            });
      job.prompt = agyPrompt;
      this.persist(job);

      if (params.engine === "antigravity-desktop") {
        const conv = await createDesktopConversation({
          title: job.title,
          prompt: agyPrompt,
          model: params.model && params.model !== "default" ? params.model : undefined,
          tags: ["viet-2d-video-studio", "poster-studio"],
        });
        job.conversationId = conv.id;
        this.appendLog(
          job,
          `\n[Antigravity Desktop] Đã mở hội thoại ${conv.id} (${conv.runState}) thiết kế poster ${params.posterId}...\n`
        );
        this.persist(job);
        this.notify(job);

        const prevMtime = fs.existsSync(absHtmlPath) ? fs.statSync(absHtmlPath).mtimeMs : 0;
        let idleTicks = 0;
        await new Promise<void>((resolve, reject) => {
          const poller = setInterval(async () => {
            if (job.status === "cancelled") {
              clearInterval(poller);
              this.pollers.delete(job.id);
              resolve();
              return;
            }
            try {
              const st = await getDesktopConversationState(conv.id);
              const fileReady =
                fs.existsSync(absHtmlPath) && fs.statSync(absHtmlPath).mtimeMs > prevMtime;
              if (st.runState === "RUN_STATE_IDLE") {
                idleTicks++;
                if (fileReady || idleTicks >= 2) {
                  clearInterval(poller);
                  this.pollers.delete(job.id);
                  resolve();
                }
              }
            } catch (err) {
              clearInterval(poller);
              this.pollers.delete(job.id);
              reject(err);
            }
          }, 3500);
          this.pollers.set(job.id, poller);
        });
      } else {
        this.appendLog(
          job,
          `\n[Xưởng Poster] Antigravity (${
            params.model && params.model !== "default" ? params.model : "mặc định"
          }) đang dàn trang bố cục & chữ tiếng Việt (${params.aspect})...\n\n`
        );
        const turn = await this.runAgyTurn(job, agyPrompt, params.model);
        if ((job.status as JobStatus) === "cancelled") return;
        const failMsg = formatAgyFailure(turn.code, turn.meta);
        if (failMsg) {
          throw new Error(failMsg);
        }
      }

      if ((job.status as JobStatus) === "cancelled") return;

      // Phase 3: Inject real logos/QR + render crisp 2x Retina PNG via headless Chromium on Drive D
      const renderStep = `poster-render-${Date.now()}`;
      this.upsertEvent(job, {
        stepKey: renderStep,
        kind: "phase",
        state: "active",
        title: `Xuất ảnh Poster PNG 2× Retina (${params.aspect})`,
        time: new Date().toISOString(),
      });
      this.appendLog(job, `\n[Xưởng Poster] Đang nhúng logo/QR thật & xuất ảnh PNG độ phân giải cao...\n`);

      const item = await finalizePosterFromHtml(this.config, {
        posterId: params.posterId,
        title: params.title.replace(/^(Thiết kế|Sửa)\s+poster:\s*/i, ""),
        prompt: params.userPrompt,
        negativeNotes: params.negativeNotes,
        posterStyle: params.posterStyle,
        aspect: params.aspect,
        prepared,
        createdAt: params.existingCreatedAt,
      });

      this.upsertEvent(job, {
        stepKey: renderStep,
        kind: "phase",
        state: "done",
        title: `Xuất ảnh Poster PNG 2× Retina (${params.aspect})`,
        detail: `${item.width}×${item.height}px · ${item.fileSizeKb} KB`,
        time: new Date().toISOString(),
      });

      job.status = "done";
      job.exitCode = 0;
      job.finishedAt = new Date().toISOString();
      this.appendLog(
        job,
        `\n[Xưởng Poster] Hoàn tất poster sắc nét tại output/images/${item.filename} (${item.width}×${item.height}px, ${item.fileSizeKb} KB)!\n`
      );
      this.persist(job);
      this.notify(job);
    };

    runAsync().catch((err) => {
      if ((job.status as JobStatus) === "cancelled") return;
      job.status = "error";
      job.error = (err as Error).message;
      job.finishedAt = new Date().toISOString();
      this.appendLog(job, `\n[ERROR] ${job.error}\n`);
      this.persist(job);
      this.notify(job);
    });

    return job;
  }
}
