import fs from "node:fs";
import type { Storyboard } from "../../src/types/storyboard";
import { BUILT_IN_ILLUSTRATIONS } from "../../src/lib/illustrations/BuiltInIllustrations";
import { getProjectPaths, loadStoryboard } from "./project-io";
import type { ResolvedStudioConfig } from "./studio-config";

export type LintSeverity = "error" | "warn";

export interface LintIssue {
  severity: LintSeverity;
  code:
    | "VIET_DONG_SYMBOL"
    | "UNSAFE_GLYPH"
    | "HEADING_TOO_LONG"
    | "SUBTITLE_LINE_LONG"
    | "NARRATION_PACING"
    | "MISSING_ILLUSTRATION"
    | "SAFE_ZONE_CROWDING"
    | "MISSING_HOOK"
    | "SCAFFOLD_PLACEHOLDER";
  sceneId: string;
  message: string;
}

export interface LintReport {
  slug: string;
  errors: number;
  warnings: number;
  issues: LintIssue[];
}

const UNSAFE_GLYPH_RE = /[▲▼★☆✓✗✕→←↑↓♥♦♣♠◆◇●○]/g;

function extractCustomIllustrationKeys(illustrationsPath: string): Set<string> {
  const keys = new Set<string>();
  if (!fs.existsSync(illustrationsPath)) return keys;
  const src = fs.readFileSync(illustrationsPath, "utf8");
  // Match object property keys inside ILLUSTRATIONS = { ... }
  const blockMatch = src.match(/ILLUSTRATIONS[^=]*=\s*\{([\s\S]*?)\};/);
  const body = blockMatch ? blockMatch[1] : src;
  const keyRe = /(?:"([a-zA-Z0-9_-]+)"|'([a-zA-Z0-9_-]+)'|\b([a-zA-Z0-9_-]+))\s*:/g;
  let m: RegExpExecArray | null;
  while ((m = keyRe.exec(body)) !== null) {
    const k = m[1] || m[2] || m[3];
    if (k && k !== "IllustrationMap") keys.add(k);
  }
  return keys;
}

function collectTextFields(scene: Storyboard["scenes"][number]): Array<{ label: string; text: string }> {
  const fields: Array<{ label: string; text: string }> = [];
  if (scene.heading) fields.push({ label: "heading", text: scene.heading });
  if (scene.subheading) fields.push({ label: "subheading", text: scene.subheading });
  if (scene.pill?.text) fields.push({ label: "pill", text: scene.pill.text });
  if (scene.stamp?.text) fields.push({ label: "stamp", text: scene.stamp.text });
  if (typeof scene.subtitle === "string") {
    fields.push({ label: "subtitle", text: scene.subtitle });
  } else if (Array.isArray(scene.subtitle)) {
    scene.subtitle.forEach((s, i) => fields.push({ label: `subtitle[${i}]`, text: s }));
  }
  scene.stats?.forEach((st, i) => {
    fields.push({ label: `stats[${i}].label`, text: st.label });
    if (st.value) fields.push({ label: `stats[${i}].value`, text: st.value });
  });
  scene.flow?.items.forEach((it, i) => fields.push({ label: `flow.items[${i}]`, text: it }));
  if (scene.compare) {
    fields.push({ label: "compare.left.title", text: scene.compare.left.title });
    fields.push({ label: "compare.right.title", text: scene.compare.right.title });
  }
  if (scene.poll) {
    if (scene.poll.question) fields.push({ label: "poll.question", text: scene.poll.question });
    fields.push({ label: "poll.optionA", text: scene.poll.optionA.label });
    fields.push({ label: "poll.optionB", text: scene.poll.optionB.label });
  }
  scene.motion25d?.cards?.forEach((c, i) => {
    fields.push({ label: `motion25d.cards[${i}].title`, text: c.title });
    if (c.backTitle) fields.push({ label: `motion25d.cards[${i}].backTitle`, text: c.backTitle });
  });
  scene.scene3d?.items?.forEach((it, i) => {
    fields.push({ label: `scene3d.items[${i}].label`, text: it.label });
  });
  return fields;
}

/**
 * Automated Vietnamese typography, pacing, illustration, and 9:16 safe-zone linter.
 */
