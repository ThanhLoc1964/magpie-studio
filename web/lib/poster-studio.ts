import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import QRCode from "qrcode";
import type { ResolvedStudioConfig } from "../../scripts/lib/studio-config";
import { assertSafeId, slugifyVietnamese } from "./store";
import { getImagesDir, type StudioImageItem } from "./studio-assets";

export type PosterAspect = "4:5" | "1:1" | "16:9" | "9:16" | "A4";
export type ImageCreationMode = "auto" | "poster" | "ai-art";

export interface PosterDimensions {
  width: number;
  height: number;
  label: string;
}

export const POSTER_DIMS: Record<PosterAspect, PosterDimensions> = {
  "4:5": { width: 1080, height: 1350, label: "4:5 Poster dọc (Facebook / Zalo)" },
  "1:1": { width: 1080, height: 1080, label: "1:1 Vuông (Bài đăng MXH)" },
  "16:9": { width: 1600, height: 900, label: "16:9 Banner ngang" },
  "9:16": { width: 1080, height: 1920, label: "9:16 Story / Reel" },
  A4: { width: 1240, height: 1754, label: "A4 Thông báo / In ấn" },
};

export interface PosterStylePreset {
  id: string;
  name: string;
  direction: string;
}

export const POSTER_STYLE_PRESETS: Record<string, PosterStylePreset> = {
  institutional: {
    id: "institutional",
    name: "Học thuật & Cơ quan",
    direction:
      "Authoritative institutional & academic editorial poster. Palette: deep aviation/university navy (#0A2240), crisp alabaster/white paper (#F8FAFC / #FFFFFF), refined warm gold (#C9922B) accent bars & borders, slate body ink (#1E293B). Logo sits cleanly on a crisp white header surface so dark logo lettering has maximum contrast. Structured grid cards, zero neon, zero clutter.",
  },
  "modern-event": {
    id: "modern-event",
    name: "Sự kiện Hiện đại",
    direction:
      "Bold Swiss-inspired modern event poster. Asymmetric high-contrast layout with strong typographic hierarchy, deep ink or vibrant cobalt primary block paired with clean cream/white information panels, sharp hairline borders, bold numeric callouts for date/time/fee.",
  },
  "editorial-magazine": {
    id: "editorial-magazine",
    name: "Tạp chí Editorial",
    direction:
      "Refined print editorial poster on warm ivory paper (#F6F2EA), charcoal ink (#18181B), Playfair Display + Be Vietnam Pro serif/sans pairing, 1px hairline rules, single vermilion or emerald editorial accent, generous calm breathing room.",
  },
  "minimal-luxury": {
    id: "minimal-luxury",
    name: "Tối giản Sang trọng",
    direction:
      "Quiet luxury minimalist graphic poster. Abundant open negative space, crisp monochrome palette (#FAF9F6 ground, #141413 ink) with a single restrained brass/cobalt accent, refined letter-spacing and precise alignment.",
  },
  "tech-dark": {
    id: "tech-dark",
    name: "Công nghệ Dark",
    direction:
      "Sleek dark technical poster on matte obsidian charcoal (#0E1117), subtle 1px structural borders (#242B38), crisp off-white typography (#F4F6FA), focused cyan (#38BDF8) or warm amber (#F59E0B) highlights. Always place dark-text logos inside a clean white pill/plate.",
  },
  "promo-bold": {
    id: "promo-bold",
    name: "Quảng cáo Nổi bật",
    direction:
      "High-conversion social campaign poster with an unmissable headline band, clear highlight badge for key numbers/dates/fees, punchy scannable checklist, and a clean bottom CTA + QR strip.",
  },
};

export interface PreparedPosterAsset {
  token: string;
  kind: "logo" | "image" | "qr";
  sourceUrl: string;
  label: string;
  dataUri: string;
  width?: number;
  height?: number;
  cachedPath?: string;
}

export interface PreparedPosterContext {
  assets: PreparedPosterAsset[];
  logos: PreparedPosterAsset[];
  qrs: PreparedPosterAsset[];
  warnings: string[];
}

const USER_AGENT = "Viet2DVideoStudio/2.0 (https://localhost; local poster studio)";

export function normalizePosterAspect(raw?: string): PosterAspect {
  if (raw === "4:5" || raw === "1:1" || raw === "16:9" || raw === "9:16" || raw === "A4") {
    return raw;
  }
  return "4:5";
}

