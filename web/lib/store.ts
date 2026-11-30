import fs from "node:fs";
import path from "node:path";
import {
  ASPECT_RATIOS,
  BGM_PRESETS,
  FONT_PRESETS,
  StoryboardSchema,
  THEME_NAMES,
  VIENEU_VOICES,
  type SceneMediaSpec,
  type Storyboard,
  type TimelineData,
  type VideoMode,
} from "../../src/types/storyboard";
import { getProjectPaths } from "../../scripts/lib/project-io";
import { lintProject, type LintReport } from "../../scripts/lib/storyboard-lint";
import type { ResolvedStudioConfig } from "../../scripts/lib/studio-config";
import {
  deriveCleanTopicForSlug,
  ingestReferencedDocuments,
  resolveWorkspaceDocStagingDir,
  type IngestedDocument,
  type UploadedDocRef,
} from "./doc-ingest";

export interface StyleGuideItem {
  id: string;
  name: string;
  category: string;
  videoMode: VideoMode;
  defaultTheme: string;
  fontPreset: string;
  bgmPreset: string;
  defaultVoice: string;
  aspect: string;
  summary: string;
  content: string;
  updatedAt: string;
}

export interface ContentTemplateItem {
  id: string;
  name: string;
  category: string;
  description: string;
  aspect: string;
  targetDurationSec: number;
  recommendedStyleId: string;
  recommendedVoice: string;
  recommendedBgm: string;
  sceneBlueprint: string[];
  promptTemplate: string;
  updatedAt?: string;
}

export interface VideoLibraryItem {
  slug: string;
  title: string;
  subtitle: string;
  channelName: string;
  videoMode: VideoMode;
  artStyle: string;
  aspect: string;
  fps: number;
  voice: string;
  theme: string;
  fontPreset: string;
  styleGuide: string;
  bgmPreset: string;
  bgmVolume: number;
  sfxEnabled: boolean;
  normalizeLoudness: boolean;
  showProgressBar: boolean;
  showChannelBadge: boolean;
  showSubtitles: boolean;
  sceneCount: number;
  durationSec: number;
  hasVideo: boolean;
  fileSizeMb: number | null;
  videoUrl: string | null;
  hasContactSheet: boolean;
  contactSheetUrl: string | null;
  previews: string[];
  lint: { errors: number; warnings: number } | null;
  updatedAt: string;
}

export function slugifyVietnamese(input: string): string {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return normalized || `video-${Date.now().toString(36)}`;
}

export function assertSafeId(raw: string, label = "id"): string {
  const cleaned = raw.trim();
  if (!/^[a-z0-9][a-z0-9-_]{0,63}$/i.test(cleaned)) {
    throw new Error(`${label} không hợp lệ (chỉ dùng chữ cái, số, dấu - hoặc _).`);
  }
  return cleaned;
}

function parseFrontmatter(content: string): Record<string, string> {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const meta: Record<string, string> = {};
  if (!m) return meta;
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (key) meta[key] = val;
  }
  return meta;
}

function extractSummaryFromStyleMd(content: string): string {
  const body = content.replace(/^---[\s\S]*?---\r?\n/, "");
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("-") && !l.startsWith("*"));
  const clean = (lines[0] || "").replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 160).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

// ============================================================================
// 1. STYLE GUIDES (`styles/*.md`)
// ============================================================================

export function getStylesDir(config: ResolvedStudioConfig): string {
  const dir = path.join(config.workspaceRoot, "styles");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function listStyles(config: ResolvedStudioConfig): StyleGuideItem[] {
  const dir = getStylesDir(config);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "STYLE-GUIDE-SPEC.md")
    .sort();

  return files.map((file) => {
    const full = path.join(dir, file);
    const content = fs.readFileSync(full, "utf8");
    const stat = fs.statSync(full);
    const meta = parseFrontmatter(content);
    const id = file.replace(/\.md$/, "");
    return {
      id,
      name: meta.name || id,
      category: meta.category || "explainer",
      videoMode: (meta.videoMode as VideoMode) || "2d-svg",
      defaultTheme: meta.defaultTheme || "warm-folk",
      fontPreset: meta.fontPreset || "folk-rounded",
      bgmPreset: meta.bgmPreset || "lofi-warm",
      defaultVoice: meta.defaultVoice || config.tts.defaultVoice,
      aspect: meta.aspect || "9:16",
      summary: extractSummaryFromStyleMd(content),
      content,
      updatedAt: stat.mtime.toISOString(),
    };
  });
}

export function saveStyle(
  config: ResolvedStudioConfig,
  idRaw: string,
  content: string
): StyleGuideItem {
  const id = assertSafeId(idRaw, "Style ID");
  if (id === "STYLE-GUIDE-SPEC") {
    throw new Error("Không thể ghi đè file khuôn STYLE-GUIDE-SPEC.");
  }
  const full = path.join(getStylesDir(config), `${id}.md`);
  fs.writeFileSync(full, content.trimEnd() + "\n", "utf8");
  const found = listStyles(config).find((s) => s.id === id);
  if (!found) throw new Error("Không thể đọc lại style vừa lưu.");
  return found;
}

export function deleteStyle(config: ResolvedStudioConfig, idRaw: string): void {
  const id = assertSafeId(idRaw, "Style ID");
  if (id === "STYLE-GUIDE-SPEC") {
    throw new Error("Không thể xóa file khuôn STYLE-GUIDE-SPEC.");
  }
  const full = path.join(getStylesDir(config), `${id}.md`);
  if (!fs.existsSync(full)) throw new Error(`Không tìm thấy mẫu video "${id}".`);
  fs.rmSync(full, { force: true });
}

