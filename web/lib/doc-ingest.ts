import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import type { ResolvedStudioConfig } from "../../scripts/lib/studio-config";

export interface UploadedDocRef {
  id: string;
  filename: string;
}

export interface UploadedDocMeta {
  id: string;
  filename: string;
  ext: string;
  kind: "text" | "pdf" | "image";
  sizeKb: number;
  charCount: number;
  extractor: string;
  warning?: string;
}

export interface DetectedLocalPath {
  rawMatch: string;
  resolvedPath: string;
  exists: boolean;
  ext: string;
}

export interface IngestedDocument {
  originalPath: string;
  fileName: string;
  ext: string;
  kind: "text" | "pdf" | "image";
  /** Workspace-relative path (POSIX slashes) to the staged copy or extracted markdown file */
  workspaceRelPath: string;
  /** Optional workspace-relative path to the raw binary copy (e.g., PDF or image) */
  stagedBinaryRelPath?: string;
  extractedText?: string;
  charCount: number;
  truncatedInPrompt: boolean;
  extractor: string;
}

export interface DocumentIngestionResult {
  /** User text with external absolute paths annotated/rewritten so AI never tries out-of-workspace read_file */
  sanitizedText: string;
  /** Formatted Markdown context section ready to append to the Antigravity prompt */
  promptContextBlock: string;
  /** Successfully ingested documents */
  documents: IngestedDocument[];
  /** Explicit file paths found in prompt that do not exist on disk */
  missingPaths: string[];
  /** Non-fatal warnings (e.g., scanned PDF without local text extractor) */
  warnings: string[];
}

const KNOWN_DOC_EXTS = [
  "docx",
  "doc",
  "pdf",
  "pptx",
  "xlsx",
  "odt",
  "odp",
  "txt",
  "md",
  "markdown",
  "csv",
  "tsv",
  "json",
  "yaml",
  "yml",
  "xml",
  "html",
  "htm",
  "rtf",
  "tex",
  "srt",
  "vtt",
  "log",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
];

const KNOWN_EXT_SET = new Set(KNOWN_DOC_EXTS.map((e) => `.${e}`));
const IMAGE_EXT_SET = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const PLAIN_TEXT_EXT_SET = new Set([
  ".txt",
  ".md",
  ".markdown",
  ".csv",
  ".tsv",
  ".json",
  ".yaml",
  ".yml",
  ".xml",
  ".tex",
  ".srt",
  ".vtt",
  ".log",
]);

const EXT_PATTERN = KNOWN_DOC_EXTS.join("|");
const MAX_ARCHIVE_BYTES = 80 * 1024 * 1024; // 80 MB safety cap
const MAX_XML_ENTRY_BYTES = 25 * 1024 * 1024; // 25 MB safety cap
const MAX_PLAIN_TEXT_BYTES = 15 * 1024 * 1024; // 15 MB safety cap

export function isSupportedDocumentExt(ext: string): boolean {
  return KNOWN_EXT_SET.has(ext.toLowerCase());
}

export function getUploadedDocsDir(config: ResolvedStudioConfig): string {
  const dir = resolveWorkspaceDocStagingDir(
    config,
    path.join(config.paths.cacheDir, "uploaded-docs"),
    "uploaded-docs"
  );
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function resolveUploadedDocumentPath(
  config: ResolvedStudioConfig,
  id: string
): string | null {
  const safeId = path.basename(String(id || "").trim());
  if (!safeId || safeId.includes("..")) return null;
  const full = path.join(getUploadedDocsDir(config), safeId);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  return full;
}

function localSlug(input: string): string {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return normalized || "tai-lieu";
}

function toWorkspaceRelPosix(workspaceRoot: string, absPath: string): string {
  const rel = path.relative(workspaceRoot, absPath).replace(/\\/g, "/");
  return rel;
}

/**
 * Ensures the document staging directory is inside `config.workspaceRoot` so headless
 * `agy` CLI can always call `read_file` on staged files without permission prompts.
 */
export function resolveWorkspaceDocStagingDir(
  config: ResolvedStudioConfig,
  preferredDir: string,
  fallbackKey: string
): string {
  const rel = path.relative(config.workspaceRoot, preferredDir);
  if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) {
    return preferredDir;
  }
  return path.join(config.workspaceRoot, ".cache", "doc-sources", localSlug(fallbackKey));
}