/**
 * Smart classifier deciding whether a request belongs to the Antigravity Poster/Graphic
 * Design engine (accurate Vietnamese typography, real logos, scannable QR codes)
 * vs. pure diffusion AI art (FLUX / Pollinations).
 */
export function shouldUsePosterEngine(
  prompt: string,
  creationMode: ImageCreationMode = "auto",
  hasAttachedAssets = false
): boolean {
  if (creationMode === "poster") return true;
  if (creationMode === "ai-art") return false;
  if (hasAttachedAssets) return true;

  const text = (prompt || "").trim();
  if (!text) return false;

  const posterKeywords =
    /\b(poster|banner|infographic|flyer|brochure|thiệp|tờ rơi|ảnh bìa|thông báo|kính gửi|khai giảng|học phí|đăng ký|đăng kí|logo|bài post|bài đăng|sự kiện|hội thảo|tuyển sinh|lịch học|trân trọng|qr\s*code|mã\s*qr|slide\s*ảnh|cover\s*facebook|thumbnail\s*có\s*chữ)\b/i;
  if (posterKeywords.test(text)) return true;

  if (/https?:\/\/\S+/i.test(text)) return true;

  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const hasViDiacritics = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i.test(
    text
  );
  if (hasViDiacritics && (text.length >= 220 || lines.length >= 4)) return true;

  return false;
}

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s"'<>()]+/gi) || [];
  const cleaned: string[] = [];
  const seen = new Set<string>();
  for (const raw of matches) {
    const url = raw.replace(/[.,;:!?\]\)]+$/, "");
    if (url && !seen.has(url)) {
      seen.add(url);
      cleaned.push(url);
    }
  }
  return cleaned;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 20000
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "*/*" },
      redirect: "follow",
      signal: ctrl.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function detectMimeFromBufferOrUrl(contentType: string, url: string): { mime: string; ext: string } {
  const ct = (contentType || "").toLowerCase();
  if (ct.includes("svg") || /\.svg(\?|$)/i.test(url)) return { mime: "image/svg+xml", ext: ".svg" };
  if (ct.includes("png") || /\.png(\?|$)/i.test(url)) return { mime: "image/png", ext: ".png" };
  if (ct.includes("webp") || /\.webp(\?|$)/i.test(url)) return { mime: "image/webp", ext: ".webp" };
  if (ct.includes("jpeg") || ct.includes("jpg") || /\.jpe?g(\?|$)/i.test(url)) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }
  if (ct.includes("gif") || /\.gif(\?|$)/i.test(url)) return { mime: "image/gif", ext: ".gif" };
  return { mime: "image/png", ext: ".png" };
}

/**
 * Resolves a Wikipedia/Wikimedia file description page URL such as:
 *   https://vi.wikipedia.org/wiki/T%E1%BA%ADp_tin:Example_Logo.png
 *   https://commons.wikimedia.org/wiki/File:Example.svg
 * into its direct upload.wikimedia.org image URL + original dimensions.
 */
async function resolveWikimediaFileUrl(
  pageUrl: string
): Promise<{ directUrl: string; width?: number; height?: number; title: string } | null> {
  let parsed: URL;
  try {
    parsed = new URL(pageUrl);
  } catch {
    return null;
  }
  if (!/(wikipedia|wikimedia)\.org$/i.test(parsed.hostname)) return null;

  const decodedPath = decodeURIComponent(parsed.pathname);
  const fileMatch = decodedPath.match(/\/wiki\/(?:File|Image|Tập_tin):(.+)$/i);
  if (!fileMatch) return null;

  const fileName = fileMatch[1].trim();
  const apiHosts = [parsed.hostname];
  if (parsed.hostname !== "commons.wikimedia.org") {
    apiHosts.push("commons.wikimedia.org");
  }

  for (const host of apiHosts) {
    try {
      const apiUrl = `https://${host}/w/api.php?action=query&titles=${encodeURIComponent(
        `File:${fileName}`
      )}&prop=imageinfo&iiprop=url|size|mime&format=json`;
      const res = await fetchWithTimeout(apiUrl, 15000);
      if (!res.ok) continue;
      const json = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              title?: string;
              imageinfo?: Array<{ url?: string; width?: number; height?: number }>;
            }
          >;
        };
      };
      const pages = Object.values(json.query?.pages || {});
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        if (info?.url) {
          return {
            directUrl: info.url,
            width: info.width,
            height: info.height,
            title: fileName,
          };
        }
      }
    } catch {
      // try next host
    }
  }
  return null;
}

function isLikelyImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const decodedPath = decodeURIComponent(u.pathname);
    if (/(wikipedia|wikimedia)\.org$/i.test(u.hostname) && /\/wiki\/(?:File|Image|Tập_tin):/i.test(decodedPath)) {
      return true;
    }
    if (/\.(png|jpe?g|webp|svg|gif)(\?.*)?$/i.test(decodedPath)) {
      return true;
    }
    if (/upload\.wikimedia\.org/i.test(u.hostname)) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function downloadAssetToDataUri(
  config: ResolvedStudioConfig,
  sourceUrl: string
): Promise<{ dataUri: string; width?: number; height?: number; cachedPath: string; label: string } | null> {
  const cacheDir = path.join(config.paths.cacheDir, "poster-assets");
  fs.mkdirSync(cacheDir, { recursive: true });

  let fetchUrl = sourceUrl;
  let width: number | undefined;
  let height: number | undefined;
  let label = path.basename(decodeURIComponent(new URL(sourceUrl).pathname)) || "logo";

  const wiki = await resolveWikimediaFileUrl(sourceUrl);
  if (wiki) {
    fetchUrl = wiki.directUrl;
    width = wiki.width;
    height = wiki.height;
    label = wiki.title;
  }

  const res = await fetchWithTimeout(fetchUrl, 22000);
  if (!res.ok) return null;

  const ct = res.headers.get("content-type") || "";
  if (!ct.toLowerCase().startsWith("image/") && !/\.(png|jpe?g|webp|svg|gif)(\?|$)/i.test(fetchUrl)) {
    return null;
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 100) return null;

  const { mime, ext } = detectMimeFromBufferOrUrl(ct, fetchUrl);
  const hash = crypto.createHash("sha256").update(fetchUrl).digest("hex").slice(0, 16);
  const cachedPath = path.join(cacheDir, `${hash}${ext}`);
  fs.writeFileSync(cachedPath, buf);

  return {
    dataUri: `data:${mime};base64,${buf.toString("base64")}`,
    width,
    height,
    cachedPath,
    label,
  };
}

export async function generateQrDataUri(url: string): Promise<string> {
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
    color: {
      dark: "#0B1F3A",
      light: "#FFFFFF",
    },
  });
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

export interface UploadedPosterAssetRef {
  filename: string;
  filePath: string;
}

/**
 * Extracts all logo/image URLs + registration/action URLs from the prompt (plus any
 * user-uploaded logo/photo files), downloads real assets to Drive D cache, and generates
 * scannable SVG QR codes for action links (Zalo, Forms, websites).
 */
