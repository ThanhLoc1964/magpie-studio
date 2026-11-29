import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  ASPECT_RATIOS,
  BGM_PRESETS,
  FONT_PRESETS,
  THEME_NAMES,
  VIENEU_VOICES,
  type AspectRatio,
} from "../../src/types/storyboard";
import { buildContactSheet, resolveFfmpegBin, runFfmpeg } from "../../scripts/lib/ffmpeg-bin";
import type { ResolvedStudioConfig } from "../../scripts/lib/studio-config";
import { assertSafeId, slugifyVietnamese } from "./store";

export interface VideoProbeMeta {
  width: number;
  height: number;
  durationSec: number;
  aspect: AspectRatio;
}

export interface ExtractedReferenceBundle {
  refId: string;
  refDir: string;
  videoPath: string;
  sheetPath: string;
  sheetUrl: string;
  highlightFrames: string[];
  meta: VideoProbeMeta;
  sourceTitle?: string;
}

export function resolveYtDlpCommand(
  config: ResolvedStudioConfig
): { bin: string; prefixArgs: string[] } | null {
  const venvPy = config.tts.local.pythonExecutable;
  if (fs.existsSync(venvPy)) {
    try {
      execFileSync(venvPy, ["-m", "yt_dlp", "--version"], {
        stdio: "ignore",
        timeout: 5000,
      });
      return { bin: venvPy, prefixArgs: ["-m", "yt_dlp"] };
    } catch {
      // yt_dlp not installed in venv
    }
  }

  try {
    execFileSync("yt-dlp", ["--version"], { stdio: "ignore", timeout: 4000 });
    return { bin: "yt-dlp", prefixArgs: [] };
  } catch {
    return null;
  }
}

/**
 * Probes video dimensions & duration directly via bundled ffmpeg stderr output
 * (zero extra ffprobe dependency needed).
 */