function looksLikeAbsoluteLocalPath(raw: string): boolean {
  const s = raw.trim();
  if (!s || /^https?:\/\//i.test(s)) return false;
  if (/^file:\/\//i.test(s)) return true;
  if (/^[A-Za-z]:[\\/]/.test(s)) return true;
  if (/^\\\\[^\\]+\\[^\\]+/.test(s)) return true;
  if (/^\/(?:Users|home|mnt|tmp|Volumes|var|opt|media|root|data|srv)\//.test(s)) return true;
  return false;
}

function normalizeCandidatePath(raw: string): string | null {
  const trimmed = raw.trim().replace(/^["'`“”‘’]+|["'`“”‘’]+$/g, "").trim();
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return null;
  if (/^file:\/\//i.test(trimmed)) {
    try {
      return path.resolve(fileURLToPath(trimmed));
    } catch {
      return null;
    }
  }
  if (!looksLikeAbsoluteLocalPath(trimmed)) return null;
  try {
    return path.resolve(trimmed);
  } catch {
    return null;
  }
}

/**
 * Detects local file paths mentioned in user text (quoted with "..." / '...' / `...` / “...”,
 * `file:///` URIs, or unquoted Windows/POSIX paths with known document/image extensions).
 * Supports spaces and Vietnamese Unicode characters in folders and filenames.
 */
export function detectLocalFilePaths(text: string): DetectedLocalPath[] {
  if (!text || !text.trim()) return [];

  const found: DetectedLocalPath[] = [];
  const seenResolved = new Set<string>();
  const matchedSpans: Array<[number, number]> = [];

  const overlaps = (start: number, end: number) =>
    matchedSpans.some(([s, e]) => start < e && end > s);

  const register = (rawMatch: string, candidateStr: string, start: number, end: number) => {
    const resolved = normalizeCandidatePath(candidateStr);
    if (!resolved) return;
    const key = process.platform === "win32" ? resolved.toLowerCase() : resolved;
    if (seenResolved.has(key)) return;

    let exists = false;
    try {
      exists = fs.existsSync(resolved) && fs.statSync(resolved).isFile();
    } catch {
      exists = false;
    }

    const ext = path.extname(resolved).toLowerCase();
    // Only record non-existent paths if they clearly carry a known file extension
    if (!exists && !KNOWN_EXT_SET.has(ext)) return;

    seenResolved.add(key);
    matchedSpans.push([start, end]);
    found.push({
      rawMatch,
      resolvedPath: resolved,
      exists,
      ext,
    });
  };

  // 1. Quoted paths: "...", '...', `...`, “...”, ‘...’
  const quotedRe = /(["'`“‘])([^"'`“”‘’\r\n]{3,500})\1|“([^”\r\n]{3,500})”|‘([^’\r\n]{3,500})’/g;
  let m: RegExpExecArray | null;
  while ((m = quotedRe.exec(text)) !== null) {
    const inner = (m[2] ?? m[3] ?? m[4] ?? "").trim();
    if (!looksLikeAbsoluteLocalPath(inner)) continue;
    register(m[0], inner, m.index, m.index + m[0].length);
  }

  // 2. file:/// URIs
  const fileUriRe = /file:\/\/\/[^\s"'`<>()]+/gi;
  while ((m = fileUriRe.exec(text)) !== null) {
    if (overlaps(m.index, m.index + m[0].length)) continue;
    const cleaned = m[0].replace(/[.,;:!?\]\)]+$/, "");
    register(cleaned, cleaned, m.index, m.index + cleaned.length);
  }

  // 3. Unquoted Windows paths (handles spaces & Vietnamese characters up to known extension)
  const winPathRe = new RegExp(
    `(?<![A-Za-z0-9_])([A-Za-z]:[\\\\/][^\\r\\n"'<>|*?]{1,400}?\\.(?:${EXT_PATTERN}))(?=$|[\\s,;:!?\\)\\]\\}"'\`“”‘’])`,
    "gi"
  );
  while ((m = winPathRe.exec(text)) !== null) {
    if (overlaps(m.index, m.index + m[0].length)) continue;
    register(m[1], m[1], m.index, m.index + m[1].length);
  }

  // 4. Unquoted POSIX absolute paths in common user directories
  const posixPathRe = new RegExp(
    `(?<![A-Za-z0-9_:])(\\/(?:Users|home|mnt|tmp|Volumes|var|opt|media|root|data|srv)\\/[^\\r\\n"'<>|*?]{1,400}?\\.(?:${EXT_PATTERN}))(?=$|[\\s,;:!?\\)\\]\\}"'\`“”‘’])`,
    "gi"
  );
  while ((m = posixPathRe.exec(text)) !== null) {
    if (overlaps(m.index, m.index + m[0].length)) continue;
    register(m[1], m[1], m.index, m.index + m[1].length);
  }

  return found;
}

const GENERIC_PROMPT_STOPWORDS = new Set([
  "doc",
  "xem",
  "mo",
  "lay",
  "trich",
  "tom",
  "tat",
  "phan",
  "tich",
  "giai",
  "thich",
  "cai",
  "nay",
  "file",
  "tep",
  "tai",
  "lieu",
  "van",
  "ban",
  "va",
  "roi",
  "sau",
  "do",
  "tao",
  "lam",
  "dung",
  "viet",
  "sinh",
  "thiet",
  "ke",
  "video",
  "clip",
  "slide",
  "poster",
  "anh",
  "giup",
  "minh",
  "toi",
  "cho",
  "tu",
  "dua",
  "tren",
  "theo",
  "ve",
  "di",
  "nhe",
  "nha",
  "nhé",
  "nay",
  "noi",
  "dung",
  "read",
  "this",
  "and",
  "make",
  "create",
  "from",
]);

/**
 * Derives a clean, human-readable slug source from a topic string that may contain
 * local file paths (e.g., `"D:\02_Learning\UIT\Đề cương đồ án tốt nghiệp.docx" đọc cái này và tạo video`
 * -> `"Đề cương đồ án tốt nghiệp"` -> slug `"de-cuong-do-an-tot-nghiep"`).
 */
export function deriveCleanTopicForSlug(
  topic: string,
  attachedDocs?: UploadedDocRef[]
): string {
  const detected = detectLocalFilePaths(topic);
  const uploadedStems = (attachedDocs || [])
    .map((d) => {
      const name = (d.filename || "").trim();
      const ext = path.extname(name);
      return path.basename(name, ext).trim();
    })
    .filter(Boolean);

  if (detected.length === 0 && uploadedStems.length === 0) return topic;

  let stripped = topic;
  const stems: string[] = [];
  for (const item of detected) {
    const ext = path.extname(item.resolvedPath);
    const stem = path.basename(item.resolvedPath, ext).trim();
    if (stem) stems.push(stem);
    stripped = stripped.split(item.rawMatch).join(" ");
  }
  for (const s of uploadedStems) {
    if (!stems.includes(s)) stems.push(s);
  }

  const remainingWords = stripped
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !GENERIC_PROMPT_STOPWORDS.has(w));

  const primaryStem = stems[0] || "";
  if (!primaryStem) return topic;

  // If the rest of the prompt is empty or boilerplate like "đọc cái này và tạo video", use the document filename cleanly
  if (remainingWords.length <= 1) {
    return primaryStem;
  }

  // If the user explicitly typed a meaningful topic alongside uploaded docs (without pasted path), keep topic clean
  if (detected.length === 0 && remainingWords.length >= 3) {
    return topic;
  }

  return `${primaryStem} ${stripped.replace(/\s+/g, " ").trim()}`;
}

// ============================================================================
// PURE-NODE ZERO-DEPENDENCY ZIP READER (FOR DOCX, PPTX, XLSX, ODT, ODP)
// ============================================================================

interface ZipEntryRecord {
  name: string;
  compression: number;
  compSize: number;
  uncompSize: number;
  localHeaderOffset: number;
}

function readZipCentralDirectory(buf: Buffer): ZipEntryRecord[] {
  if (buf.length < 22) {
    throw new Error("Tệp không đúng định dạng ZIP/Office hợp lệ (quá ngắn).");
  }

  // Find End of Central Directory record (0x06054b50) searching backwards
  const minOffset = Math.max(0, buf.length - 65557);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) {
        eocdOffset = i;
        break;
      }
    }
  }

  if (eocdOffset === -1) {
    throw new Error("Không tìm thấy cấu trúc ZIP trong tệp (tệp có thể bị hỏng hoặc đặt mật khẩu).");
  }

  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (cdOffset + cdSize > buf.length) {
    throw new Error("Cấu trúc Central Directory của tệp ZIP không hợp lệ.");
  }

  const entries: ZipEntryRecord[] = [];
  let pos = cdOffset;
  const cdEnd = cdOffset + cdSize;

  while (pos + 46 <= cdEnd) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) break;
    const compression = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localHeaderOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString("utf8");

    entries.push({
      name,
      compression,
      compSize,
      uncompSize,
      localHeaderOffset,
    });

    pos += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

function extractZipEntryBuffer(buf: Buffer, entry: ZipEntryRecord): Buffer {
  const lh = entry.localHeaderOffset;
  if (lh + 30 > buf.length || buf.readUInt32LE(lh) !== 0x04034b50) {
    throw new Error(`Lỗi đọc phần tử ZIP: ${entry.name}`);
  }
  const lhNameLen = buf.readUInt16LE(lh + 26);
  const lhExtraLen = buf.readUInt16LE(lh + 28);
  const dataStart = lh + 30 + lhNameLen + lhExtraLen;
  const dataEnd = dataStart + entry.compSize;
  if (dataEnd > buf.length) {
    throw new Error(`Dữ liệu nén bị cắt cụt trong phần tử ZIP: ${entry.name}`);
  }
  const compressed = buf.subarray(dataStart, dataEnd);
  if (entry.compression === 0) {
    return Buffer.from(compressed);
  }
  if (entry.compression === 8) {
    return zlib.inflateRawSync(compressed, { maxOutputLength: MAX_XML_ENTRY_BYTES });
  }
  throw new Error(`Phương thức nén ZIP (${entry.compression}) không được hỗ trợ cho ${entry.name}.`);
}

function readZipXmlEntries(
  filePath: string,
  predicate: (entryName: string) => boolean
): Map<string, string> {
  const stat = fs.statSync(filePath);
  if (stat.size > MAX_ARCHIVE_BYTES) {
    throw new Error(
      `Tệp quá lớn (${(stat.size / (1024 * 1024)).toFixed(1)} MB > 80 MB giới hạn đọc tự động).`
    );
  }
  const buf = fs.readFileSync(filePath);
  const entries = readZipCentralDirectory(buf);
  const out = new Map<string, string>();

  for (const entry of entries) {
    if (!predicate(entry.name)) continue;
    const raw = extractZipEntryBuffer(buf, entry);
    out.set(entry.name, raw.toString("utf8"));
  }
  return out;
}

// ============================================================================
// XML / HTML / RTF / OFFICE DOCUMENT TEXT EXTRACTORS
// ============================================================================

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function cleanExtractedMarkdown(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Converts Word OOXML (`word/document.xml`) into structured Markdown preserving
 * headings, bullet lists, paragraphs, and Markdown tables while skipping
 * tracked deletions (`<w:del>`) and field codes (`<w:instrText>`).
 */
function parseWordXmlToMarkdown(xml: string): string {
  // Strip tracked deletions & field code instructions so they don't pollute readable prose
  const sanitized = xml
    .replace(/<w:del\b[\s\S]*?<\/w:del>/g, "")
    .replace(/<w:instrText\b[\s\S]*?<\/w:instrText>/g, "")
    .replace(/<mc:Fallback\b[\s\S]*?<\/mc:Fallback>/g, "");

  const outputLines: string[] = [];
  let inTable = false;
  let tableDepth = 0;
  let currentRowCells: string[] = [];
  let currentCellParas: string[] = [];
  let inCell = false;

  interface ParaFrame {
    text: string;
    headingLevel: number;
    isList: boolean;
  }
  const paraStack: ParaFrame[] = [];

  const flushParagraph = () => {
    const frame = paraStack.pop();
    if (!frame) return;
    const cleaned = frame.text
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .trim();
    if (cleaned) {
      if (inCell) {
        currentCellParas.push(cleaned.replace(/\n+/g, " "));
      } else if (frame.headingLevel > 0) {
        const hashes = "#".repeat(Math.min(4, frame.headingLevel));
        outputLines.push(`${hashes} ${cleaned}`);
      } else if (frame.isList && !/^[-*•\d]/.test(cleaned)) {
        outputLines.push(`- ${cleaned}`);
      } else {
        outputLines.push(cleaned);
      }
    }
  };

  // Tokenize XML tags and text runs linearly (no catastrophic backtracking)
  const tokenRe = /<[^>]+>|[^<]+/g;
  let inTextRun = false;
  let m: RegExpExecArray | null;

  while ((m = tokenRe.exec(sanitized)) !== null) {
    const tok = m[0];
    if (tok[0] !== "<") {
      const top = paraStack[paraStack.length - 1];
      if (inTextRun && top) {
        top.text += decodeXmlEntities(tok);
      }
      continue;
    }

    // Tag token
    const isClose = tok[1] === "/";
    const isSelfClose = tok.endsWith("/>");
    const nameMatch = tok.match(/^<\/?([A-Za-z0-9:_-]+)/);
    if (!nameMatch) continue;
    const tag = nameMatch[1];

    if (tag === "w:tbl") {
      if (!isClose && !isSelfClose) {
        tableDepth++;
        inTable = true;
      } else if (isClose) {
        tableDepth = Math.max(0, tableDepth - 1);
        if (tableDepth === 0) {
          inTable = false;
          outputLines.push("");
        }
      }
      continue;
    }

    if (tag === "w:tr" && inTable && tableDepth === 1) {
      if (!isClose && !isSelfClose) {
        currentRowCells = [];
      } else if (isClose) {
        if (currentRowCells.some((c) => c.length > 0)) {
          const escaped = currentRowCells.map((c) => c.replace(/\|/g, "\\|"));
          outputLines.push(`| ${escaped.join(" | ")} |`);
        }
        currentRowCells = [];
      }
      continue;
    }

    if (tag === "w:tc" && inTable && tableDepth === 1) {
      if (!isClose && !isSelfClose) {
        inCell = true;
        currentCellParas = [];
      } else if (isClose) {
        currentRowCells.push(currentCellParas.join("; ").trim());
        currentCellParas = [];
        inCell = false;
      }
      continue;
    }

    if (tag === "w:p") {
      if (!isClose && !isSelfClose) {
        paraStack.push({ text: "", headingLevel: 0, isList: false });
      } else if (isClose) {
        flushParagraph();
      }
      continue;
    }

    const top = paraStack[paraStack.length - 1];
    if (!top) continue;

    if (tag === "w:pStyle") {
      const valMatch = tok.match(/w:val="([^"]+)"/i);
      const val = (valMatch?.[1] || "").toLowerCase();
      if (val === "title") top.headingLevel = 1;
      else if (val === "subtitle") top.headingLevel = 2;
      else {
        const hMatch = val.match(/(?:heading|tieu\s*de|de\s*muc)[^0-9]*([1-6])/i);
        if (hMatch) top.headingLevel = Number(hMatch[1]);
      }
      continue;
    }

    if (tag === "w:numPr" && !isClose) {
      top.isList = true;
      continue;
    }

    if (tag === "w:t") {
      if (!isClose && !isSelfClose) inTextRun = true;
      else if (isClose) inTextRun = false;
      continue;
    }

    if (tag === "w:tab") {
      top.text += "  ";
      continue;
    }

    if (tag === "w:br" || tag === "w:cr") {
      top.text += "\n";
      continue;
    }
  }

  while (paraStack.length > 0) flushParagraph();
  return cleanExtractedMarkdown(outputLines.join("\n"));
}

export function extractDocxText(filePath: string): string {
  const xmlMap = readZipXmlEntries(
    filePath,
    (name) =>
      name === "word/document.xml" ||
      name === "word/footnotes.xml" ||
      name === "word/endnotes.xml"
  );

  const mainXml = xmlMap.get("word/document.xml");
  if (!mainXml) {
    throw new Error("Tệp .docx không chứa word/document.xml hợp lệ.");
  }

  const parts: string[] = [];
  const body = parseWordXmlToMarkdown(mainXml);
  if (body) parts.push(body);

  for (const extraName of ["word/footnotes.xml", "word/endnotes.xml"]) {
    const extraXml = xmlMap.get(extraName);
    if (!extraXml) continue;
    const cleaned = parseWordXmlToMarkdown(extraXml);
    if (cleaned && cleaned.length > 10) {
      parts.push(`\n---\n### Chú thích (${path.basename(extraName, ".xml")})\n${cleaned}`);
    }
  }

  return cleanExtractedMarkdown(parts.join("\n\n"));
}

function extractSimpleXmlParagraphs(xml: string, paraTag: string, textTag: string): string {
  const lines: string[] = [];
  const pRe = new RegExp(`<${paraTag}\\b[^>]*>([\\s\\S]*?)<\\/${paraTag}>`, "g");
  const tRe = new RegExp(`<${textTag}\\b[^>]*>([\\s\\S]*?)<\\/${textTag}>`, "g");
  let pm: RegExpExecArray | null;
  while ((pm = pRe.exec(xml)) !== null) {
    let chunk = "";
    let tm: RegExpExecArray | null;
    tRe.lastIndex = 0;
    while ((tm = tRe.exec(pm[1])) !== null) {
      chunk += decodeXmlEntities(tm[1]);
    }
    const trimmed = chunk.replace(/\s+/g, " ").trim();
    if (trimmed) lines.push(trimmed);
  }
  return lines.join("\n");
}

export function extractPptxText(filePath: string): string {
  const xmlMap = readZipXmlEntries(
    filePath,
    (name) =>
      /^ppt\/slides\/slide\d+\.xml$/i.test(name) ||
      /^ppt\/notesSlides\/notesSlide\d+\.xml$/i.test(name)
  );

  const slideNums = Array.from(xmlMap.keys())
    .map((k) => {
      const m = k.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
      return m ? Number(m[1]) : null;
    })
    .filter((n): n is number => n !== null)
    .sort((a, b) => a - b);

  if (slideNums.length === 0) {
    throw new Error("Tệp .pptx không chứa slide văn bản nào.");
  }

  const sections: string[] = [];
  for (const num of slideNums) {
    const slideXml = xmlMap.get(`ppt/slides/slide${num}.xml`) || "";
    const slideText = extractSimpleXmlParagraphs(slideXml, "a:p", "a:t");
    const notesXml = xmlMap.get(`ppt/notesSlides/notesSlide${num}.xml`) || "";
    const notesText = notesXml ? extractSimpleXmlParagraphs(notesXml, "a:p", "a:t") : "";
    const block = [`## Slide ${num}`, slideText];
    if (notesText) block.push(`> Ghi chú diễn giả: ${notesText}`);
    sections.push(block.filter(Boolean).join("\n"));
  }
  return cleanExtractedMarkdown(sections.join("\n\n"));
}

export function extractXlsxText(filePath: string): string {
  const xmlMap = readZipXmlEntries(
    filePath,
    (name) =>
      name === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/i.test(name)
  );

  const sharedStrings: string[] = [];
  const ssXml = xmlMap.get("xl/sharedStrings.xml");
  if (ssXml) {
    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let sm: RegExpExecArray | null;
    while ((sm = siRe.exec(ssXml)) !== null) {
      let val = "";
      let tm: RegExpExecArray | null;
      tRe.lastIndex = 0;
      while ((tm = tRe.exec(sm[1])) !== null) {
        val += decodeXmlEntities(tm[1]);
      }
      sharedStrings.push(val.trim());
    }
  }

  const sheetKeys = Array.from(xmlMap.keys())
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = Number(a.match(/(\d+)/)?.[1] || 0);
      const nb = Number(b.match(/(\d+)/)?.[1] || 0);
      return na - nb;
    });

  const sections: string[] = [];
  for (let idx = 0; idx < sheetKeys.length; idx++) {
    const xml = xmlMap.get(sheetKeys[idx]) || "";
    const rows: string[] = [];
    const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
    const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
    let rm: RegExpExecArray | null;
    while ((rm = rowRe.exec(xml)) !== null) {
      const cells: string[] = [];
      let cm: RegExpExecArray | null;
      cellRe.lastIndex = 0;
      while ((cm = cellRe.exec(rm[1])) !== null) {
        const attrs = cm[1];
        const inner = cm[2];
        const typeMatch = attrs.match(/\bt="([^"]+)"/);
        const cellType = typeMatch?.[1] || "";
        let value = "";
        if (cellType === "s") {
          const vMatch = inner.match(/<v>(\d+)<\/v>/);
          if (vMatch) value = sharedStrings[Number(vMatch[1])] ?? "";
        } else if (cellType === "inlineStr") {
          const tMatch = inner.match(/<t\b[^>]*>([\s\S]*?)<\/t>/);
          if (tMatch) value = decodeXmlEntities(tMatch[1]);
        } else {
          const vMatch = inner.match(/<v>([\s\S]*?)<\/v>/);
          if (vMatch) value = decodeXmlEntities(vMatch[1]);
        }
        cells.push(value.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim());
      }
      if (cells.some(Boolean)) {
        rows.push(`| ${cells.join(" | ")} |`);
      }
    }
    if (rows.length) {
      sections.push(`## Sheet ${idx + 1}\n${rows.join("\n")}`);
    }
  }

  return cleanExtractedMarkdown(sections.join("\n\n"));
}