export async function preparePosterAssets(
  config: ResolvedStudioConfig,
  prompt: string,
  uploadedAssets: UploadedPosterAssetRef[] = []
): Promise<PreparedPosterContext> {
  const logos: PreparedPosterAsset[] = [];
  const qrs: PreparedPosterAsset[] = [];
  const warnings: string[] = [];

  // 1. User-uploaded logos / photos first (highest priority)
  for (const up of uploadedAssets) {
    if (!fs.existsSync(up.filePath)) continue;
    try {
      const buf = fs.readFileSync(up.filePath);
      const { mime } = detectMimeFromBufferOrUrl("", up.filename);
      const idx = logos.length;
      logos.push({
        token: `{{ASSET_LOGO_${idx}}}`,
        kind: "logo",
        sourceUrl: up.filename,
        label: up.filename,
        dataUri: `data:${mime};base64,${buf.toString("base64")}`,
        cachedPath: up.filePath,
      });
    } catch (err) {
      warnings.push(`Không đọc được tệp đính kèm ${up.filename}: ${(err as Error).message}`);
    }
  }

  // 2. URLs in prompt: separate image/logo URLs from registration/QR links
  const urls = extractUrlsFromText(prompt);
  for (const url of urls) {
    if (isLikelyImageUrl(url)) {
      try {
        const downloaded = await downloadAssetToDataUri(config, url);
        if (downloaded) {
          const idx = logos.length;
          logos.push({
            token: `{{ASSET_LOGO_${idx}}}`,
            kind: "logo",
            sourceUrl: url,
            label: downloaded.label,
            dataUri: downloaded.dataUri,
            width: downloaded.width,
            height: downloaded.height,
            cachedPath: downloaded.cachedPath,
          });
        } else {
          warnings.push(`Không tải được ảnh từ ${url}`);
        }
      } catch (err) {
        warnings.push(`Lỗi tải logo từ ${url}: ${(err as Error).message}`);
      }
    } else {
      try {
        const idx = qrs.length;
        const qrUri = await generateQrDataUri(url);
        let shortLabel = url.replace(/^https?:\/\//i, "");
        if (shortLabel.length > 42) shortLabel = `${shortLabel.slice(0, 39)}…`;
        qrs.push({
          token: `{{ASSET_QR_${idx}}}`,
          kind: "qr",
          sourceUrl: url,
          label: shortLabel,
          dataUri: qrUri,
        });
      } catch (err) {
        warnings.push(`Không tạo được mã QR cho ${url}: ${(err as Error).message}`);
      }
    }
  }

  return {
    assets: [...logos, ...qrs],
    logos,
    qrs,
    warnings,
  };
}

export function saveUploadedPosterAsset(
  config: ResolvedStudioConfig,
  rawFilename: string,
  buffer: Buffer
): { assetId: string; filename: string; filePath: string; previewUrl: string } {
  const dir = path.join(config.paths.cacheDir, "poster-uploads");
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(rawFilename).toLowerCase();
  const safeExt = [".png", ".jpg", ".jpeg", ".webp", ".svg"].includes(ext) ? ext : ".png";
  const base = slugifyVietnamese(path.basename(rawFilename, ext)).slice(0, 24) || "logo";
  const assetId = `${Date.now().toString(36)}-${base}-${crypto.randomBytes(2).toString("hex")}`;
  const filename = `${assetId}${safeExt}`;
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, buffer);
  return {
    assetId,
    filename,
    filePath,
    previewUrl: `/media/poster-uploads/${encodeURIComponent(filename)}`,
  };
}

export function resolveUploadedPosterAsset(
  config: ResolvedStudioConfig,
  filename: string
): UploadedPosterAssetRef | null {
  const clean = path.basename(filename || "");
  if (!clean) return null;
  const filePath = path.join(config.paths.cacheDir, "poster-uploads", clean);
  if (!fs.existsSync(filePath)) return null;
  return { filename: clean, filePath };
}

export function pickPosterStylePreset(rawStyle?: string, prompt = ""): PosterStylePreset {
  const key = (rawStyle || "").trim().toLowerCase();
  if (POSTER_STYLE_PRESETS[key]) return POSTER_STYLE_PRESETS[key];

  // Auto-pick best editorial style based on prompt content
  if (/(học viện|đại học|trường|phòng\s+tổ\s+chức|bộ\s+|sở\s+|công\s+văn|thông\s+báo|giảng\s+viên|tuyển\s+sinh)/i.test(prompt)) {
    return POSTER_STYLE_PRESETS.institutional;
  }
  if (/(ai|công nghệ|tech|coding|cyber|data|webinar|hackathon)/i.test(prompt)) {
    return POSTER_STYLE_PRESETS["tech-dark"];
  }
  if (/(giảm giá|sale|ưu đãi|flash|khai trương|mua ngay)/i.test(prompt)) {
    return POSTER_STYLE_PRESETS["promo-bold"];
  }
  return POSTER_STYLE_PRESETS["modern-event"];
}

