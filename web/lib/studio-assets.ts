import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { generateSceneImage } from "../../scripts/lib/media-gen";
import type { ImageProviderMode, ResolvedStudioConfig } from "../../scripts/lib/studio-config";
import type { AspectRatio, ThemeName } from "../../src/types/storyboard";
import { assertSafeId, listStyles, slugifyVietnamese } from "./store";
import {
  deriveCleanTopicForSlug,
  ingestReferencedDocuments,
  resolveWorkspaceDocStagingDir,
  type IngestedDocument,
  type UploadedDocRef,
} from "./doc-ingest";

// ============================================================================
// IMAGE STUDIO (OUTPUT/IMAGES ON DRIVE D)
// ============================================================================

export type StudioImageAspect = AspectRatio | "4:5" | "A4";

export interface StudioImageItem {
  id: string;
  kind?: "poster" | "ai-art";
  title: string;
  prompt: string;
  negativeNotes?: string;
  artStyle: string;
  aspect: StudioImageAspect;
  provider: string;
  filename: string;
  imageUrl: string;
  htmlFilename?: string;
  htmlUrl?: string;
  width?: number;
  height?: number;
  createdAt: string;
  fileSizeKb: number;
}

export function getImagesDir(config: ResolvedStudioConfig): string {
  const dir = path.join(config.paths.outputDir, "images");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function listStudioImages(config: ResolvedStudioConfig): StudioImageItem[] {
  const dir = getImagesDir(config);
  if (!fs.existsSync(dir)) return [];

  const items: StudioImageItem[] = [];
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(dir, file), "utf8")
      ) as StudioImageItem;
      const imgFile = path.join(dir, path.basename(parsed.filename || ""));
      if (!parsed.id || !parsed.filename || !fs.existsSync(imgFile)) continue;
      const htmlFile = parsed.htmlFilename
        ? path.join(dir, path.basename(parsed.htmlFilename))
        : "";
      const hasHtml = Boolean(htmlFile && fs.existsSync(htmlFile));
      items.push({
        ...parsed,
        kind: parsed.kind || (hasHtml ? "poster" : "ai-art"),
        imageUrl: `/media/images/${encodeURIComponent(parsed.filename)}`,
        htmlUrl: hasHtml && parsed.htmlFilename
          ? `/media/images/${encodeURIComponent(parsed.htmlFilename)}`
          : undefined,
        fileSizeKb: Math.max(1, Math.round(fs.statSync(imgFile).size / 1024)),
      });
    } catch {
      // skip malformed metadata
    }
  }
  return items.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

export async function generateStudioImages(
  config: ResolvedStudioConfig,
  input: {
    prompt: string;
    artStyle?: string;
    aspect?: StudioImageAspect;
    provider?: ImageProviderMode;
    count?: number;
    negativeNotes?: string;
  }
): Promise<StudioImageItem[]> {
  const rawPrompt = (input.prompt || "").trim();
  if (!rawPrompt) {
    throw new Error("Vui lòng nhập mô tả bức ảnh muốn tạo.");
  }

  const aspect: AspectRatio =
    input.aspect === "16:9" || input.aspect === "1:1" || input.aspect === "9:16"
      ? input.aspect
      : input.aspect === "4:5" || input.aspect === "A4"
        ? "9:16"
        : "1:1";
  const artStyle = (input.artStyle || "cinematic").trim();
  const count = Math.max(1, Math.min(4, Math.round(Number(input.count) || 1)));
  const neg = (input.negativeNotes || "").trim();
  const dir = getImagesDir(config);
  const created: StudioImageItem[] = [];

  const variationHints = [
    "",
    ", alternative composition and framing",
    ", distinct lighting angle and visual emphasis",
    ", editorial close-up detail perspective",
  ];

  for (let i = 0; i < count; i++) {
    const promptWithNotes = [
      rawPrompt,
      neg ? `avoid: ${neg}` : "",
      variationHints[i] || "",
    ]
      .filter(Boolean)
      .join(" ");

    const res = await generateSceneImage(config, {
      prompt: promptWithNotes,
      artStyle,
      aspect,
      providerOverride: input.provider,
      force: i > 0,
    });

    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
    const shortHash = crypto.randomBytes(2).toString("hex");
    const slugPart = slugifyVietnamese(rawPrompt).slice(0, 28) || "anh-ai";
    const id = `${stamp}-${slugPart}-${shortHash}`;
    const ext = res.ext || path.extname(res.filePath) || ".png";
    const filename = `${id}${ext}`;
    const destImg = path.join(dir, filename);
    fs.copyFileSync(res.filePath, destImg);

    const item: StudioImageItem = {
      id,
      kind: "ai-art",
      title: rawPrompt.slice(0, 72),
      prompt: rawPrompt,
      negativeNotes: neg || undefined,
      artStyle,
      aspect,
      provider: res.provider,
      filename,
      imageUrl: `/media/images/${encodeURIComponent(filename)}`,
      createdAt: new Date().toISOString(),
      fileSizeKb: Math.max(1, Math.round(fs.statSync(destImg).size / 1024)),
    };

    fs.writeFileSync(
      path.join(dir, `${id}.json`),
      JSON.stringify(item, null, 2),
      "utf8"
    );
    created.push(item);
  }

  return created;
}