export function extractOdtText(filePath: string): string {
  const xmlMap = readZipXmlEntries(filePath, (name) => name === "content.xml");
  const xml = xmlMap.get("content.xml");
  if (!xml) {
    throw new Error("Tệp OpenDocument không chứa content.xml hợp lệ.");
  }
  const stripped = xml
    .replace(/<text:h\b[^>]*>/g, "\n## ")
    .replace(/<\/text:h>/g, "\n")
    .replace(/<text:p\b[^>]*>/g, "\n")
    .replace(/<\/text:p>/g, "\n")
    .replace(/<text:tab\s*\/>/g, "  ")
    .replace(/<text:line-break\s*\/>/g, "\n")
    .replace(/<[^>]+>/g, "");
  return cleanExtractedMarkdown(decodeXmlEntities(stripped));
}

function readPlainTextFile(filePath: string): string {
  const stat = fs.statSync(filePath);
  if (stat.size > MAX_PLAIN_TEXT_BYTES) {
    throw new Error(
      `Tệp văn bản quá lớn (${(stat.size / (1024 * 1024)).toFixed(1)} MB > 15 MB).`
    );
  }
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return cleanExtractedMarkdown(buf.subarray(2).toString("utf16le"));
  }
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return cleanExtractedMarkdown(buf.subarray(3).toString("utf8"));
  }
  return cleanExtractedMarkdown(buf.toString("utf8"));
}