export function buildCreatePosterPrompt(params: {
  posterId: string;
  userPrompt: string;
  aspect: PosterAspect;
  posterStyle?: string;
  negativeNotes?: string;
  prepared: PreparedPosterContext;
  relHtmlPath: string;
}): string {
  const dims = POSTER_DIMS[params.aspect];
  const preset = pickPosterStylePreset(params.posterStyle, params.userPrompt);

  const logoBlock = params.prepared.logos.length
    ? params.prepared.logos
        .map(
          (l) =>
            `- **${l.token}** (${l.label}${l.width && l.height ? `, ${l.width}×${l.height}px` : ""}) — REAL organization logo / image extracted from user input. Embed using \`<img src="${l.token}" alt="${l.label}" style="object-fit:contain;" />\` inside a clean high-contrast header area or white plate (never redraw a fake SVG logo!).`
        )
        .join("\n")
    : "- Không có logo đính kèm; dùng typography gọn gàng hoặc biểu tượng hình học tối giản thay thế.";

  const qrBlock = params.prepared.qrs.length
    ? params.prepared.qrs
        .map(
          (q) =>
            `- **${q.token}** — REAL scannable QR code for \`${q.sourceUrl}\`. Embed using \`<img src="${q.token}" alt="QR đăng ký" />\` inside a crisp white quiet-zone card (at least 140×140px) accompanied by a short clear CTA label + readable short URL \`${q.label}\`.`
        )
        .join("\n")
    : "- Không có liên kết QR.";

  return [
    `Bạn là Giám đốc Mỹ thuật Đồ họa (Senior Editorial Graphic Designer) thiết kế một **Poster truyền thông tiếng Việt chuyên nghiệp, sắc nét chuẩn in ấn / mạng xã hội**.`,
    ``,
    `## Nhiệm vụ`,
    `Tạo duy nhất 1 tệp HTML tự chứa tại đúng đường dẫn tương đối: \`${params.relHtmlPath}\``,
    `Tệp này sẽ được hệ thống render bằng Chromium ở độ phân giải 2× Retina thành ảnh PNG chuẩn \`${dims.width * 2}×${dims.height * 2}px\` (viewport \`${dims.width}×${dims.height}px\`, tỷ lệ **${params.aspect}** — ${dims.label}).`,
    ``,
    `## Nội dung & Yêu cầu gốc của người dùng`,
    `\`\`\``,
    params.userPrompt.trim(),
    `\`\`\``,
    params.negativeNotes ? `\n**Tránh / Lưu ý thêm:** ${params.negativeNotes.trim()}` : "",
    ``,
    `## Tài nguyên thật đã được hệ thống tải sẵn (BẮT BUỘC dùng đúng token)`,
    `Hệ thống sẽ tự động thay thế nguyên văn các token dưới đây bằng ảnh thật độ phân giải cao trước khi xuất PNG:`,
    logoBlock,
    qrBlock,
    ``,
    `## Định hướng Mỹ thuật — ${preset.name}`,
    preset.direction,
    ``,
    `## Nguyên tắc thiết kế Poster Chống "AI Slop" (BẮT BUỘC TUÂN THỦ)`,
    `1. **Kích thước khung tuyệt đối chính xác:**`,
    `   - \`html, body { margin: 0; padding: 0; width: ${dims.width}px; height: ${dims.height}px; overflow: hidden; }\``,
    `   - Khung chính \`.poster { width: ${dims.width}px; height: ${dims.height}px; box-sizing: border-box; overflow: hidden; position: relative; display: flex; flex-direction: column; }\``,
    `   - Kiểm tra kỹ tổng chiều cao tất cả khối con để **KHÔNG BAO GIỜ bị tràn đáy hoặc cắt chữ**.`,
    `2. **Biên tập thông tin chuẩn Poster (KHÔNG dán nguyên văn đoạn văn dài):**`,
    `   - Chắt lọc thông báo thành các khối trực quan dễ quét trong 3 giây: (a) Header đơn vị với Logo thật, (b) Nhãn loại thông báo + Tiêu đề chính cỡ lớn rõ dấu tiếng Việt, (c) Lưới thông tin cốt lõi (Đơn vị tổ chức, Hình thức, Khai giảng, Giờ học, Học phí… mỗi mục 1 dòng ngắn gọn + số nổi bật), (d) Đối tượng đăng ký súc tích (2 gạch đầu dòng ngắn), (e) Khu vực Đăng ký + Thời hạn nổi bật + Mã QR thật quét được, (f) Chân trang ghi chú ngắn gọn rõ ràng (tự nguyện, kinh phí tự túc, đơn vị kết nối).`,
    `   - **100% chính xác số liệu, ngày tháng, tên cơ quan, học phí và đường dẫn** từ nội dung người dùng — tuyệt đối không bịa thêm hay làm sai lệch ngày/giờ/số tiền.`,
    `3. **Kiểu chữ tiếng Việt sắc nét:**`,
    `   - Nạp Google Fonts phù hợp (ưu tiên \`Be Vietnam Pro\` cho thân chữ + tiêu đề, có thể kết hợp \`Oswald\` / \`Playfair Display\` / \`JetBrains Mono\` cho nhãn/số liệu).`,
    `   - Cỡ chữ lớn, rõ ràng khi xem trên điện thoại (tiêu đề chính 46–64px, số liệu nổi bật 26–36px, thân chữ tối thiểu 18–22px, ghi chú chân trang tối thiểu 14–16px).`,
    `4. **Logo & QR Code hoàn hảo:**`,
    `   - Nếu có \`{{ASSET_LOGO_0}}\`, ĐẶT LOGO TRÊN NỀN SÁNG/TRẮNG sạch sẽ (ví dụ thanh header trắng hoặc tấm thẻ trắng bo góc tinh tế) để chữ/chi tiết logo luôn rõ nét 100%, giữ đúng tỷ lệ gốc \`object-fit: contain\`.`,
    `   - Nếu có \`{{ASSET_QR_0}}\`, đặt trong khung trắng vuông vắn có viền mảnh + chữ "Quét mã QR tham gia nhóm Zalo đăng ký" thật rõ.`,
    `5. **Thẩm mỹ đồ họa thật (Real Studio Craft):**`,
    `   - Thiết kế tối giản có chiều sâu kiến trúc (lưới thẳng hàng, viền mảnh 1px, đường nhấn tinh tế, họa tiết SVG hình học nhẹ ở nền như đường bay/lưới kinh tuyến tinh tế nếu phù hợp chủ đề — độ mờ thấp < 8% để không nhiễu chữ).`,
    `   - KHÔNG dùng màu tím-hồng neon AI slop, KHÔNG bóng đổ nặng nề, KHÔNG nhồi nhét quá nhiều màu rực.`,
    `6. **Không chạy lệnh terminal** — chỉ ghi tệp \`${params.relHtmlPath}\` hoàn chỉnh rồi kết thúc ngay. Hệ thống sẽ tự động nhúng ảnh/QR thật và render PNG 2× Retina.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildRevisePosterPrompt(params: {
  relHtmlPath: string;
  aspect: PosterAspect;
  instruction: string;
  prepared: PreparedPosterContext;
}): string {
  const dims = POSTER_DIMS[params.aspect];
  const tokenNotes = params.prepared.assets.length
    ? `\nCác token ảnh/QR thật vẫn giữ nguyên (nếu thêm mới hoặc cần chèn lại): ${params.prepared.assets
        .map((a) => `${a.token} (${a.label})`)
        .join(", ")}.`
    : "";

  return [
    `Bạn đang chỉnh sửa Poster HTML đã tạo tại \`${params.relHtmlPath}\` (kích thước cố định \`${dims.width}×${dims.height}px\`, tỷ lệ ${params.aspect}).`,
    ``,
    `## Yêu cầu chỉnh sửa từ người dùng`,
    params.instruction.trim(),
    tokenNotes,
    ``,
    `## Quy tắc bắt buộc`,
    `- Đọc kỹ tệp \`${params.relHtmlPath}\` trước khi sửa.`,
    `- Giữ nguyên tuyệt đối các thẻ \`<img src="data:image/...">\` (logo thật, mã QR thật) trừ khi người dùng yêu cầu thay đổi.`,
    `- Giữ khung tuyệt đối \`${dims.width}×${dims.height}px\` và \`overflow: hidden\`, không để tràn đáy hay cắt chữ.`,
    `- Chỉ sửa tệp \`${params.relHtmlPath}\`, không chạy lệnh terminal. Hệ thống sẽ tự động render lại PNG 2× Retina ngay sau đó.`,
  ].join("\n");
}