export function deleteStudioImage(config: ResolvedStudioConfig, id: string): void {
  const safeId = assertSafeId(id, "Image ID");
  const dir = getImagesDir(config);
  const metaPath = path.join(dir, `${safeId}.json`);
  if (fs.existsSync(metaPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, "utf8")) as StudioImageItem;
      if (parsed.filename) {
        const imgPath = path.join(dir, path.basename(parsed.filename));
        if (fs.existsSync(imgPath)) fs.rmSync(imgPath, { force: true });
      }
      if (parsed.htmlFilename) {
        const htmlPath = path.join(dir, path.basename(parsed.htmlFilename));
        if (fs.existsSync(htmlPath)) fs.rmSync(htmlPath, { force: true });
      }
    } catch {
      // ignore
    }
    fs.rmSync(metaPath, { force: true });
  }
}

// ============================================================================
// SLIDE DECK STUDIO (OUTPUT/SLIDES ON DRIVE D)
// ============================================================================

export type SlideLayoutKind =
  | "cover"
  | "section"
  | "bullets"
  | "two-col"
  | "metrics"
  | "timeline"
  | "quote"
  | "closing";

export interface SlideCardItem {
  id: string;
  layout: SlideLayoutKind;
  kicker?: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  leftTitle?: string;
  leftItems?: string[];
  rightTitle?: string;
  rightItems?: string[];
  metrics?: Array<{ value: string; label: string; note?: string }>;
  steps?: Array<{ step: string; title: string; detail?: string }>;
  quote?: string;
  attribution?: string;
  speakerNotes?: string;
}

export interface SlideDeckDocument {
  slug: string;
  title: string;
  subtitle?: string;
  author?: string;
  styleId?: string;
  theme: ThemeName | string;
  deckType?: string;
  aspect: "16:9" | "4:3";
  createdAt: string;
  updatedAt: string;
  slides: SlideCardItem[];
}

export interface SlideDeckSummary {
  slug: string;
  title: string;
  subtitle: string;
  theme: string;
  styleId: string;
  deckType: string;
  aspect: "16:9" | "4:3";
  slideCount: number;
  createdAt: string;
  updatedAt: string;
  deckUrl: string;
  hasHtml: boolean;
}

interface DeckPalette {
  bg: string;
  surface: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  dark: boolean;
}