function extractHtmlText(filePath: string): string {
  const raw = readPlainTextFile(filePath);
  const cleaned = raw
    .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(h[1-6])\b[^>]*>/gi, "\n## ")
    .replace(/<\/?(p|div|li|tr|br|section|article|header|footer|blockquote)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return cleanExtractedMarkdown(decodeXmlEntities(cleaned));
}

function extractRtfText(filePath: string): string {
  const raw = fs.readFileSync(filePath, "latin1");
  const stripped = raw
    .replace(/\{\\\*\\[^}]+\}/g, " ")
    .replace(/\\par[d]?\b/g, "\n")
    .replace(/\\line\b/g, "\n")
    .replace(/\\tab\b/g, "  ")
    .replace(/\\u(-?\d+)\??/g, (_m, n) => {
      let code = Number(n);
      if (code < 0) code += 65536;
      return code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/\\'([0-9a-fA-F]{2})/g, (_m, hex) =>
      String.fromCharCode(Number.parseInt(hex, 16))
    )
    .replace(/\\[a-z]+-?\d*\s?/gi, "")
    .replace(/[{}]/g, "");
  return cleanExtractedMarkdown(stripped);
}

/**
 * Best-effort local text extraction from PDF using `pdftotext` or Python (`pypdf`/`fitz`/`pdfplumber`)
 * if installed. Returns null if no local PDF text extractor is available (the caller still stages
 * the PDF inside the workspace so Antigravity can read it natively with `read_file`).
 */