export function probeVideoMeta(
  videoPath: string,
  workspaceRoot: string
): VideoProbeMeta {
  const ffmpeg = resolveFfmpegBin(workspaceRoot);
  let stderr = "";
  try {
    execFileSync(ffmpeg, ["-hide_banner", "-i", videoPath], {
      encoding: "utf8",
      timeout: 15_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    const e = err as { stderr?: string | Buffer };
    stderr = e.stderr ? e.stderr.toString() : "";
  }

  let durationSec = 15;
  const durMatch = stderr.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/);
  if (durMatch) {
    durationSec =
      Number(durMatch[1]) * 3600 +
      Number(durMatch[2]) * 60 +
      Number(durMatch[3]);
  }

  let width = 1080;
  let height = 1920;
  const streamLine = stderr
    .split(/\r?\n/)
    .find((l) => l.includes("Video:"));
  if (streamLine) {
    const resMatch = streamLine.match(/\b(\d{3,5})x(\d{3,5})\b/);
    if (resMatch) {
      width = Number(resMatch[1]);
      height = Number(resMatch[2]);
    }
  }

  let aspect: AspectRatio = "9:16";
  if (width > height * 1.15) aspect = "16:9";
  else if (height > width * 1.15) aspect = "9:16";
  else aspect = "1:1";

  return {
    width,
    height,
    durationSec: Number(Math.max(1, durationSec).toFixed(2)),
    aspect,
  };
}

/**
 * Downloads a reference video from TikTok, YouTube, Facebook, Instagram, etc.
 * using `yt-dlp` cleanly into `<cacheDir>/style-refs/<refId>/` (Drive D).
 */
export async function downloadReferenceVideo(
  config: ResolvedStudioConfig,
  url: string,
  refDir: string,
  onLog: (chunk: string) => void
): Promise<{ videoPath: string; sourceTitle?: string }> {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error("Link video phải bắt đầu bằng http:// hoặc https://");
  }

  const ytdlp = resolveYtDlpCommand(config);
  if (!ytdlp) {
    throw new Error(
      'Chưa cài đặt `yt-dlp` để tải link TikTok/YouTube/Facebook. Hãy chạy: uv pip install --python .venv/Scripts/python.exe yt-dlp'
    );
  }

  fs.mkdirSync(refDir, { recursive: true });
  const ffmpegDir = path.dirname(resolveFfmpegBin(config.workspaceRoot));
  const outTemplate = path.join(refDir, "video.%(ext)s");

  const args = [
    ...ytdlp.prefixArgs,
    "--no-playlist",
    "--max-filesize",
    "250M",
    "--no-part",
    "--write-info-json",
    "--merge-output-format",
    "mp4",
    "-f",
    "bv*[ext=mp4][height<=1080]+ba[ext=m4a]/b[ext=mp4]/b",
    "-o",
    outTemplate,
  ];
  if (fs.existsSync(ffmpegDir)) {
    args.push("--ffmpeg-location", ffmpegDir);
  }
  args.push(trimmed);

  onLog(`[Ref Video] Đang tải video mẫu từ: ${trimmed}\n`);

  await new Promise<void>((resolve, reject) => {
    const child = spawn(ytdlp.bin, args, {
      cwd: refDir,
      shell: false,
      windowsHide: true,
      env: { ...process.env, PYTHONUTF8: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let errTail = "";
    child.stdout?.on("data", (b: Buffer) => onLog(b.toString("utf8")));
    child.stderr?.on("data", (b: Buffer) => {
      const text = b.toString("utf8");
      errTail = (errTail + text).slice(-1200);
      onLog(text);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else {
        reject(
          new Error(
            `Không tải được video từ link (exit ${code}). Link có thể bị riêng tư hoặc chặn tải. Bạn có thể tải file MP4 về máy rồi kéo thả vào tab "Tải lên File Video".\n${errTail}`
          )
        );
      }
    });
  });

  const files = fs.readdirSync(refDir);
  const videoFile = files.find((f) =>
    /^video\.(mp4|mov|webm|mkv|m4v)$/i.test(f)
  );
  if (!videoFile) {
    throw new Error("Tải xong nhưng không tìm thấy tệp video hợp lệ trong thư mục tạm.");
  }

  let sourceTitle: string | undefined;
  const infoFile = files.find((f) => f.endsWith(".info.json"));
  if (infoFile) {
    try {
      const info = JSON.parse(
        fs.readFileSync(path.join(refDir, infoFile), "utf8")
      ) as { title?: string };
      if (info.title) sourceTitle = info.title;
    } catch {
      // ignore metadata parse issues
    }
  }

  return { videoPath: path.join(refDir, videoFile), sourceTitle };
}

/**
 * Extracts 16 evenly spaced keyframes + a crisp 4x4 contact sheet (`sheet.jpg`)
 * from any reference video so Antigravity can visually analyze colors, typography,
 * layout, and motion rhythm.
 */
export function extractReferenceKeyframes(
  config: ResolvedStudioConfig,
  refId: string,
  videoPath: string,
  refDir: string,
  onLog: (chunk: string) => void,
  sourceTitle?: string
): ExtractedReferenceBundle {
  onLog(`[Ref Video] Đang phân tích kích thước & thời lượng video mẫu...\n`);
  const meta = probeVideoMeta(videoPath, config.workspaceRoot);
  onLog(
    `[Ref Video] Video: ${meta.width}x${meta.height} (${meta.aspect}), thời lượng ~${meta.durationSec}s\n`
  );

  const framesDir = path.join(refDir, "frames");
  fs.mkdirSync(framesDir, { recursive: true });

  const frameCount = 16;
  const usableDur = Math.max(0.5, meta.durationSec - 0.2);
  const sampleSpan = Math.min(usableDur, 120);
  const framePaths: string[] = [];

  onLog(`[Ref Video] Đang trích xuất ${frameCount} khung hình đại diện...\n`);
  for (let i = 0; i < frameCount; i++) {
    const ratio = i / (frameCount - 1);
    const ts = Math.max(0, Math.min(usableDur, ratio * sampleSpan));
    const outFrame = path.join(
      framesDir,
      `f_${String(i + 1).padStart(2, "0")}.jpg`
    );
    try {
      runFfmpeg(
        [
          "-y",
          "-hide_banner",
          "-loglevel",
          "error",
          "-ss",
          ts.toFixed(3),
          "-i",
          videoPath,
          "-frames:v",
          "1",
          "-vf",
          meta.aspect === "16:9" ? "scale=960:-2" : "scale=640:-2",
          "-q:v",
          "3",
          outFrame,
        ],
        { workspaceRoot: config.workspaceRoot, timeoutMs: 30_000 }
      );
      if (fs.existsSync(outFrame)) framePaths.push(outFrame);
    } catch {
      // skip edge timestamp if ffmpeg returns empty
    }
  }

  if (framePaths.length === 0) {
    throw new Error("Không trích xuất được khung hình nào từ video mẫu.");
  }

  const sheetPath = path.join(refDir, "sheet.jpg");
  buildContactSheet(framePaths, sheetPath, {
    cols: 4,
    tileWidth: meta.aspect === "16:9" ? 420 : 280,
    workspaceRoot: config.workspaceRoot,
  });
  onLog(`[Ref Video] Đã ghép bảng lưới 4x4: ${sheetPath}\n`);

  const pickIndices = [0, 4, 9, Math.min(13, framePaths.length - 1)];
  const highlightFrames = Array.from(
    new Set(pickIndices.map((idx) => framePaths[idx]).filter(Boolean))
  );

  return {
    refId,
    refDir,
    videoPath,
    sheetPath,
    sheetUrl: `/media/style-refs/${encodeURIComponent(refId)}/sheet.jpg`,
    highlightFrames,
    meta,
    sourceTitle,
  };
}

export function buildStyleFromVideoPrompt(params: {
  bundle: ExtractedReferenceBundle;
  notes?: string;
  suggestedId?: string;
  sourceLabel: string;
}): string {
  const { bundle, notes, suggestedId, sourceLabel } = params;
  const fallbackBase = suggestedId || bundle.sourceTitle || notes || `style-ref-${bundle.refId.slice(-5)}`;
  const idHint = suggestedId
    ? assertSafeId(slugifyVietnamese(suggestedId), "Style ID")
    : slugifyVietnamese(fallbackBase).slice(0, 36);

  const lines = [
    `Hãy phân tích hình ảnh từ **video mẫu tham chiếu** và tạo ra một **Mẫu Phong Cách Video (Style Guide)** mới lưu vào \`styles/${idHint}.md\` theo đúng khuôn \`styles/STYLE-GUIDE-SPEC.md\`.`,
    ``,
    `## 1. Tài liệu hình ảnh trích xuất từ video mẫu (${sourceLabel})`,
    `- **Thông số gốc:** ${bundle.meta.width}×${bundle.meta.height} (tỷ lệ \`${bundle.meta.aspect}\`), thời lượng ~${bundle.meta.durationSec} giây.`,
    `- **Ảnh lưới 4×4 (16 khung theo thời gian):** \`${bundle.sheetPath}\``,
    `- **Các khung hình độ phân giải cao để soi kỹ font, màu & viền:**`,
    ...bundle.highlightFrames.map((f) => `  - \`${f}\``),
    ``,
    `## 2. Yêu cầu phân tích bắt buộc`,
    `1. **Dùng \`read_file\` mở xem trực tiếp ảnh \`${bundle.sheetPath}\` và ít nhất 2 khung độ phân giải cao ở trên** trước khi viết bất kỳ dòng nào.`,
    `2. Đọc \`styles/STYLE-GUIDE-SPEC.md\` và 1 mẫu có sẵn (ví dụ \`styles/warm-folk-2d.md\`) để khớp cấu trúc 100%.`,
    `3. Trích xuất **DNA phong cách thị giác** bằng số đo cụ thể từ các khung hình nhìn thấy:`,
    `   - Bảng màu thực tế (mã hex ước lượng cho nền, chữ chính, màu nhấn, thẻ/khung phụ đề).`,
    `   - Kiểu chữ, độ đậm, viền/bóng chữ, cách bố trí tiêu đề & phụ đề theo % khung hình.`,
    `   - Chất liệu nền, kiểu minh họa / đồ họa (2D phẳng, nét dày, lưới kỹ thuật, giấy, tối giản, poster...), cách chuyển cảnh và nhịp cắt giữa 16 khung.`,
    `   - Gợi ý không khí âm thanh & giọng đọc phù hợp nhất.`,
    `4. Chọn giá trị hợp lệ gần nhất cho YAML frontmatter:`,
    `   - \`defaultTheme\`: một trong [${THEME_NAMES.join(", ")}]`,
    `   - \`fontPreset\`: một trong [${FONT_PRESETS.join(", ")}]`,
    `   - \`bgmPreset\`: một trong [${BGM_PRESETS.join(", ")}]`,
    `   - \`defaultVoice\`: một trong [${VIENEU_VOICES.join(", ")}]`,
    `   - \`aspect\`: \`"${bundle.meta.aspect}"\` (một trong [${ASPECT_RATIOS.join(", ")}])`,
    `   *(Lưu ý: Nếu bảng màu của video mẫu đặc trưng hơn theme mặc định, hãy ghi rõ bảng mã hex tùy chỉnh & chỉ dẫn SVG/CSS ngay trong mục "Bảng màu & Minh họa" của file style để AI áp dụng sát nhất khi dựng video mới.)*`,
    `5. **QUY TẮC BẢN QUYỀN TUYỆT ĐỐI:** Tách hoàn toàn **phong cách** khỏi **nội dung gốc**. KHÔNG sao chép tên thương hiệu, logo, tên kênh, handle hay câu chữ cụ thể của video tham chiếu vào file style — chỉ mô tả phong cách tái sử dụng được cho mọi chủ đề tiếng Việt.`,
  ];

  if (notes?.trim()) {
    lines.push(``, `## 3. Ghi chú bổ sung của người dùng`, notes.trim());
  }

  lines.push(
    ``,
    `- **LƯU Ý:** KHÔNG chạy bất kỳ lệnh terminal/shell nào — chỉ dùng công cụ đọc file ảnh/tài liệu và ghi file \`styles/${idHint}.md\`.`,
    `Sau khi ghi xong \`styles/${idHint}.md\`, hãy tóm tắt ngắn gọn tên file, bảng màu chính và điểm đặc trưng nhất đã rút ra từ video mẫu.`
  );

  return lines.join("\n");
}