export function injectPosterAssetsIntoHtml(
  html: string,
  assets: PreparedPosterAsset[]
): string {
  let out = html;
  for (const asset of assets) {
    out = out.split(asset.token).join(asset.dataUri);
    // Also catch cases where an AI wrote the raw source URL directly
    if (asset.kind === "logo" && asset.sourceUrl.startsWith("http")) {
      out = out.split(asset.sourceUrl).join(asset.dataUri);
    }
  }
  return out;
}

export function findChromeExecutable(): string {
  const candidates = [
    process.env.CHROME_BIN,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter((p): p is string => Boolean(p && p.trim()));

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error(
    "Không tìm thấy trình duyệt Chrome hoặc Edge để render Poster PNG. Hãy cài Google Chrome hoặc đặt biến môi trường CHROME_BIN."
  );
}

/**
 * Renders a self-contained HTML poster file to a crisp 2× Retina PNG using headless Chrome/Edge,
 * strictly storing temporary browser profiles inside Drive D (`config.paths.tempDir`).
 */
export async function renderHtmlPosterToPng(
  config: ResolvedStudioConfig,
  params: {
    htmlPath: string;
    outPngPath: string;
    width: number;
    height: number;
    scaleFactor?: number;
  }
): Promise<{ width: number; height: number; fileSizeKb: number }> {
  const chromeBin = findChromeExecutable();
  const scale = params.scaleFactor ?? 2;
  fs.mkdirSync(path.dirname(params.outPngPath), { recursive: true });
  fs.mkdirSync(config.paths.tempDir, { recursive: true });

  const profileDir = path.join(
    config.paths.tempDir,
    `poster-chrome-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`
  );
  fs.mkdirSync(profileDir, { recursive: true });

  const fileUrl = pathToFileURL(params.htmlPath).href;
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-extensions",
    "--disable-background-networking",
    "--hide-scrollbars",
    "--run-all-compositor-stages-before-draw",
    "--virtual-time-budget=6500",
    `--force-device-scale-factor=${scale}`,
    `--window-size=${params.width},${params.height}`,
    `--user-data-dir=${profileDir}`,
    `--screenshot=${params.outPngPath}`,
    fileUrl,
  ];

  try {
    await new Promise<void>((resolve, reject) => {
      execFile(
        chromeBin,
        args,
        {
          timeout: 45_000,
          windowsHide: true,
          env: {
            ...process.env,
            TEMP: config.paths.tempDir,
            TMP: config.paths.tempDir,
            TMPDIR: config.paths.tempDir,
          },
        },
        (err, _stdout, stderr) => {
          if (err && !fs.existsSync(params.outPngPath)) {
            reject(
              new Error(`Render Poster PNG thất bại: ${err.message}${stderr ? `\n${stderr}` : ""}`)
            );
            return;
          }
          resolve();
        }
      );
    });

    if (!fs.existsSync(params.outPngPath) || fs.statSync(params.outPngPath).size < 1000) {
      throw new Error("Chrome headless không xuất được tệp Poster PNG hợp lệ.");
    }

    return {
      width: params.width * scale,
      height: params.height * scale,
      fileSizeKb: Math.max(1, Math.round(fs.statSync(params.outPngPath).size / 1024)),
    };
  } finally {
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup locks on Windows
    }
  }
}