export function buildGenerateStylePrompt(params: {
  prompt: string;
  suggestedId?: string;
}): string {
  const idHint = params.suggestedId
    ? assertSafeId(params.suggestedId, "Style ID")
    : slugifyVietnamese(params.prompt).slice(0, 32);

  return [
    `Hãy tạo một **Mẫu Video (Style Guide)** mới trong thư mục \`styles/\` theo đúng khuôn \`styles/STYLE-GUIDE-SPEC.md\`.`,
    ``,
    `## Mô tả phong cách người dùng yêu cầu`,
    params.prompt.trim(),
    ``,
    `## Ràng buộc kỹ thuật bắt buộc`,
    `- Lưu file tại: \`styles/${idHint}.md\` (hoặc chọn slug tiếng Việt không dấu ngắn gọn nếu phù hợp hơn).`,
    `- Đọc trước \`styles/STYLE-GUIDE-SPEC.md\` và một mẫu có sẵn (ví dụ \`styles/warm-folk-2d.md\`) để khớp cấu trúc 100%.`,
    `- Giá trị trong YAML frontmatter PHẢI nằm trong danh sách hợp lệ của hệ thống:`,
    `  - \`defaultTheme\`: một trong [${THEME_NAMES.join(", ")}]`,
    `  - \`fontPreset\`: một trong [${FONT_PRESETS.join(", ")}]`,
    `  - \`bgmPreset\`: một trong [${BGM_PRESETS.join(", ")}]`,
    `  - \`defaultVoice\`: một trong [${VIENEU_VOICES.join(", ")}]`,
    `  - \`aspect\`: một trong [${ASPECT_RATIOS.join(", ")}]`,
    `- Mô tả rõ ràng bằng con số cụ thể (mã hex, độ dài câu, vùng an toàn 9:16, nhịp độ, loại cảnh, âm thanh SFX, checklist tự kiểm).`,
    `- **LƯU Ý:** KHÔNG chạy bất kỳ lệnh terminal/shell nào — chỉ dùng công cụ đọc file và ghi file.`,
    `- Sau khi ghi file xong, tóm tắt ngắn gọn tên file và các thông số chính của mẫu mới.`,
  ].join("\n");
}

// ============================================================================
// 2. CONTENT TEMPLATES (`content-templates/*.json`)
// ============================================================================