function tryExtractPdfTextLocally(
  config: ResolvedStudioConfig,
  pdfPath: string
): { text: string; extractor: string } | null {
  // 1. Try pdftotext (Poppler) if on PATH
  try {
    const out = execFileSync("pdftotext", ["-enc", "UTF-8", pdfPath, "-"], {
      encoding: "utf8",
      timeout: 20_000,
      maxBuffer: 15 * 1024 * 1024,
      windowsHide: true,
      stdio: ["ignore", "pipe", "ignore"],
    });
    const cleaned = cleanExtractedMarkdown(out);
    if (cleaned.length >= 60) {
      return { text: cleaned, extractor: "pdftotext" };
    }
  } catch {
    // pdftotext not installed
  }

  // 2. Try workspace .venv Python or system Python with pypdf / pymupdf / pdfplumber
  const pyCandidates = [
    config.tts.local.pythonExecutable,
    process.platform === "win32" ? "python" : "python3",
  ].filter((p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx);

  const pyCode = [
    "import sys",
    "p = sys.argv[1]",
    "text = ''",
    "try:",
    "  import fitz",
    "  doc = fitz.open(p)",
    "  text = '\\n\\n'.join(page.get_text('text') for page in doc)",
    "except Exception:",
    "  try:",
    "    from pypdf import PdfReader",
    "    r = PdfReader(p)",
    "    text = '\\n\\n'.join((pg.extract_text() or '') for pg in r.pages)",
    "  except Exception:",
    "    try:",
    "      import pdfplumber",
    "      with pdfplumber.open(p) as pdf:",
    "        text = '\\n\\n'.join((pg.extract_text() or '') for pg in pdf.pages)",
    "    except Exception:",
    "      sys.exit(2)",
    "sys.stdout.write(text)",
  ].join("\n");

  for (const py of pyCandidates) {
    if (path.isAbsolute(py) && !fs.existsSync(py)) continue;
    try {
      const out = execFileSync(py, ["-c", pyCode, pdfPath], {
        encoding: "utf8",
        timeout: 25_000,
        maxBuffer: 15 * 1024 * 1024,
        windowsHide: true,
        env: { ...process.env, PYTHONUTF8: "1" },
        stdio: ["ignore", "pipe", "ignore"],
      });
      const cleaned = cleanExtractedMarkdown(out);
      if (cleaned.length >= 60) {
        return { text: cleaned, extractor: "python-pdf" };
      }
    } catch {
      // try next candidate
    }
  }

  return null;
}

/**
 * Best-effort conversion for legacy Word 97-2003 `.doc` files on Windows/LibreOffice.
 */
function tryExtractLegacyDocText(
  config: ResolvedStudioConfig,
  docPath: string
): string | null {
  const tmpOutDir = path.join(config.paths.tempDir, `doc-conv-${Date.now()}`);
  fs.mkdirSync(tmpOutDir, { recursive: true });
  try {
    // 1. Try LibreOffice headless if available
    try {
      execFileSync(
        "soffice",
        ["--headless", "--convert-to", "txt:Text (encoded):UTF8", "--outdir", tmpOutDir, docPath],
        {
          timeout: 30_000,
          windowsHide: true,
          stdio: ["ignore", "ignore", "ignore"],
        }
      );
      const txtFile = fs.readdirSync(tmpOutDir).find((f) => f.endsWith(".txt"));
      if (txtFile) {
        const text = readPlainTextFile(path.join(tmpOutDir, txtFile));
        if (text.length >= 20) return text;
      }
    } catch {
      // soffice not installed
    }

    // 2. On Windows, try Word COM automation if Microsoft Word is installed (read-only, hidden)
    if (process.platform === "win32") {
      const outTxt = path.join(tmpOutDir, "extracted.txt");
      const psScript = [
        "$ErrorActionPreference = 'Stop'",
        "$word = New-Object -ComObject Word.Application",
        "$word.Visible = $false",
        "$word.DisplayAlerts = 0",
        "try {",
        "  $doc = $word.Documents.Open($args[0], $false, $true)",
        "  $text = $doc.Content.Text",
        "  [System.IO.File]::WriteAllText($args[1], $text, [System.Text.UTF8Encoding]::new($false))",
        "  $doc.Close($false)",
        "} finally {",
        "  $word.Quit()",
        "}",
      ].join("; ");
      try {
        execFileSync(
          "powershell.exe",
          ["-NoProfile", "-NonInteractive", "-Command", psScript, docPath, outTxt],
          {
            timeout: 30_000,
            windowsHide: true,
            stdio: ["ignore", "ignore", "ignore"],
          }
        );
        if (fs.existsSync(outTxt)) {
          const text = readPlainTextFile(outTxt);
          if (text.length >= 20) return text;
        }
      } catch {
        // Word COM not available
      }
    }

    return null;
  } finally {
    try {
      fs.rmSync(tmpOutDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }
}

// ============================================================================
// MAIN INGESTION PIPELINE (STAGE INSIDE WORKSPACE + INJECT INTO PROMPT)
// ============================================================================

interface ExtractedSingleResult {
  kind: IngestedDocument["kind"];
  extractedText?: string;
  extractor: string;
  warning?: string;
}

function extractDocumentContent(
  config: ResolvedStudioConfig,
  filePath: string,
  displayFileName: string,
  extRaw?: string
): ExtractedSingleResult {
  const ext = (extRaw || path.extname(displayFileName) || path.extname(filePath)).toLowerCase();

  if (IMAGE_EXT_SET.has(ext)) {
    return { kind: "image", extractor: "staged-image" };
  }

  if (ext === ".pdf") {
    const localPdf = tryExtractPdfTextLocally(config, filePath);
    if (localPdf) {
      return {
        kind: "pdf",
        extractedText: localPdf.text,
        extractor: localPdf.extractor,
      };
    }
    return {
      kind: "pdf",
      extractor: "staged-pdf",
      warning: `PDF "${displayFileName}" sẽ được đưa vào workspace để Antigravity đọc đa phương thức trực tiếp.`,
    };
  }

  let extractedText: string | undefined;
  let extractor = "plain-text";

  if (ext === ".docx") {
    extractedText = extractDocxText(filePath);
    extractor = "docx-xml";
  } else if (ext === ".pptx") {
    extractedText = extractPptxText(filePath);
    extractor = "pptx-xml";
  } else if (ext === ".xlsx") {
    extractedText = extractXlsxText(filePath);
    extractor = "xlsx-xml";
  } else if (ext === ".odt" || ext === ".odp") {
    extractedText = extractOdtText(filePath);
    extractor = "odt-xml";
  } else if (ext === ".html" || ext === ".htm") {
    extractedText = extractHtmlText(filePath);
    extractor = "html-text";
  } else if (ext === ".rtf") {
    extractedText = extractRtfText(filePath);
    extractor = "rtf-text";
  } else if (ext === ".doc") {
    const legacy = tryExtractLegacyDocText(config, filePath);
    if (!legacy) {
      throw new Error(
        `Tệp Word định dạng cũ ".doc" (${displayFileName}) không thể đọc trực tiếp khi máy chưa có LibreOffice/Word COM. Hãy mở bằng Word rồi Save As sang ".docx" hoặc ".pdf".`
      );
    }
    extractedText = legacy;
    extractor = "legacy-doc";
  } else if (PLAIN_TEXT_EXT_SET.has(ext) || !ext) {
    extractedText = readPlainTextFile(filePath);
    extractor = "plain-text";
  } else {
    const probe = fs.readFileSync(filePath).subarray(0, 1024);
    if (probe.includes(0)) {
      throw new Error(
        `Định dạng tệp "${ext}" (${displayFileName}) là tệp nhị phân chưa được hỗ trợ trích xuất tự động. Hãy chuyển sang .docx, .pdf, .pptx, .xlsx, .md hoặc .txt.`
      );
    }
    extractedText = readPlainTextFile(filePath);
    extractor = "plain-text";
  }

  if (!extractedText || extractedText.trim().length === 0) {
    throw new Error(
      `Tệp "${displayFileName}" không chứa nội dung văn bản nào đọc được (có thể tệp rỗng hoặc chỉ chứa ảnh scan).`
    );
  }

  return { kind: "text", extractedText, extractor };
}

/**
 * Validates and probes an uploaded document right after upload so the Web UI
 * can immediately show extracted character counts or surface format errors.
 */
export function probeUploadedDocument(
  config: ResolvedStudioConfig,
  savedPath: string,
  originalFilename: string
): UploadedDocMeta {
  const ext = path.extname(originalFilename || savedPath).toLowerCase();
  const stat = fs.statSync(savedPath);
  const sizeKb = Math.max(1, Math.round(stat.size / 1024));
  const res = extractDocumentContent(config, savedPath, originalFilename, ext);
  return {
    id: path.basename(savedPath),
    filename: originalFilename,
    ext,
    kind: res.kind,
    sizeKb,
    charCount: res.extractedText ? res.extractedText.length : 0,
    extractor: res.extractor,
    warning: res.warning,
  };
}

export function ingestReferencedDocuments(
  config: ResolvedStudioConfig,
  rawText: string,
  options: {
    /** Staging directory MUST be inside config.workspaceRoot so agy CLI can read it without permission prompts */
    stagingDir: string;
    attachedDocs?: UploadedDocRef[];
    inlineCharBudget?: number;
    /** If true, throw immediately when an explicitly referenced local file does not exist or cannot be extracted */
    strict?: boolean;
  }
): DocumentIngestionResult {
  const detected = detectLocalFilePaths(rawText);
  const uploadedRefs = Array.isArray(options.attachedDocs) ? options.attachedDocs : [];

  if (detected.length === 0 && uploadedRefs.length === 0) {
    return {
      sanitizedText: rawText,
      promptContextBlock: "",
      documents: [],
      missingPaths: [],
      warnings: [],
    };
  }

  const inlineBudget = options.inlineCharBudget ?? 28_000;
  const documents: IngestedDocument[] = [];
  const missingPaths: string[] = [];
  const warnings: string[] = [];
  let sanitizedText = rawText;

  interface CandidateItem {
    sourcePath: string;
    displayFileName: string;
    ext: string;
    rawMatch?: string;
  }
  const candidates: CandidateItem[] = [];
  const seenResolved = new Set<string>();

  for (const ref of uploadedRefs) {
    const resolved = resolveUploadedDocumentPath(config, ref.id);
    if (!resolved) {
      missingPaths.push(ref.filename || ref.id);
      continue;
    }
    const key = process.platform === "win32" ? resolved.toLowerCase() : resolved;
    if (seenResolved.has(key)) continue;
    seenResolved.add(key);
    const displayFileName = path.basename(ref.filename || resolved);
    candidates.push({
      sourcePath: resolved,
      displayFileName,
      ext: path.extname(displayFileName || resolved).toLowerCase(),
    });
  }

  for (const item of detected) {
    if (!item.exists) {
      missingPaths.push(item.resolvedPath);
      continue;
    }
    const key = process.platform === "win32" ? item.resolvedPath.toLowerCase() : item.resolvedPath;
    if (seenResolved.has(key)) continue;
    seenResolved.add(key);
    candidates.push({
      sourcePath: item.resolvedPath,
      displayFileName: path.basename(item.resolvedPath),
      ext: item.ext,
      rawMatch: item.rawMatch,
    });
  }

  if (candidates.length > 0) {
    fs.mkdirSync(options.stagingDir, { recursive: true });
  }

  for (let i = 0; i < candidates.length; i++) {
    const item = candidates[i];
    const fileName = item.displayFileName;
    const stem = localSlug(path.basename(fileName, item.ext));
    const prefix = candidates.length > 1 ? `${String(i + 1).padStart(2, "0")}-` : "";

    let extracted: ExtractedSingleResult;
    try {
      extracted = extractDocumentContent(config, item.sourcePath, fileName, item.ext);
    } catch (err) {
      const msg = (err as Error).message;
      if (options.strict) throw new Error(msg);
      warnings.push(msg);
      continue;
    }

    const { kind, extractedText, extractor } = extracted;
    let workspaceRelPath = "";
    let stagedBinaryRelPath: string | undefined;

    if (kind === "image") {
      const dest = path.join(options.stagingDir, `${prefix}${stem}${item.ext}`);
      fs.copyFileSync(item.sourcePath, dest);
      workspaceRelPath = toWorkspaceRelPosix(config.workspaceRoot, dest);
      stagedBinaryRelPath = workspaceRelPath;
    } else if (kind === "pdf") {
      const destPdf = path.join(options.stagingDir, `${prefix}${stem}.pdf`);
      fs.copyFileSync(item.sourcePath, destPdf);
      stagedBinaryRelPath = toWorkspaceRelPosix(config.workspaceRoot, destPdf);
      workspaceRelPath = stagedBinaryRelPath;

      if (extractedText) {
        const mdDest = path.join(options.stagingDir, `${prefix}${stem}.extracted.md`);
        fs.writeFileSync(
          mdDest,
          `# Nội dung trích xuất từ: ${fileName}\n\n${extractedText}\n`,
          "utf8"
        );
        workspaceRelPath = toWorkspaceRelPosix(config.workspaceRoot, mdDest);
      } else {
        warnings.push(
          `PDF "${fileName}" đã được chép vào workspace (${stagedBinaryRelPath}) để Antigravity đọc trực tiếp.`
        );
      }
    } else {
      const mdDest = path.join(options.stagingDir, `${prefix}${stem}.extracted.md`);
      fs.writeFileSync(
        mdDest,
        `# Nội dung trích xuất từ: ${fileName}\n\n${extractedText}\n`,
        "utf8"
      );
      workspaceRelPath = toWorkspaceRelPosix(config.workspaceRoot, mdDest);
    }

    const charCount = extractedText ? extractedText.length : 0;
    const perDocBudget = Math.max(4000, Math.floor(inlineBudget / Math.max(1, candidates.length)));
    const truncatedInPrompt = charCount > perDocBudget;

    documents.push({
      originalPath: item.sourcePath,
      fileName,
      ext: item.ext,
      kind,
      workspaceRelPath,
      stagedBinaryRelPath,
      extractedText,
      charCount,
      truncatedInPrompt,
      extractor,
    });

    if (item.rawMatch) {
      // Replace raw out-of-workspace path in the prompt so AI NEVER attempts read_file outside workspace!
      const replacementLabel =
        kind === "text"
          ? `tài liệu "${fileName}" (nội dung đã được trích xuất sẵn bên dưới và lưu tại \`${workspaceRelPath}\`)`
          : kind === "pdf"
            ? extractedText
              ? `tài liệu PDF "${fileName}" (đã trích xuất bên dưới, bản PDF trong workspace tại \`${stagedBinaryRelPath}\`)`
              : `tài liệu PDF "${fileName}" (đã chép vào workspace tại \`${stagedBinaryRelPath}\` — hãy dùng \`read_file\` đọc file này)`
            : `hình ảnh "${fileName}" (đã chép vào workspace tại \`${workspaceRelPath}\` — hãy dùng \`read_file\` xem file này)`;

      sanitizedText = sanitizedText.split(item.rawMatch).join(replacementLabel);
    }
  }

  if (options.strict && missingPaths.length > 0 && documents.length === 0) {
    throw new Error(
      `Không tìm thấy tệp tài liệu: ${missingPaths.join(", ")}. Hãy kiểm tra lại đường dẫn hoặc tải tệp lên lại.`
    );
  }

  if (documents.length === 0) {
    return {
      sanitizedText,
      promptContextBlock: "",
      documents,
      missingPaths,
      warnings,
    };
  }

  const blockLines: string[] = [
    `## Tài liệu nguồn đính kèm (ĐÃ TRÍCH XUẤT & ĐƯA SẴN VÀO WORKSPACE)`,
    `- **QUAN TRỌNG:** Hệ thống Local Agent đã tự động đọc và trích xuất nội dung từ tệp tài liệu người dùng cung cấp vào trong workspace. **TUYỆT ĐỐI KHÔNG gọi \`read_file\` ra đường dẫn gốc ngoài workspace** (sẽ bị từ chối quyền trong chế độ tự động).`,
  ];

  const perDocBudget = Math.max(4000, Math.floor(inlineBudget / documents.length));

  for (const doc of documents) {
    blockLines.push(``);
    blockLines.push(`### Tài liệu: ${doc.fileName}`);
    blockLines.push(`- **Bản lưu trong workspace:** \`${doc.workspaceRelPath}\``);
    if (doc.stagedBinaryRelPath && doc.stagedBinaryRelPath !== doc.workspaceRelPath) {
      blockLines.push(`- **Bản gốc trong workspace:** \`${doc.stagedBinaryRelPath}\``);
    }

    if (doc.extractedText) {
      const snippet = doc.truncatedInPrompt
        ? `${doc.extractedText.slice(0, perDocBudget)}\n\n... [Đã rút gọn ${doc.charCount - perDocBudget} ký tự còn lại — hãy dùng \`read_file\` đọc tiếp tệp \`${doc.workspaceRelPath}\` trong workspace nếu cần xem toàn bộ chi tiết] ...`
        : doc.extractedText;

      blockLines.push(
        `- **Độ dài văn bản trích xuất:** ${doc.charCount.toLocaleString("en-US")} ký tự (${doc.extractor})`,
        ``,
        `\`\`\`markdown`,
        snippet,
        `\`\`\``
      );
    } else if (doc.kind === "pdf") {
      blockLines.push(
        `- **Cách đọc:** Hãy dùng \`read_file\` mở trực tiếp tệp \`${doc.stagedBinaryRelPath}\` (nằm ngay trong workspace) để đọc toàn bộ nội dung PDF này trước khi viết kịch bản.`
      );
    } else if (doc.kind === "image") {
      blockLines.push(
        `- **Cách xem:** Hãy dùng \`read_file\` mở trực tiếp hình ảnh \`${doc.workspaceRelPath}\` (nằm ngay trong workspace) để xem nội dung trước khi thiết kế.`
      );
    }
  }

  return {
    sanitizedText,
    promptContextBlock: blockLines.join("\n"),
    documents,
    missingPaths,
    warnings,
  };
}