export async function finalizePosterFromHtml(
  config: ResolvedStudioConfig,
  params: {
    posterId: string;
    title: string;
    prompt: string;
    negativeNotes?: string;
    posterStyle: string;
    aspect: PosterAspect;
    prepared?: PreparedPosterContext;
    createdAt?: string;
  }
): Promise<StudioImageItem> {
  const safeId = assertSafeId(params.posterId, "Poster ID");
  const dir = getImagesDir(config);
  const htmlPath = path.join(dir, `${safeId}.html`);
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`Antigravity chưa tạo tệp HTML poster tại output/images/${safeId}.html.`);
  }

  let html = fs.readFileSync(htmlPath, "utf8");
  if (params.prepared?.assets.length) {
    html = injectPosterAssetsIntoHtml(html, params.prepared.assets);
    fs.writeFileSync(htmlPath, html, "utf8");
  }

  const dims = POSTER_DIMS[params.aspect];
  const filename = `${safeId}.png`;
  const outPngPath = path.join(dir, filename);

  const rendered = await renderHtmlPosterToPng(config, {
    htmlPath,
    outPngPath,
    width: dims.width,
    height: dims.height,
    scaleFactor: 2,
  });

  // Extract clean title from HTML <title> or <h1> if available
  let cleanTitle = params.title;
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match) {
    const stripped = h1Match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (stripped.length >= 6 && stripped.length <= 100) {
      cleanTitle = stripped;
    }
  }

  const item: StudioImageItem = {
    id: safeId,
    kind: "poster",
    title: cleanTitle.slice(0, 84),
    prompt: params.prompt,
    negativeNotes: params.negativeNotes || undefined,
    artStyle: params.posterStyle,
    aspect: params.aspect,
    provider: "antigravity-poster",
    filename,
    imageUrl: `/media/images/${encodeURIComponent(filename)}`,
    htmlFilename: `${safeId}.html`,
    htmlUrl: `/media/images/${encodeURIComponent(`${safeId}.html`)}`,
    width: rendered.width,
    height: rendered.height,
    createdAt: params.createdAt || new Date().toISOString(),
    fileSizeKb: rendered.fileSizeKb,
  };

  fs.writeFileSync(path.join(dir, `${safeId}.json`), JSON.stringify(item, null, 2), "utf8");
  return item;
}