export function getContentTemplatesDir(config: ResolvedStudioConfig): string {
  const dir = path.join(config.workspaceRoot, "content-templates");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function listContentTemplates(
  config: ResolvedStudioConfig
): ContentTemplateItem[] {
  const dir = getContentTemplatesDir(config);
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const items: ContentTemplateItem[] = [];
  for (const file of files) {
    try {
      const full = path.join(dir, file);
      const parsed = JSON.parse(fs.readFileSync(full, "utf8")) as ContentTemplateItem;
      const stat = fs.statSync(full);
      items.push({
        ...parsed,
        id: parsed.id || file.replace(/\.json$/, ""),
        sceneBlueprint: Array.isArray(parsed.sceneBlueprint) ? parsed.sceneBlueprint : [],
        updatedAt: stat.mtime.toISOString(),
      });
    } catch {
      // skip invalid json
    }
  }
  return items;
}

export function saveContentTemplate(
  config: ResolvedStudioConfig,
  item: ContentTemplateItem
): ContentTemplateItem {
  const id = assertSafeId(item.id || slugifyVietnamese(item.name || "mau-noi-dung"), "Template ID");
  const normalized: ContentTemplateItem = {
    id,
    name: (item.name || id).trim(),
    category: (item.category || "explainer").trim(),
    description: (item.description || "").trim(),
    aspect: item.aspect || "9:16",
    targetDurationSec: Number(item.targetDurationSec) || 60,
    recommendedStyleId: item.recommendedStyleId || "warm-folk-2d",
    recommendedVoice: item.recommendedVoice || config.tts.defaultVoice,
    recommendedBgm: item.recommendedBgm || "lofi-warm",
    sceneBlueprint: Array.isArray(item.sceneBlueprint)
      ? item.sceneBlueprint.map((s) => String(s).trim()).filter(Boolean)
      : [],
    promptTemplate: (item.promptTemplate || "").trim(),
  };

  const full = path.join(getContentTemplatesDir(config), `${id}.json`);
  fs.writeFileSync(full, JSON.stringify(normalized, null, 2) + "\n", "utf8");
  return { ...normalized, updatedAt: new Date().toISOString() };
}

export function deleteContentTemplate(
  config: ResolvedStudioConfig,
  idRaw: string
): void {
  const id = assertSafeId(idRaw, "Template ID");
  const full = path.join(getContentTemplatesDir(config), `${id}.json`);
  if (!fs.existsSync(full)) {
    throw new Error(`Không tìm thấy mẫu nội dung "${id}".`);
  }
  fs.rmSync(full, { force: true });
}

export function buildGenerateContentTemplatePrompt(params: {
  prompt: string;
  suggestedId?: string;
}): string {
  const idHint = params.suggestedId
    ? assertSafeId(params.suggestedId, "Template ID")
    : slugifyVietnamese(params.prompt).slice(0, 36);

  return [
    `Hãy tạo một **Mẫu Nội dung Video (Content Template)** mới dưới dạng file JSON lưu tại \`content-templates/${idHint}.json\`.`,
    ``,
    `## Yêu cầu của người dùng`,
    params.prompt.trim(),
    ``,
    `## Quy cách bắt buộc`,
    `- Đọc trước 1 file mẫu trong \`content-templates/\` (ví dụ \`content-templates/giai-thich-kien-thuc-60s.json\`) và danh sách file trong \`styles/\` để đặt đúng cấu trúc JSON.`,
    `- Các trường bắt buộc: \`id\`, \`name\`, \`category\`, \`description\`, \`aspect\`, \`targetDurationSec\`, \`recommendedStyleId\`, \`recommendedVoice\`, \`recommendedBgm\`, \`sceneBlueprint\` (mảng 5–8 bước dàn ý rõ loại cảnh Remotion), và \`promptTemplate\` (dùng biến \`{{topic}}\`, \`{{duration}}\`, \`{{audience}}\`, \`{{notes}}\`).`,
    `- **LƯU Ý:** KHÔNG chạy bất kỳ lệnh terminal/shell nào — chỉ dùng công cụ đọc file và ghi file.`,
    `- Kiểm tra file JSON hợp lệ trước khi kết thúc và tóm tắt ngắn gọn kết quả.`,
  ].join("\n");
}

// ============================================================================
// 3. VIDEOS LIBRARY (`projects/*` + `output/*.mp4`)
// ============================================================================

export function listVideos(config: ResolvedStudioConfig): VideoLibraryItem[] {
  if (!fs.existsSync(config.paths.projectsDir)) return [];
  const entries = fs
    .readdirSync(config.paths.projectsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  const items: VideoLibraryItem[] = [];

  for (const dir of entries) {
    const slug = dir.name;
    const p = getProjectPaths(config, slug);
    if (!fs.existsSync(p.storyboardPath)) continue;

    let sb: Storyboard | null = null;
    try {
      sb = StoryboardSchema.parse(JSON.parse(fs.readFileSync(p.storyboardPath, "utf8")));
    } catch {
      continue;
    }

    let timeline: TimelineData | null = null;
    if (fs.existsSync(p.timelinePath)) {
      try {
        timeline = JSON.parse(fs.readFileSync(p.timelinePath, "utf8")) as TimelineData;
      } catch {
        // ignore
      }
    }

    const hasVideo = fs.existsSync(p.outputVideoPath);
    const videoStat = hasVideo ? fs.statSync(p.outputVideoPath) : null;
    const sbStat = fs.statSync(p.storyboardPath);
    const updatedMs = Math.max(sbStat.mtimeMs, videoStat?.mtimeMs ?? 0);

    const hasContactSheet = fs.existsSync(p.contactSheetPath);
    const previews = fs.existsSync(p.previewsDir)
      ? fs
          .readdirSync(p.previewsDir)
          .filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && f !== "preview-sheet.jpg")
          .sort()
          .map((f) => `/media/previews/${encodeURIComponent(slug)}/${encodeURIComponent(f)}`)
      : [];

    let lint: { errors: number; warnings: number } | null = null;
    try {
      const rep: LintReport = lintProject(config, slug);
      lint = { errors: rep.errors, warnings: rep.warnings };
    } catch {
      lint = null;
    }

    items.push({
      slug,
      title: sb.title,
      subtitle: sb.subtitle || "",
      channelName: sb.channelName ?? config.branding.channelName,
      videoMode: sb.videoMode ?? "2d-svg",
      artStyle: sb.artStyle ?? "",
      aspect: sb.aspect ?? "9:16",
      fps: sb.fps ?? 30,
      voice: sb.voice ?? config.tts.defaultVoice,
      theme: sb.defaultTheme ?? "warm-folk",
      fontPreset: sb.fontPreset ?? "folk-rounded",
      styleGuide: sb.styleGuide ?? "",
      bgmPreset: sb.bgm?.preset ?? (sb.bgm?.file ? "custom" : "none"),
      bgmVolume: sb.bgm?.volume ?? 0.14,
      sfxEnabled: sb.sfx !== false,
      normalizeLoudness: sb.normalizeLoudness !== false,
      showProgressBar: sb.showProgressBar !== false,
      showChannelBadge: sb.showChannelBadge !== false,
      showSubtitles: sb.showSubtitles !== false,
      sceneCount: sb.scenes.length,
      durationSec: timeline?.totalDurationInSec ?? 0,
      hasVideo,
      fileSizeMb: videoStat ? Number((videoStat.size / (1024 * 1024)).toFixed(2)) : null,
      videoUrl: hasVideo ? `/media/output/${encodeURIComponent(slug)}.mp4?v=${Math.floor(updatedMs)}` : null,
      hasContactSheet,
      contactSheetUrl: hasContactSheet
        ? `/media/previews/${encodeURIComponent(slug)}/preview-sheet.jpg?v=${Math.floor(updatedMs)}`
        : null,
      previews,
      lint,
      updatedAt: new Date(updatedMs).toISOString(),
    });
  }

  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getVideoDetail(config: ResolvedStudioConfig, slugRaw: string) {
  const slug = assertSafeId(slugRaw, "Slug");
  const p = getProjectPaths(config, slug);
  if (!fs.existsSync(p.storyboardPath)) {
    throw new Error(`Không tìm thấy dự án "${slug}".`);
  }
  const summary = listVideos(config).find((v) => v.slug === slug);
  const storyboardRaw = fs.readFileSync(p.storyboardPath, "utf8");
  const lintReport = lintProject(config, slug);
  return {
    summary,
    storyboardRaw,
    lintReport,
  };
}

export function saveVideoStoryboard(
  config: ResolvedStudioConfig,
  slugRaw: string,
  storyboardRaw: string
) {
  const slug = assertSafeId(slugRaw, "Slug");
  const p = getProjectPaths(config, slug);
  if (!fs.existsSync(p.storyboardPath)) {
    throw new Error(`Không tìm thấy dự án "${slug}".`);
  }
  const parsed = JSON.parse(storyboardRaw);
  const validated = StoryboardSchema.parse(parsed);
  fs.writeFileSync(p.storyboardPath, JSON.stringify(validated, null, 2) + "\n", "utf8");
  return getVideoDetail(config, slug);
}

export interface VideoDisplaySettingsPatch {
  showProgressBar?: boolean;
  showChannelBadge?: boolean;
  showSubtitles?: boolean;
  channelName?: string;
  fps?: number;
  normalizeLoudness?: boolean;
}

export function updateVideoDisplaySettings(
  config: ResolvedStudioConfig,
  slugRaw: string,
  patch: VideoDisplaySettingsPatch
) {
  const slug = assertSafeId(slugRaw, "Slug");
  const p = getProjectPaths(config, slug);
  if (!fs.existsSync(p.storyboardPath)) {
    throw new Error(`Không tìm thấy dự án "${slug}".`);
  }
  const raw = JSON.parse(fs.readFileSync(p.storyboardPath, "utf8")) as Record<string, unknown>;
  if (typeof patch.showProgressBar === "boolean") raw.showProgressBar = patch.showProgressBar;
  if (typeof patch.showChannelBadge === "boolean") raw.showChannelBadge = patch.showChannelBadge;
  if (typeof patch.showSubtitles === "boolean") raw.showSubtitles = patch.showSubtitles;
  if (typeof patch.normalizeLoudness === "boolean") raw.normalizeLoudness = patch.normalizeLoudness;
  if (typeof patch.channelName === "string" && patch.channelName.trim()) {
    raw.channelName = patch.channelName.trim();
  }
  if (typeof patch.fps === "number" && (patch.fps === 30 || patch.fps === 60)) {
    raw.fps = patch.fps;
  }
  const validated = StoryboardSchema.parse(raw);
  fs.writeFileSync(p.storyboardPath, JSON.stringify(validated, null, 2) + "\n", "utf8");
  return getVideoDetail(config, slug);
}

export function updateSceneMedia(
  config: ResolvedStudioConfig,
  slugRaw: string,
  sceneId: string,
  patch: {
    media?: Partial<SceneMediaSpec>;
    lottie?: string;
    convertToMediaStory?: boolean;
  }
) {
  const slug = assertSafeId(slugRaw, "Slug");
  const p = getProjectPaths(config, slug);
  if (!fs.existsSync(p.storyboardPath)) {
    throw new Error(`Không tìm thấy dự án "${slug}".`);
  }
  const raw = JSON.parse(fs.readFileSync(p.storyboardPath, "utf8")) as {
    scenes: Array<Record<string, unknown>>;
  };
  const idx = raw.scenes.findIndex((s) => s.id === sceneId);
  if (idx === -1) {
    throw new Error(`Không tìm thấy cảnh "${sceneId}" trong dự án "${slug}".`);
  }
  const sc = raw.scenes[idx];
  if (patch.media) {
    const existing = (sc.media && typeof sc.media === "object" ? sc.media : {}) as Record<string, unknown>;
    sc.media = { ...existing, ...patch.media };
    if (patch.convertToMediaStory && sc.type !== "media-story" && sc.type !== "parallax-25d") {
      sc.type = "media-story";
    }
  }
  if (patch.lottie !== undefined) {
    const existing25 = (sc.motion25d && typeof sc.motion25d === "object" ? sc.motion25d : { variant: "tilt-deck" }) as Record<string, unknown>;
    sc.motion25d = { ...existing25, lottie: patch.lottie || undefined };
  }
  const validated = StoryboardSchema.parse(raw);
  fs.writeFileSync(p.storyboardPath, JSON.stringify(validated, null, 2) + "\n", "utf8");
  return getVideoDetail(config, slug);
}

export function deleteVideoProject(config: ResolvedStudioConfig, slugRaw: string): void {
  const slug = assertSafeId(slugRaw, "Slug");
  const p = getProjectPaths(config, slug);
  if (fs.existsSync(p.projectDir)) {
    fs.rmSync(p.projectDir, { recursive: true, force: true });
  }
  if (fs.existsSync(p.outputVideoPath)) {
    fs.rmSync(p.outputVideoPath, { force: true });
  }
  if (fs.existsSync(p.silentVideoPath)) {
    fs.rmSync(p.silentVideoPath, { force: true });
  }
}

// ============================================================================
// 4. VIDEO CREATION & REVISION PROMPTS FOR ANTIGRAVITY
// ============================================================================

export interface AttachedMediaItem {
  id: string;
  filename: string;
  relPath: string;
  kind: "image" | "video" | "lottie";
}

export interface CreateVideoPromptInput {
  slug?: string;
  topic: string;
  audience?: string;
  notes?: string;
  videoMode?: VideoMode;
  artStyle?: string;
  preset3d?: string;
  variant25d?: string;
  mediaLayout?: string;
  attachedMedia?: AttachedMediaItem[];
  attachedDocs?: UploadedDocRef[];
  styleId?: string;
  contentTemplateId?: string;
  aspect?: string;
  durationSec?: number | string;
  voice?: string;
  bgmPreset?: string;
  sfxEnabled?: boolean;
  ttsOffline?: boolean;
  showProgressBar?: boolean;
  showChannelBadge?: boolean;
  showSubtitles?: boolean;
  channelName?: string;
  fps?: number;
  normalizeLoudness?: boolean;
}

/**
 * Parses flexible duration strings: "90", "1:30", "10:00", "10p", "10m", "10 phút", or numbers.
 * Clamped safely between 10s and 900s (15 minutes).
 */
export function parseDurationSeconds(raw: number | string | undefined, fallback = 60): number {
  if (raw === undefined || raw === null || raw === "") return fallback;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(10, Math.min(900, Math.round(raw)));
  }
  const str = String(raw).trim().toLowerCase();
  if (!str) return fallback;

  // Format mm:ss (e.g. "1:30", "10:00")
  const colon = str.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
  if (colon) {
    const sec = Number(colon[1]) * 60 + Number(colon[2]);
    return Math.max(10, Math.min(900, sec));
  }

  // Format Xm / Xp / X phút (e.g. "10p", "5 phút", "2.5m")
  const mins = str.match(/^(\d+(?:[.,]\d+)?)\s*(?:p|ph|phut|phút|m|min|mins)$/);
  if (mins) {
    const sec = Math.round(Number(mins[1].replace(",", ".")) * 60);
    return Math.max(10, Math.min(900, sec));
  }

  // Format Xs / X giây / bare number
  const secs = str.match(/^(\d+(?:[.,]\d+)?)\s*(?:s|sec|giay|giây)?$/);
  if (secs) {
    const sec = Math.round(Number(secs[1].replace(",", ".")));
    return Math.max(10, Math.min(900, sec));
  }

  return fallback;
}

function formatDurationVietnamese(sec: number): string {
  if (sec < 60) return `${sec} giây`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (s === 0) return `${m} phút (${sec} giây)`;
  return `${m} phút ${s} giây (${sec} giây)`;
}

export function buildCreateVideoPrompt(
  config: ResolvedStudioConfig,
  input: CreateVideoPromptInput & {
    authorFilesOnly?: boolean;
    docStagingDir?: string;
    strictDocuments?: boolean;
  }
): {
  slug: string;
  durationSec: number;
  prompt: string;
  ingestedDocs: IngestedDocument[];
  docWarnings: string[];
} {
  const slug = input.slug?.trim()
    ? assertSafeId(slugifyVietnamese(input.slug), "Slug")
    : slugifyVietnamese(deriveCleanTopicForSlug(input.topic, input.attachedDocs));

  const docStagingDir =
    input.docStagingDir ||
    resolveWorkspaceDocStagingDir(
      config,
      path.join(config.paths.cacheDir, "doc-sources", slug),
      slug
    );

  const topicIngest = ingestReferencedDocuments(config, input.topic.trim(), {
    stagingDir: docStagingDir,
    attachedDocs: input.attachedDocs,
    strict: Boolean(input.strictDocuments),
  });
  const notesIngest = input.notes?.trim()
    ? ingestReferencedDocuments(config, input.notes.trim(), {
        stagingDir: docStagingDir,
        strict: Boolean(input.strictDocuments),
      })
    : null;

  const ingestedDocs: IngestedDocument[] = [...topicIngest.documents];
  const seenDocPaths = new Set(ingestedDocs.map((d) => d.originalPath.toLowerCase()));
  if (notesIngest) {
    for (const d of notesIngest.documents) {
      if (!seenDocPaths.has(d.originalPath.toLowerCase())) {
        seenDocPaths.add(d.originalPath.toLowerCase());
        ingestedDocs.push(d);
      }
    }
  }
  const docWarnings = [
    ...topicIngest.warnings,
    ...(notesIngest?.warnings || []),
  ];

  const cleanTopic =
    topicIngest.sanitizedText.trim() ||
    (ingestedDocs.length > 0
      ? `Tóm tắt và trình bày nội dung chính từ tài liệu đính kèm (${ingestedDocs.map((d) => d.fileName).join(", ")}).`
      : "Tạo video kiến thức mới");
  const cleanNotes = notesIngest?.sanitizedText || "Không có ghi chú thêm.";

  const style = input.styleId
    ? listStyles(config).find((s) => s.id === input.styleId)
    : undefined;
  const tpl = input.contentTemplateId
    ? listContentTemplates(config).find((t) => t.id === input.contentTemplateId)
    : undefined;

  const duration = parseDurationSeconds(input.durationSec, tpl?.targetDurationSec || 60);
  const durationLabel = formatDurationVietnamese(duration);
  const aspect = input.aspect || style?.aspect || tpl?.aspect || config.branding.defaultAspect;
  const voice = input.voice || style?.defaultVoice || tpl?.recommendedVoice || config.tts.defaultVoice;
  const bgm = input.bgmPreset || style?.bgmPreset || tpl?.recommendedBgm || "lofi-warm";
  const audience = input.audience?.trim() || "Người xem Việt Nam trên TikTok / YouTube Shorts";
  const notes = cleanNotes;

  const renderedTemplate = tpl?.promptTemplate
    ? tpl.promptTemplate
        .replace(/\{\{topic\}\}/g, cleanTopic)
        .replace(/\{\{duration\}\}/g, String(duration))
        .replace(/\{\{audience\}\}/g, audience)
        .replace(/\{\{notes\}\}/g, notes)
    : `Tạo video kiến thức hoạt hình 2D thời lượng khoảng ${durationLabel} về chủ đề:\n${cleanTopic}\nĐối tượng: ${audience}\nGhi chú: ${notes}`;

  const showProgressBar = input.showProgressBar ?? config.branding.showProgressBar;
  const showChannelBadge = input.showChannelBadge ?? config.branding.showChannelBadge;
  const showSubtitles = input.showSubtitles ?? true;
  const videoMode: VideoMode = input.videoMode || style?.videoMode || "2d-svg";
  const artStyle = input.artStyle?.trim() || "cinematic";

  const modeLabels: Record<VideoMode, string> = {
    "2d-svg": "Hoạt hình 2D Flat-Vector (SVG + React)",
    "ai-storybook": `Tranh minh họa AI kể chuyện + Ken Burns (${artStyle})`,
    "3d-motion": "Đồ họa 3D Motion Graphics (Three.js / WebGL)",
    "broll-footage": "Ghép Video Thực Tế / Stock B-Roll / Screen Recording",
    "25d-lottie": "Hiệu ứng 2.5D CSS 3D (Thẻ lật, Parallax) + Lottie",
  };

  const lines: string[] = [
    `Hãy thực hiện trọn gói quy trình \`doc-to-video\` (\`.agents/skills/doc-to-video/SKILL.md\`) để tạo video mới với slug \`${slug}\`.`,
    ``,
    `## 1. Yêu cầu nội dung`,
    renderedTemplate,
    ``,
    `## 2. Cấu hình phong cách & kỹ thuật`,
    `- **Chế độ dựng video (\`videoMode\`):** \`${videoMode}\` — ${modeLabels[videoMode]}`,
    `- **Slug dự án:** \`${slug}\``,
    `- **Tỷ lệ khung hình:** \`${aspect}\``,
    `- **Thời lượng mục tiêu:** ~${durationLabel}`,
    `- **Giọng đọc VieNeu-TTS:** \`${voice}\`${input.ttsOffline ? " (chạy cờ `--offline`)" : ""}`,
    `- **Nhạc nền (BGM preset):** \`${bgm}\` (volume \`0.14\`)`,
    `- **Hiệu ứng chuyển cảnh (SFX):** ${input.sfxEnabled === false ? "`false`" : "`true`"}`,
    `- **Chuẩn hoá âm lượng:** \`normalizeLoudness: ${input.normalizeLoudness === false ? "false" : "true"}\`${input.normalizeLoudness === false ? "" : " (−14 LUFS)"}`,
    `- **Cấu hình hiển thị:** \`fps: ${input.fps === 60 ? 60 : 30}\`, \`showProgressBar: ${showProgressBar ? "true" : "false"}\`, \`showChannelBadge: ${showChannelBadge ? "true" : "false"}\`, \`showSubtitles: ${showSubtitles ? "true" : "false"}\`, \`channelName: "${(input.channelName?.trim() || config.branding.channelName).replace(/"/g, "'")}"\``,
  ];

  // Mode-specific authoring instructions
  if (videoMode === "ai-storybook") {
    lines.push(
      ``,
      `### Hướng dẫn riêng cho chế độ Tranh Minh Họa AI (\`ai-storybook\` — Tự sinh miễn phí FLUX.1 / Z-Image / SD3.5)`,
      `- Đặt \`"videoMode": "ai-storybook"\` và \`"artStyle": "${artStyle}"\` ở cấp gốc \`storyboard.json\`.`,
      `- **Bắt buộc giữ đồng nhất nhân vật & ánh sáng xuyên suốt video:** tự định nghĩa 1 mô tả cố định (ví dụ ngoại hình nhân vật chính, trang phục, bảng màu, chất liệu tranh) rồi lặp lại nhất quán trong \`media.prompt\` của mọi cảnh để các khung hình liền mạch như một bộ phim.`,
      `- Dùng \`"type": "media-story"\` cho hầu hết các cảnh, mỗi cảnh viết block \`media\` chi tiết bằng tiếng Anh:`,
      `  \`"media": { "kind": "image", "prompt": "<English visual prompt: recurring character/style anchor + specific scene action + camera shot + dramatic lighting, NO text, NO watermark>", "artStyle": "${artStyle}", "motion": "zoom-in"|"zoom-out"|"pan-left"|"pan-right"|"pan-up"|"drift", "overlay": "warm-dust"|"vignette"|"light-leak"|"film-grain", "layout": "${input.mediaLayout || "fullscreen"}", "dim": 0.34 }\``,
      `- Luân phiên \`motion\` giữa các cảnh liên tiếp để chuyển động máy quay luôn sống động. Trong \`illustrations.tsx\` chỉ cần export \`export const ILLUSTRATIONS: IllustrationMap = {};\`.`,
      `- Hệ thống Studio sẽ tự chạy \`npm run video:media -- ${slug}\` (tự gọi FLUX.1-schnell / Z-Image-Turbo / SD3.5-Turbo / Pollinations miễn phí) để vẽ toàn bộ tranh trước khi render.`
    );
  } else if (videoMode === "3d-motion") {
    lines.push(
      ``,
      `### Hướng dẫn riêng cho chế độ Đồ Họa 3D Three.js (\`3d-motion\` — 10 sân khấu 3D miễn phí 100%)`,
      `- Đặt \`"videoMode": "3d-motion"\` ở cấp gốc \`storyboard.json\`, ưu tiên theme tương phản cao (\`cyber-navy\`, \`night-mystery\`, \`royal-finale\`).`,
      `- Dùng \`"type": "scene-3d"\` với block \`scene3d\` luân phiên 10 sân khấu 3D dựng sẵn: \`"product-showcase-3d"\`, \`"bar-chart-3d"\`, \`"globe-network-3d"\`, \`"cube-matrix-3d"\`, \`"solar-orbit-3d"\`, \`"isometric-blocks-3d"\`, \`"floating-cards-3d"\`, \`"dna-helix-3d"\`, \`"timeline-3d"\`, \`"radar-pulse-3d"\`${input.preset3d ? ` (ưu tiên dùng \`"${input.preset3d}"\` ở cảnh điểm nhấn)` : ""}.`,
      `- Luân phiên \`cameraMotion\`: \`"orbit"\`, \`"dolly-in"\`, \`"crane-up"\`, \`"pendulum"\`. Với cảnh số liệu / mốc thời gian / tầng kiến trúc, thêm mảng \`scene3d.items: [{ "label": "...", "value": 85, "color": "#F59E0B" }]\`.`
    );
  } else if (videoMode === "broll-footage") {
    lines.push(
      ``,
      `### Hướng dẫn riêng cho chế độ Ghép Video Thực Tế / B-Roll / Screen Recording (\`broll-footage\` — Tự tìm kho miễn phí)`,
      `- Đặt \`"videoMode": "broll-footage"\` ở cấp gốc \`storyboard.json\`.`,
      `- Dùng \`"type": "media-story"\` với \`"media": { "kind": "video", "layout": "${input.mediaLayout || "fullscreen"}", "overlay": "vignette", "dim": 0.34, "muted": true, "loop": true }\`.`,
      `- Với mỗi cảnh chưa có clip đính kèm, điền CẢ \`"stockQuery": "<2-3 từ khóa tiếng Anh rõ nghĩa để tìm clip Wikimedia/NASA/Pexels hoặc ảnh Openverse>"\` VÀ \`"prompt": "<mô tả ảnh dự phòng bằng tiếng Anh>"\` để hệ thống tự tải B-Roll miễn phí (và tự động chuyển sang ảnh HD + Ken Burns hoặc FLUX AI nếu chủ đề trừu tượng).`
    );
    if (input.attachedMedia && input.attachedMedia.length > 0) {
      lines.push(`- **Clip/ảnh người dùng đã tải sẵn vào thư mục \`public/\` của dự án (HÃY SỬ DỤNG TRỰC TIẾP qua \`media.src\`):**`);
      for (const att of input.attachedMedia) {
        lines.push(`  - \`${att.relPath}\` (${att.kind}, tên gốc: ${att.filename})`);
      }
    }
  } else if (videoMode === "25d-lottie") {
    lines.push(
      ``,
      `### Hướng dẫn riêng cho chế độ 2.5D CSS 3D + Lottie (\`25d-lottie\` — Miễn phí 100%, render nhanh)`,
      `- Đặt \`"videoMode": "25d-lottie"\` ở cấp gốc \`storyboard.json\`.`,
      `- Dùng \`"type": "parallax-25d"\` và luân phiên \`motion25d.variant\`: \`"kinetic-3d"\`, \`"flip-cards"\`, \`"tilt-deck"\`, \`"parallax-layers"\`${input.variant25d ? ` (ưu tiên \`"${input.variant25d}"\`)` : ""}.`,
      `- Với \`"flip-cards"\` và \`"tilt-deck"\`, điền mảng \`motion25d.cards: [{ "badge": "01", "title": "...", "subtitle": "...", "backTitle": "...", "backText": "...", "color": "#F59E0B" }]\`.`,
      `- Gắn 8 hoạt ảnh Lottie dựng sẵn qua \`motion25d.lottie\`: \`"sparkles"\`, \`"pulse-rings"\`, \`"orbit-dots"\`, \`"check-burst"\`, \`"wave-bars"\`, \`"arrow-up"\`, \`"flame-glow"\`, hoặc \`"loading-rings"\`.`
    );
  }

  if (input.attachedMedia && input.attachedMedia.length > 0 && videoMode !== "broll-footage") {
    lines.push(`- **Media đính kèm sẵn trong \`public/\` (có thể gán qua \`media.src\` hoặc \`motion25d.lottie\`):**`);
    for (const att of input.attachedMedia) {
      lines.push(`  - \`${att.relPath}\` (${att.kind}, ${att.filename})`);
    }
  }

  if (duration >= 180) {
    const estScenesMin = Math.max(14, Math.round(duration / 13));
    const estScenesMax = Math.max(estScenesMin + 4, Math.round(duration / 9.5));
    const estChapters = Math.min(7, Math.max(3, Math.round(duration / 110)));
    const estWords = Math.round(duration * 2.55);
    lines.push(
      ``,
      `### Lưu ý riêng cho video dài (${durationLabel})`,
      `- Chia nội dung thành **${estChapters} chương rõ ràng** với khoảng **${estScenesMin}–${estScenesMax} cảnh** (~${estWords} từ lời đọc tiếng Việt, trung bình 25–48 từ/cảnh để nhịp nói tự nhiên, không dồn chữ).`,
      `- Mỗi đầu chương dùng cảnh chuyển nhịp (\`title-hero\` hoặc \`timeline-flow\`) và đổi \`theme\` giữa các chương để người xem không bị mệt mắt.`,
      `- Tái sử dụng thông minh 8–14 component minh họa SVG trong \`illustrations.tsx\` bằng cách truyền \`variant\` / \`illustrationProps\` khác nhau cho từng cảnh để code gọn, dễ bảo trì và render nhanh ổn định.`
    );
  }

  if (style) {
    lines.push(
      `- **Mẫu phong cách áp dụng:** Đọc và tuân thủ đầy đủ file \`styles/${style.id}.md\` (\`styleGuide: "${style.id}"\`, \`defaultTheme: "${style.defaultTheme}"\`, \`fontPreset: "${style.fontPreset}"\`).`
    );
  }

  let nextSection = 3;
  if (tpl && tpl.sceneBlueprint.length > 0) {
    lines.push(``, `## ${nextSection}. Dàn ý cảnh tham chiếu (${tpl.name})`);
    tpl.sceneBlueprint.forEach((step) => lines.push(`- ${step}`));
    nextSection++;
  }

  if (input.authorFilesOnly) {
    lines.push(
      ``,
      `## ${nextSection}. Phạm vi thực thi (Chế độ Hybrid — KHÔNG chạy lệnh terminal)`,
      `- Hệ thống Studio đã tạo sẵn thư mục \`projects/${slug}/\` và sẽ **tự động chạy** \`typecheck\`, \`video:check\`, \`video:media\` (nếu có ảnh AI/Stock B-Roll), \`video:tts\`, \`video:stills\` và \`video:render\` ngay sau khi bạn hoàn tất.`,
      `- **TUYỆT ĐỐI KHÔNG chạy lệnh terminal/shell.** Chỉ dùng công cụ đọc file (\`.agents/skills/doc-to-video/SKILL.md\`, \`styles/*.md\`) và ghi hoàn chỉnh 2 file:`,
      `  1. \`projects/${slug}/storyboard.json\` (đúng schema Zod, không lỗi ký hiệu \`₫\` hay ký tự Unicode rớt font, đúng \`videoMode\`, \`aspect\`, \`voice\`, \`bgm\`, \`sfx\`, \`fontPreset\`, \`styleGuide\`).`,
      `  2. \`projects/${slug}/illustrations.tsx\` (export đúng \`ILLUSTRATIONS: IllustrationMap\` khớp mọi khóa \`illustration\` đã dùng; với chế độ \`2d-svg\` thì vẽ SVG 2D riêng theo chủ đề, với chế độ \`ai-storybook\` / \`3d-motion\` / \`broll-footage\` / \`25d-lottie\` chỉ cần export rỗng hoặc thêm icon phụ nếu có).`,
      `- Ghi xong 2 file hãy tóm tắt ngắn gọn các cảnh đã viết.`
    );
  } else {
    lines.push(
      ``,
      `## ${nextSection}. Quy trình bắt buộc phải hoàn tất`,
      `1. Tạo khung dự án \`npm run video:new -- ${slug}\` (nếu chưa có).`,
      `2. Viết \`projects/${slug}/storyboard.json\` và vẽ minh họa SVG 2D riêng theo chủ đề trong \`projects/${slug}/illustrations.tsx\`.`,
      `3. Chạy \`npm run typecheck\` và \`npm run video:check -- ${slug}\` cho tới khi 0 lỗi.`,
      `4. Tạo giọng đọc: \`npm run video:tts -- ${slug}${input.ttsOffline ? " --offline" : ""}\`.`,
      `5. Xuất ảnh kiểm thử: \`npm run video:stills -- ${slug}\` và đọc \`projects/${slug}/previews/preview-sheet.jpg\` để kiểm tra không lỗi chữ/bố cục.`,
      `6. Render video hoàn chỉnh: \`npm run video:render -- ${slug}\` (đầu ra \`output/${slug}.mp4\`).`
    );
  }

  const docContextBlocks = [
    topicIngest.promptContextBlock,
    notesIngest && notesIngest.documents.some((d) => !topicIngest.documents.some((td) => td.originalPath.toLowerCase() === d.originalPath.toLowerCase()))
      ? notesIngest.promptContextBlock
      : "",
  ].filter(Boolean);

  if (docContextBlocks.length > 0) {
    lines.push(``, ...docContextBlocks);
  }

  return {
    slug,
    durationSec: duration,
    prompt: lines.join("\n"),
    ingestedDocs,
    docWarnings,
  };
}

export function buildReviseVideoPrompt(params: {
  config?: ResolvedStudioConfig;
  slug: string;
  instruction: string;
  ttsOffline?: boolean;
  authorFilesOnly?: boolean;
  strictDocuments?: boolean;
}): { prompt: string; ingestedDocs: IngestedDocument[]; docWarnings: string[] } {
  const slug = assertSafeId(params.slug, "Slug");
  let instruction = params.instruction.trim();
  let docBlock = "";
  let ingestedDocs: IngestedDocument[] = [];
  let docWarnings: string[] = [];

  if (params.config) {
    const stagingDir = resolveWorkspaceDocStagingDir(
      params.config,
      path.join(params.config.paths.projectsDir, slug, "sources"),
      slug
    );
    const ingest = ingestReferencedDocuments(params.config, instruction, {
      stagingDir,
      strict: Boolean(params.strictDocuments),
    });
    instruction = ingest.sanitizedText;
    docBlock = ingest.promptContextBlock;
    ingestedDocs = ingest.documents;
    docWarnings = ingest.warnings;
  }

  if (params.authorFilesOnly) {
    const lines = [
      `Hãy chỉnh sửa dự án video hiện có \`${slug}\` theo yêu cầu sau của người dùng:`,
      ``,
      `> ${instruction}`,
      ``,
      `## Phạm vi thực thi (Chế độ Hybrid — KHÔNG chạy lệnh terminal)`,
      `1. Đọc \`projects/${slug}/storyboard.json\` và \`projects/${slug}/illustrations.tsx\`.`,
      `2. Sửa chính xác 2 file trên theo yêu cầu người dùng (nội dung, giọng đọc, phong cách, minh họa SVG, hoặc nhạc nền).`,
      `3. **TUYỆT ĐỐI KHÔNG chạy lệnh terminal/shell** — hệ thống Studio sẽ tự chạy \`typecheck\`, \`video:check\`, \`video:tts\`, \`video:stills\` và \`video:render\` ngay sau khi bạn lưu xong file.`,
    ];
    if (docBlock) lines.push(``, docBlock);
    return { prompt: lines.join("\n"), ingestedDocs, docWarnings };
  }
  const lines = [
    `Hãy chỉnh sửa dự án video hiện có \`${slug}\` theo yêu cầu sau của người dùng:`,
    ``,
    `> ${instruction}`,
    ``,
    `## Quy trình thực hiện`,
    `1. Đọc \`projects/${slug}/storyboard.json\` và \`projects/${slug}/illustrations.tsx\`.`,
    `2. Thực hiện chính xác các thay đổi được yêu cầu (nội dung, giọng đọc, phong cách, minh họa SVG, hoặc nhạc nền).`,
    `3. Chạy \`npm run typecheck\` và \`npm run video:check -- ${slug}\`.`,
    `4. Nếu lời đọc hoặc giọng có thay đổi, chạy lại \`npm run video:tts -- ${slug}${params.ttsOffline ? " --offline" : ""}\`.`,
    `5. Chạy \`npm run video:stills -- ${slug}\` kiểm tra \`preview-sheet.jpg\`, sau đó render lại \`npm run video:render -- ${slug}\` (hoặc dùng \`npm run video:audio -- ${slug}\` nếu chỉ đổi nhạc/SFX).`,
  ];
  if (docBlock) lines.push(``, docBlock);
  return { prompt: lines.join("\n"), ingestedDocs, docWarnings };
}