const SLIDE_PALETTES: Record<string, DeckPalette> = {
  "warm-folk": {
    bg: "#FAF5EB",
    surface: "#FFFFFF",
    border: "#E5DAC5",
    ink: "#231912",
    muted: "#6B5A4C",
    accent: "#D95D2B",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "paper-editorial": {
    bg: "#F8F4EB",
    surface: "#FFFFFF",
    border: "#E2DACB",
    ink: "#1E1A16",
    muted: "#625A50",
    accent: "#B83B28",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "lab-blueprint": {
    bg: "#F4F7FB",
    surface: "#FFFFFF",
    border: "#D8E2F0",
    ink: "#0F172A",
    muted: "#475569",
    accent: "#1D4ED8",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "tech-mint": {
    bg: "#F2FAF7",
    surface: "#FFFFFF",
    border: "#CFE7DF",
    ink: "#10231E",
    muted: "#48665E",
    accent: "#0D9488",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "forest-highland": {
    bg: "#F3F8F2",
    surface: "#FFFFFF",
    border: "#D4E4D1",
    ink: "#1A271B",
    muted: "#4C634E",
    accent: "#2F6B3B",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "ocean-breeze": {
    bg: "#F2F9FC",
    surface: "#FFFFFF",
    border: "#CFE5EF",
    ink: "#102738",
    muted: "#48657A",
    accent: "#E05A1E",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "cyber-navy": {
    bg: "#0B101D",
    surface: "#121A2C",
    border: "#22304D",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    accent: "#22D3EE",
    accentInk: "#071018",
    dark: true,
  },
  "night-mystery": {
    bg: "#101326",
    surface: "#181C36",
    border: "#2B3259",
    ink: "#F6F5F0",
    muted: "#A6ADCE",
    accent: "#F5C451",
    accentInk: "#131008",
    dark: true,
  },
  "cyber-alert": {
    bg: "#160B11",
    surface: "#22111A",
    border: "#3D1F2F",
    ink: "#FFF1F2",
    muted: "#D4A3AE",
    accent: "#FB7185",
    accentInk: "#1A080E",
    dark: true,
  },
  "royal-finale": {
    bg: "#13111C",
    surface: "#1D192B",
    border: "#322B4A",
    ink: "#F8F7FC",
    muted: "#B2AACB",
    accent: "#FBBF24",
    accentInk: "#161108",
    dark: true,
  },
  "sunburst-amber": {
    bg: "#FFF9ED",
    surface: "#FFFFFF",
    border: "#EED9B4",
    ink: "#22180F",
    muted: "#6E5A44",
    accent: "#C94420",
    accentInk: "#FFFFFF",
    dark: false,
  },
  "heat-coral": {
    bg: "#FFF6F0",
    surface: "#FFFFFF",
    border: "#F0D5C6",
    ink: "#2B1510",
    muted: "#724E45",
    accent: "#C82828",
    accentInk: "#FFFFFF",
    dark: false,
  },
};

export function getSlidesDir(config: ResolvedStudioConfig): string {
  const dir = path.join(config.paths.outputDir, "slides");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getSlideDeckDir(config: ResolvedStudioConfig, slug: string): string {
  const safeSlug = assertSafeId(slug, "Slide slug");
  return path.join(getSlidesDir(config), safeSlug);
}

function escHtml(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSingleSlideBody(slide: SlideCardItem, index: number, total: number, deck: SlideDeckDocument): string {
  const num = String(index + 1).padStart(2, "0");
  const tot = String(total).padStart(2, "0");
  const kicker = slide.kicker ? `<div class="sl-kicker">${escHtml(slide.kicker)}</div>` : "";
  const footer = `
    <div class="sl-foot">
      <span>${escHtml(deck.author || "Lộc Chôm Chỉa Studio")}</span>
      <span class="sl-num">${num} / ${tot}</span>
    </div>
  `;

  if (slide.layout === "cover") {
    return `
      <section class="slide slide-cover" data-index="${index}">
        <div class="sl-top-meta">
          <span>${escHtml(deck.deckType || "Bài thuyết trình")}</span>
          <span>${escHtml(deck.aspect || "16:9")}</span>
        </div>
        <div class="cover-core">
          ${kicker}
          <h1>${escHtml(slide.title)}</h1>
          ${slide.subtitle ? `<p class="cover-sub">${escHtml(slide.subtitle)}</p>` : ""}
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "section") {
    return `
      <section class="slide slide-section" data-index="${index}">
        <div class="sec-num">${num}</div>
        <div class="sec-core">
          ${kicker}
          <h2>${escHtml(slide.title)}</h2>
          ${slide.subtitle ? `<p class="sl-lead">${escHtml(slide.subtitle)}</p>` : ""}
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "quote") {
    return `
      <section class="slide slide-quote" data-index="${index}">
        <div class="quote-core">
          ${kicker}
          <blockquote>“${escHtml(slide.quote || slide.title)}”</blockquote>
          ${slide.attribution || slide.subtitle ? `<div class="quote-attr">— ${escHtml(slide.attribution || slide.subtitle)}</div>` : ""}
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "metrics" && Array.isArray(slide.metrics) && slide.metrics.length) {
    const cols = Math.min(4, Math.max(2, slide.metrics.length));
    return `
      <section class="slide" data-index="${index}">
        <div class="sl-head">
          ${kicker}
          <h2>${escHtml(slide.title)}</h2>
          ${slide.subtitle ? `<p class="sl-sub">${escHtml(slide.subtitle)}</p>` : ""}
        </div>
        <div class="metrics-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr));">
          ${slide.metrics
            .slice(0, 4)
            .map(
              (m) => `
              <div class="metric-cell">
                <div class="metric-val">${escHtml(m.value)}</div>
                <div class="metric-lbl">${escHtml(m.label)}</div>
                ${m.note ? `<div class="metric-note">${escHtml(m.note)}</div>` : ""}
              </div>
            `
            )
            .join("")}
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "two-col") {
    return `
      <section class="slide" data-index="${index}">
        <div class="sl-head">
          ${kicker}
          <h2>${escHtml(slide.title)}</h2>
          ${slide.subtitle ? `<p class="sl-sub">${escHtml(slide.subtitle)}</p>` : ""}
        </div>
        <div class="two-col-grid">
          <div class="col-box">
            ${slide.leftTitle ? `<h3>${escHtml(slide.leftTitle)}</h3>` : ""}
            <ul>${(slide.leftItems || slide.bullets?.slice(0, 3) || [])
              .map((b) => `<li>${escHtml(b)}</li>`)
              .join("")}</ul>
          </div>
          <div class="col-box col-accent">
            ${slide.rightTitle ? `<h3>${escHtml(slide.rightTitle)}</h3>` : ""}
            <ul>${(slide.rightItems || slide.bullets?.slice(3) || [])
              .map((b) => `<li>${escHtml(b)}</li>`)
              .join("")}</ul>
          </div>
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "timeline" && Array.isArray(slide.steps) && slide.steps.length) {
    return `
      <section class="slide" data-index="${index}">
        <div class="sl-head">
          ${kicker}
          <h2>${escHtml(slide.title)}</h2>
          ${slide.subtitle ? `<p class="sl-sub">${escHtml(slide.subtitle)}</p>` : ""}
        </div>
        <div class="steps-row">
          ${slide.steps
            .slice(0, 5)
            .map(
              (st, idx) => `
              <div class="step-card">
                <div class="step-idx">${escHtml(st.step || String(idx + 1).padStart(2, "0"))}</div>
                <div class="step-t">${escHtml(st.title)}</div>
                ${st.detail ? `<p class="step-d">${escHtml(st.detail)}</p>` : ""}
              </div>
            `
            )
            .join("")}
        </div>
        ${footer}
      </section>
    `;
  }

  if (slide.layout === "closing") {
    return `
      <section class="slide slide-cover" data-index="${index}">
        <div class="sl-top-meta"><span>Tổng kết</span><span>${num} / ${tot}</span></div>
        <div class="cover-core">
          ${kicker}
          <h1>${escHtml(slide.title)}</h1>
          ${slide.subtitle ? `<p class="cover-sub">${escHtml(slide.subtitle)}</p>` : ""}
          ${
            Array.isArray(slide.bullets) && slide.bullets.length
              ? `<div class="closing-points">${slide.bullets
                  .slice(0, 3)
                  .map((b) => `<div class="closing-item">${escHtml(b)}</div>`)
                  .join("")}</div>`
              : ""
          }
        </div>
        ${footer}
      </section>
    `;
  }

  // Default: clean structured bullets slide
  return `
    <section class="slide" data-index="${index}">
      <div class="sl-head">
        ${kicker}
        <h2>${escHtml(slide.title)}</h2>
        ${slide.subtitle ? `<p class="sl-sub">${escHtml(slide.subtitle)}</p>` : ""}
      </div>
      <ul class="bullet-list">
        ${(slide.bullets || [])
          .slice(0, 6)
          .map((b, i) => `<li><span class="b-idx">${String(i + 1).padStart(2, "0")}</span><span>${escHtml(b)}</span></li>`)
          .join("")}
      </ul>
      ${footer}
    </section>
  `;
}

export function renderSlideDeckHtml(deck: SlideDeckDocument): string {
  const pal = SLIDE_PALETTES[deck.theme] || SLIDE_PALETTES["paper-editorial"];
  const slides = Array.isArray(deck.slides) && deck.slides.length ? deck.slides : [];
  const total = slides.length;
  const ratio = deck.aspect === "4:3" ? "4 / 3" : "16 / 9";

  const slidesHtml = slides
    .map((s, idx) => renderSingleSlideBody(s, idx, total, deck))
    .join("\n");

  const notesJson = JSON.stringify(slides.map((s) => s.speakerNotes || ""));

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(deck.title)} · Lộc Chôm Chỉa Slide Studio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${pal.bg};
      --surface: ${pal.surface};
      --border: ${pal.border};
      --ink: ${pal.ink};
      --muted: ${pal.muted};
      --accent: ${pal.accent};
      --accent-ink: ${pal.accentInk};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: ${pal.dark ? "#07080B" : "#E7E4DC"};
      color: var(--ink);
      font-family: "Be Vietnam Pro", system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .deck-viewport {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      padding: 12px;
    }
    .slide-stage {
      width: 100%; max-width: 1280px;
      aspect-ratio: ${ratio};
      max-height: 100%;
      position: relative;
      background: var(--bg);
      border: 1px solid var(--border);
      overflow: hidden;
    }
    .slide {
      position: absolute; inset: 0;
      padding: 5.5% 6.5% 4.5%;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      gap: 4%;
      background: var(--bg);
    }
    .slide.active { display: flex; }
    .sl-top-meta {
      display: flex; justify-content: space-between;
      font-family: "JetBrains Mono", monospace;
      font-size: clamp(11px, 1.15vw, 14px);
      color: var(--muted);
      border-bottom: 1px solid var(--border);
      padding-bottom: 1.4%;
    }
    .sl-kicker {
      font-family: "JetBrains Mono", monospace;
      font-size: clamp(11px, 1.1vw, 14px);
      font-weight: 600;
      color: var(--accent);
      margin-bottom: 10px;
      letter-spacing: 0.02em;
    }
    .slide-cover h1 {
      font-size: clamp(28px, 4.2vw, 56px);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.028em;
      max-width: 18ch;
    }
    .cover-core { margin: auto 0; display: flex; flex-direction: column; gap: 14px; }
    .cover-sub {
      font-size: clamp(14px, 1.75vw, 22px);
      color: var(--muted);
      line-height: 1.45;
      max-width: 48ch;
    }
    .slide-section { justify-content: space-between; }
    .sec-num {
      font-family: "JetBrains Mono", monospace;
      font-size: clamp(40px, 6.5vw, 88px);
      font-weight: 700;
      color: var(--accent);
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .sec-core h2 {
      font-size: clamp(26px, 3.6vw, 48px);
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.025em;
    }
    .sl-lead { font-size: clamp(14px, 1.6vw, 20px); color: var(--muted); margin-top: 10px; max-width: 52ch; line-height: 1.5; }
    .sl-head h2 {
      font-size: clamp(22px, 2.8vw, 38px);
      font-weight: 800;
      line-height: 1.16;
      letter-spacing: -0.024em;
    }
    .sl-sub { font-size: clamp(13px, 1.4vw, 18px); color: var(--muted); margin-top: 8px; line-height: 1.45; }
    .bullet-list {
      list-style: none;
      display: flex; flex-direction: column; gap: clamp(10px, 1.5vw, 18px);
      margin: auto 0;
    }
    .bullet-list li {
      display: flex; align-items: baseline; gap: 16px;
      padding: 12px 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      font-size: clamp(14px, 1.55vw, 21px);
      line-height: 1.42;
    }
    .b-idx {
      font-family: "JetBrains Mono", monospace;
      font-size: clamp(12px, 1.2vw, 15px);
      font-weight: 600;
      color: var(--accent);
      flex-shrink: 0;
    }
    .two-col-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: auto 0;
    }
    .col-box {
      background: var(--surface); border: 1px solid var(--border);
      padding: 22px 24px; display: flex; flex-direction: column; gap: 12px;
    }
    .col-box.col-accent { border-color: var(--accent); }
    .col-box h3 { font-size: clamp(15px, 1.6vw, 21px); font-weight: 700; }
    .col-box ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
    .col-box li {
      font-size: clamp(13px, 1.35vw, 18px); color: var(--muted);
      line-height: 1.45; padding-left: 14px; position: relative;
    }
    .col-box li::before {
      content: ""; position: absolute; left: 0; top: 0.58em;
      width: 6px; height: 2px; background: var(--accent);
    }
    .metrics-grid {
      display: grid; gap: 16px; margin: auto 0;
    }
    .metric-cell {
      background: var(--surface); border: 1px solid var(--border);
      padding: 22px 20px; display: flex; flex-direction: column; gap: 8px;
    }
    .metric-val {
      font-size: clamp(26px, 3.6vw, 48px); font-weight: 800;
      color: var(--accent); letter-spacing: -0.03em; line-height: 1.08;
      font-variant-numeric: tabular-nums;
    }
    .metric-lbl { font-size: clamp(13px, 1.3vw, 17px); font-weight: 700; }
    .metric-note { font-size: clamp(11.5px, 1.1vw, 14px); color: var(--muted); line-height: 1.4; }
    .steps-row {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 14px; margin: auto 0;
    }
    .step-card {
      background: var(--surface); border: 1px solid var(--border);
      padding: 18px 16px; display: flex; flex-direction: column; gap: 8px;
    }
    .step-idx {
      font-family: "JetBrains Mono", monospace; font-size: 12px; font-weight: 700;
      color: var(--accent);
    }
    .step-t { font-size: clamp(14px, 1.4vw, 18px); font-weight: 700; line-height: 1.3; }
    .step-d { font-size: clamp(12px, 1.15vw, 15px); color: var(--muted); line-height: 1.45; }
    .quote-core { margin: auto 0; max-width: 86%; display: flex; flex-direction: column; gap: 18px; }
    .quote-core blockquote {
      font-size: clamp(22px, 3.1vw, 42px); font-weight: 700; line-height: 1.25;
      letter-spacing: -0.02em; border-left: 4px solid var(--accent); padding-left: 24px;
    }
    .quote-attr { font-size: clamp(13px, 1.4vw, 18px); color: var(--muted); padding-left: 28px; }
    .closing-points { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
    .closing-item {
      padding: 8px 14px; background: var(--surface); border: 1px solid var(--border);
      font-size: clamp(12px, 1.2vw, 15px); font-weight: 600;
    }
    .sl-foot {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1px solid var(--border); padding-top: 1.4%;
      font-size: clamp(11px, 1.05vw, 13px); color: var(--muted);
    }
    .sl-num { font-family: "JetBrains Mono", monospace; font-variant-numeric: tabular-nums; }
    .deck-hud {
      position: fixed; bottom: 14px; right: 16px;
      display: flex; gap: 6px; opacity: 0.25; transition: opacity 160ms ease;
    }
    .deck-hud:hover { opacity: 1; }
    .hud-btn {
      background: var(--surface); color: var(--ink); border: 1px solid var(--border);
      padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    body.embed .deck-hud { display: none; }
    @media print {
      html, body { height: auto; overflow: visible; background: #fff; }
      .deck-viewport { display: block; padding: 0; }
      .slide-stage { max-width: none; aspect-ratio: auto; border: none; overflow: visible; }
      .slide { position: static; display: flex !important; width: 100vw; height: 100vh; page-break-after: always; }
      .deck-hud { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="deck-viewport">
    <div class="slide-stage" id="stage">
      ${slidesHtml}
    </div>
  </div>
  <div class="deck-hud">
    <button class="hud-btn" id="btn-prev" type="button">← Trước</button>
    <button class="hud-btn" id="btn-next" type="button">Tiếp →</button>
    <button class="hud-btn" id="btn-print" type="button">In / PDF</button>
  </div>
  <script>
    const slides = Array.from(document.querySelectorAll('.slide'));
    const notes = ${notesJson};
    const params = new URLSearchParams(location.search);
    if (params.get('embed') === '1') document.body.classList.add('embed');
    let cur = Math.max(0, Math.min(slides.length - 1, Number(params.get('slide') || 0)));
    function show(idx) {
      if (!slides.length) return;
      cur = Math.max(0, Math.min(slides.length - 1, idx));
      slides.forEach((el, i) => el.classList.toggle('active', i === cur));
      try {
        window.parent?.postMessage({ type: 'lcc-slide-change', index: cur, total: slides.length, note: notes[cur] || '' }, '*');
      } catch {}
    }
    show(cur);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); show(cur + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(cur - 1); }
      if (e.key === 'Home') show(0);
      if (e.key === 'End') show(slides.length - 1);
      if (e.key.toLowerCase() === 'f') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    });
    window.addEventListener('message', (e) => {
      if (e.data?.type === 'lcc-slide-goto' && typeof e.data.index === 'number') show(e.data.index);
    });
    document.getElementById('btn-prev')?.addEventListener('click', () => show(cur - 1));
    document.getElementById('btn-next')?.addEventListener('click', () => show(cur + 1));
    document.getElementById('btn-print')?.addEventListener('click', () => window.print());
  </script>
</body>
</html>`;
}

export function compileSlideDeckFiles(
  config: ResolvedStudioConfig,
  slug: string
): { deck: SlideDeckDocument; htmlPath: string } {
  const dir = getSlideDeckDir(config, slug);
  const jsonPath = path.join(dir, "deck.json");
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Không tìm thấy file deck.json cho bộ slide "${slug}".`);
  }
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as Partial<SlideDeckDocument>;
  const now = new Date().toISOString();
  const deck: SlideDeckDocument = {
    slug,
    title: String(raw.title || slug),
    subtitle: raw.subtitle ? String(raw.subtitle) : undefined,
    author: raw.author ? String(raw.author) : config.branding.channelName,
    styleId: raw.styleId || "paper-editorial",
    theme: raw.theme || "paper-editorial",
    deckType: raw.deckType || "Bài thuyết trình",
    aspect: raw.aspect === "4:3" ? "4:3" : "16:9",
    createdAt: raw.createdAt || now,
    updatedAt: now,
    slides: Array.isArray(raw.slides) ? raw.slides : [],
  };
  fs.writeFileSync(jsonPath, JSON.stringify(deck, null, 2), "utf8");
  const htmlPath = path.join(dir, "index.html");
  fs.writeFileSync(htmlPath, renderSlideDeckHtml(deck), "utf8");
  return { deck, htmlPath };
}

export function listSlideDecks(config: ResolvedStudioConfig): SlideDeckSummary[] {
  const root = getSlidesDir(config);
  if (!fs.existsSync(root)) return [];

  const out: SlideDeckSummary[] = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const jsonPath = path.join(root, slug, "deck.json");
    const htmlPath = path.join(root, slug, "index.html");
    if (!fs.existsSync(jsonPath)) continue;
    try {
      const d = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as SlideDeckDocument;
      if (!fs.existsSync(htmlPath) && Array.isArray(d.slides) && d.slides.length) {
        fs.writeFileSync(htmlPath, renderSlideDeckHtml(d), "utf8");
      }
      out.push({
        slug,
        title: d.title || slug,
        subtitle: d.subtitle || "",
        theme: d.theme || "paper-editorial",
        styleId: d.styleId || "paper-editorial",
        deckType: d.deckType || "Bài thuyết trình",
        aspect: d.aspect === "4:3" ? "4:3" : "16:9",
        slideCount: Array.isArray(d.slides) ? d.slides.length : 0,
        createdAt: d.createdAt || "",
        updatedAt: d.updatedAt || d.createdAt || "",
        deckUrl: `/media/slides/${encodeURIComponent(slug)}/index.html`,
        hasHtml: fs.existsSync(htmlPath),
      });
    } catch {
      // skip malformed deck
    }
  }
  return out.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

export function getSlideDeckDetail(
  config: ResolvedStudioConfig,
  slug: string
): { summary: SlideDeckSummary; deck: SlideDeckDocument; rawJson: string } {
  const safeSlug = assertSafeId(slug, "Slide slug");
  const dir = getSlideDeckDir(config, safeSlug);
  const jsonPath = path.join(dir, "deck.json");
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Không tìm thấy bộ slide "${safeSlug}".`);
  }
  const rawJson = fs.readFileSync(jsonPath, "utf8");
  const deck = JSON.parse(rawJson) as SlideDeckDocument;
  const htmlPath = path.join(dir, "index.html");
  if (!fs.existsSync(htmlPath)) {
    fs.writeFileSync(htmlPath, renderSlideDeckHtml(deck), "utf8");
  }
  return {
    summary: {
      slug: safeSlug,
      title: deck.title || safeSlug,
      subtitle: deck.subtitle || "",
      theme: deck.theme || "paper-editorial",
      styleId: deck.styleId || "paper-editorial",
      deckType: deck.deckType || "Bài thuyết trình",
      aspect: deck.aspect === "4:3" ? "4:3" : "16:9",
      slideCount: Array.isArray(deck.slides) ? deck.slides.length : 0,
      createdAt: deck.createdAt || "",
      updatedAt: deck.updatedAt || deck.createdAt || "",
      deckUrl: `/media/slides/${encodeURIComponent(safeSlug)}/index.html`,
      hasHtml: fs.existsSync(htmlPath),
    },
    deck,
    rawJson,
  };
}

export function saveSlideDeckJson(
  config: ResolvedStudioConfig,
  slug: string,
  rawJson: string
): { summary: SlideDeckSummary; deck: SlideDeckDocument } {
  const safeSlug = assertSafeId(slug, "Slide slug");
  let parsed: SlideDeckDocument;
  try {
    parsed = JSON.parse(rawJson) as SlideDeckDocument;
  } catch (err) {
    throw new Error(`JSON bộ slide không hợp lệ: ${(err as Error).message}`);
  }
  const dir = getSlideDeckDir(config, safeSlug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "deck.json"), JSON.stringify(parsed, null, 2), "utf8");
  compileSlideDeckFiles(config, safeSlug);
  const detail = getSlideDeckDetail(config, safeSlug);
  return { summary: detail.summary, deck: detail.deck };
}

export function deleteSlideDeck(config: ResolvedStudioConfig, slug: string): void {
  const dir = getSlideDeckDir(config, slug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function buildCreateSlidePrompt(
  config: ResolvedStudioConfig,
  input: {
    topic: string;
    slug?: string;
    slideCount?: number;
    deckType?: string;
    styleId?: string;
    aspect?: "16:9" | "4:3";
    notes?: string;
    audience?: string;
    attachedDocs?: UploadedDocRef[];
    strictDocuments?: boolean;
  }
): {
  slug: string;
  deckJsonPath: string;
  prompt: string;
  ingestedDocs: IngestedDocument[];
  docWarnings: string[];
} {
  const slug = assertSafeId(
    input.slug?.trim() ||
      slugifyVietnamese(deriveCleanTopicForSlug(input.topic, input.attachedDocs)).slice(0, 42) ||
      `slide-${Date.now().toString(36)}`,
    "Slide slug"
  );
  const dir = getSlideDeckDir(config, slug);
  fs.mkdirSync(dir, { recursive: true });
  const deckJsonPath = path.join(dir, "deck.json");
  const docStagingDir = resolveWorkspaceDocStagingDir(
    config,
    path.join(dir, "sources"),
    `slide-${slug}`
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
  const ingestedDocs = [...topicIngest.documents];
  const seen = new Set(ingestedDocs.map((d) => d.originalPath.toLowerCase()));
  for (const d of notesIngest?.documents || []) {
    if (!seen.has(d.originalPath.toLowerCase())) {
      seen.add(d.originalPath.toLowerCase());
      ingestedDocs.push(d);
    }
  }
  const docWarnings = [...topicIngest.warnings, ...(notesIngest?.warnings || [])];
  const styles = listStyles(config);
  const style = styles.find((s) => s.id === input.styleId) || styles[0];
  const theme = style?.defaultTheme || "paper-editorial";
  const count = Math.max(4, Math.min(20, Math.round(Number(input.slideCount) || 8)));
  const aspect = input.aspect === "4:3" ? "4:3" : "16:9";
  const deckType = input.deckType || "Bài giảng & Thuyết trình trực quan";

  const prompt = [
    `Hãy biên soạn một bộ **Slide Thuyết Trình Tiếng Việt** chất lượng cao và ghi trực tiếp file JSON vào đường dẫn tuyệt đối: \`${deckJsonPath}\`.`,
    ``,
    `## Yêu cầu nội dung`,
    `- **Chủ đề:** ${topicIngest.sanitizedText || (ingestedDocs.length ? `Trình bày nội dung từ tài liệu đính kèm (${ingestedDocs.map((d) => d.fileName).join(", ")})` : "Bài thuyết trình mới")}`,
    `- **Loại deck:** ${deckType}`,
    `- **Số trang mục tiêu:** đúng ${count} slide (mở đầu bằng \`cover\`, kết thúc bằng \`closing\`, ở giữa phối hợp linh hoạt \`bullets\`, \`two-col\`, \`metrics\`, \`timeline\`, \`section\`, \`quote\`).`,
    `- **Đối tượng người nghe:** ${input.audience?.trim() || "Người xem chuyên môn & học viên tiếng Việt"}`,
    notesIngest?.sanitizedText ? `- **Ghi chú thêm:** ${notesIngest.sanitizedText}` : "",
    ``,
    `## Cấu trúc JSON bắt buộc cho \`${deckJsonPath}\``,
    `\`\`\``,
    `{`,
    `  "slug": "${slug}",`,
    `  "title": "Tiêu đề bộ slide ngắn gọn <= 60 ký tự",`,
    `  "subtitle": "Câu dẫn súc tích 1 dòng",`,
    `  "author": "${config.branding.channelName}",`,
    `  "styleId": "${style?.id || "paper-editorial"}",`,
    `  "theme": "${theme}",`,
    `  "deckType": "${deckType}",`,
    `  "aspect": "${aspect}",`,
    `  "slides": [`,
    `    { "id": "s01", "layout": "cover", "kicker": "CHỦ ĐỀ", "title": "...", "subtitle": "...", "speakerNotes": "..." },`,
    `    { "id": "s02", "layout": "bullets", "kicker": "BỐI CẢNH", "title": "...", "bullets": ["Ý ngắn gọn 1", "Ý ngắn gọn 2", "Ý ngắn gọn 3"], "speakerNotes": "..." },`,
    `    { "id": "s03", "layout": "metrics", "title": "...", "metrics": [{ "value": "3.5x", "label": "...", "note": "..." }], "speakerNotes": "..." },`,
    `    { "id": "s04", "layout": "two-col", "title": "...", "leftTitle": "Trước", "leftItems": ["..."], "rightTitle": "Sau", "rightItems": ["..."], "speakerNotes": "..." },`,
    `    { "id": "s05", "layout": "timeline", "title": "...", "steps": [{ "step": "01", "title": "...", "detail": "..." }], "speakerNotes": "..." },`,
    `    { "id": "s06", "layout": "quote", "quote": "...", "attribution": "...", "speakerNotes": "..." },`,
    `    { "id": "s07", "layout": "closing", "title": "...", "subtitle": "...", "bullets": ["Hành động 1", "Hành động 2"], "speakerNotes": "..." }`,
    `  ]`,
    `}`,
    `\`\`\``,
    ``,
    `## Quy tắc chất lượng`,
    `- Tiếng Việt rõ dấu, súc tích, không viết đoạn văn dài trên slide (mỗi ý <= 18 từ, tối đa 4–5 ý mỗi slide).`,
    `- Mỗi slide đều có \`speakerNotes\` tự nhiên để người thuyết trình đọc theo.`,
    `- Dùng \`đ\` hoặc \`VNĐ\`, không dùng ký tự \`₫\`.`,
    `- **QUAN TRỌNG:** KHÔNG chạy lệnh terminal/shell nào. Chỉ dùng công cụ \`write_file\` để ghi đúng file JSON hợp lệ vào \`${deckJsonPath}\` (hệ thống sẽ tự biên dịch sang HTML trình chiếu ngay sau khi bạn ghi xong).`,
    topicIngest.promptContextBlock ? `\n${topicIngest.promptContextBlock}` : "",
    notesIngest?.promptContextBlock && notesIngest.documents.some((d) => !topicIngest.documents.some((td) => td.originalPath.toLowerCase() === d.originalPath.toLowerCase()))
      ? `\n${notesIngest.promptContextBlock}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { slug, deckJsonPath, prompt, ingestedDocs, docWarnings };
}

export function buildReviseSlidePrompt(
  config: ResolvedStudioConfig,
  slug: string,
  instruction: string,
  strictDocuments = false
): {
  deckJsonPath: string;
  prompt: string;
  ingestedDocs: IngestedDocument[];
  docWarnings: string[];
} {
  const safeSlug = assertSafeId(slug, "Slide slug");
  const dir = getSlideDeckDir(config, safeSlug);
  const deckJsonPath = path.join(dir, "deck.json");
  const docStagingDir = resolveWorkspaceDocStagingDir(
    config,
    path.join(dir, "sources"),
    `slide-${safeSlug}`
  );
  const ingest = ingestReferencedDocuments(config, instruction.trim(), {
    stagingDir: docStagingDir,
    strict: strictDocuments,
  });
  const lines = [
    `Hãy đọc file bộ slide hiện có tại \`${deckJsonPath}\` và chỉnh sửa trực tiếp theo yêu cầu sau:`,
    ``,
    `> ${ingest.sanitizedText}`,
    ``,
    `- Giữ đúng định dạng JSON hợp lệ của \`deck.json\` (các layout hỗ trợ: \`cover\`, \`section\`, \`bullets\`, \`two-col\`, \`metrics\`, \`timeline\`, \`quote\`, \`closing\`).`,
    `- KHÔNG chạy lệnh terminal/shell nào — chỉ đọc và ghi lại \`${deckJsonPath}\`, sau đó tóm tắt ngắn gọn các slide đã sửa.`,
  ];
  if (ingest.promptContextBlock) lines.push(``, ingest.promptContextBlock);
  return {
    deckJsonPath,
    prompt: lines.join("\n"),
    ingestedDocs: ingest.documents,
    docWarnings: ingest.warnings,
  };
}