export function lintProject(
  config: ResolvedStudioConfig,
  slug: string
): LintReport {
  const p = getProjectPaths(config, slug);
  const storyboard = loadStoryboard(config, slug);
  const issues: LintIssue[] = [];

  const builtInKeys = new Set(Object.keys(BUILT_IN_ILLUSTRATIONS));
  const customKeys = extractCustomIllustrationKeys(p.illustrationsPath);
  const knownIllus = new Set([...builtInKeys, ...customKeys]);
  const isVertical = (storyboard.aspect ?? "9:16") === "9:16";

  // Check untouched scaffold placeholder template (prevents rendering blank default template)
  const hasPlaceholderContext = storyboard.scenes.some((s) =>
    s.narration.includes("Đây là phần nội dung chính đầu tiên được tóm tắt từ tài liệu của bạn.")
  );
  const hasPlaceholderTitle = storyboard.scenes.some(
    (s) => (s.heading || "").trim() === "CHỦ ĐỀ MỚI"
  );
  if (hasPlaceholderContext || hasPlaceholderTitle) {
    issues.push({
      severity: "error",
      code: "SCAFFOLD_PLACEHOLDER",
      sceneId: storyboard.scenes[0]?.id || "s01",
      message:
        "Storyboard vẫn đang chứa nội dung khung mẫu mặc định (chưa được biên soạn theo tài liệu/chủ đề người dùng).",
    });
  }

  // Check Scene 1 hook
  const firstScene = storyboard.scenes[0];
  if (
    firstScene &&
    !firstScene.heading &&
    !firstScene.illustration &&
    !firstScene.pill &&
    !firstScene.media &&
    !firstScene.scene3d &&
    !firstScene.motion25d
  ) {
    issues.push({
      severity: "warn",
      code: "MISSING_HOOK",
      sceneId: firstScene.id,
      message: "Cảnh mở đầu nên có heading, pill, media, scene3d hoặc illustration rõ ngay khung đầu tiên (t=0s).",
    });
  }

  for (const scene of storyboard.scenes) {
    const texts = collectTextFields(scene);

    // 1. Vietnamese typography & glyph checks
    for (const f of texts) {
      if (f.text.includes("₫")) {
        issues.push({
          severity: "warn",
          code: "VIET_DONG_SYMBOL",
          sceneId: scene.id,
          message: `Tránh ký hiệu "₫" trong ${f.label} (dễ lỗi font hiển thị) — nên viết "đ" hoặc "VNĐ".`,
        });
      }
      const badGlyphs = f.text.match(UNSAFE_GLYPH_RE);
      if (badGlyphs) {
        issues.push({
          severity: "warn",
          code: "UNSAFE_GLYPH",
          sceneId: scene.id,
          message: `Ký hiệu "${Array.from(new Set(badGlyphs)).join(" ")}" trong ${f.label} dễ bị rớt font hệ thống — nên dùng icon SVG.`,
        });
      }
    }

    // 2. Heading & subtitle length budgets for 9:16 readability
    const maxHeading = isVertical ? 58 : 84;
    if (scene.heading && scene.heading.length > maxHeading) {
      issues.push({
        severity: "warn",
        code: "HEADING_TOO_LONG",
        sceneId: scene.id,
        message: `Heading dài ${scene.heading.length} ký tự (nên ≤ ${maxHeading} để không bị chật khung ${storyboard.aspect}).`,
      });
    }

    const subtitleChunks = Array.isArray(scene.subtitle)
      ? scene.subtitle
      : typeof scene.subtitle === "string"
        ? [scene.subtitle]
        : [];
    for (const chunk of subtitleChunks) {
      if (chunk.length > 90) {
        issues.push({
          severity: "warn",
          code: "SUBTITLE_LINE_LONG",
          sceneId: scene.id,
          message: `Một đoạn phụ đề dài ${chunk.length} ký tự (nên ≤ 90 hoặc tách mảng câu ngắn để tránh tràn vùng an toàn dưới).`,
        });
      }
    }

    // 3. Narration pacing check
    const wordCount = scene.narration.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount > 65) {
      issues.push({
        severity: "warn",
        code: "NARRATION_PACING",
        sceneId: scene.id,
        message: `Lời đọc dài ${wordCount} từ — nên chia nhỏ (< 55 từ/cảnh) để giữ nhịp chuyển cảnh sinh động.`,
      });
    } else if (wordCount < 5) {
      issues.push({
        severity: "warn",
        code: "NARRATION_PACING",
        sceneId: scene.id,
        message: `Lời đọc quá ngắn (${wordCount} từ) — có thể khiến cảnh trôi quá nhanh.`,
      });
    }

    // 4. Illustration key existence check
    const illusRefs: Array<{ where: string; key?: string }> = [
      { where: "illustration", key: scene.illustration },
      { where: "compare.left.illustration", key: scene.compare?.left.illustration },
      { where: "compare.right.illustration", key: scene.compare?.right.illustration },
      { where: "poll.optionA.illustration", key: scene.poll?.optionA.illustration },
      { where: "poll.optionB.illustration", key: scene.poll?.optionB.illustration },
    ];
    for (const ref of illusRefs) {
      if (ref.key && !knownIllus.has(ref.key)) {
        issues.push({
          severity: "error",
          code: "MISSING_ILLUSTRATION",
          sceneId: scene.id,
          message: `Không tìm thấy illustration "${ref.key}" (${ref.where}) trong illustrations.tsx hoặc BuiltInIllustrations.`,
        });
      }
    }

    // 5. Safe-zone crowding check on 9:16 vertical
    if (isVertical) {
      if (scene.stats && scene.stats.length > 3) {
        issues.push({
          severity: "warn",
          code: "SAFE_ZONE_CROWDING",
          sceneId: scene.id,
          message: `Có ${scene.stats.length} thẻ stats trên khung dọc 9:16 — nên giữ ≤ 3 để tránh đè vùng nút/caption dưới 18%.`,
        });
      }
      if (scene.swatches && scene.swatches.length > 4) {
        issues.push({
          severity: "warn",
          code: "SAFE_ZONE_CROWDING",
          sceneId: scene.id,
          message: `Có ${scene.swatches.length} swatches trên khung dọc 9:16 — nên giữ ≤ 4 để bố cục thoáng.`,
        });
      }
    }
  }

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warn").length;
  return { slug, errors, warnings, issues };
}

export function formatLintReport(report: LintReport): string {
  if (report.issues.length === 0) {
    return `[QA] "${report.slug}": PASS (0 errors, 0 warnings)`;
  }
  const lines = [
    `[QA] "${report.slug}": ${report.errors} error(s), ${report.warnings} warning(s)`,
  ];
  for (const issue of report.issues) {
    const tag = issue.severity === "error" ? "ERROR" : "WARN ";
    lines.push(`  [${tag}] (${issue.sceneId}) ${issue.code}: ${issue.message}`);
  }
  return lines.join("\n");
}
