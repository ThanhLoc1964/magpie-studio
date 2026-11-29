import fs from "node:fs";
import path from "node:path";
import { loadStudioConfig } from "./lib/studio-config";
import { ensureActiveProjectFiles, getProjectPaths } from "./lib/project-io";

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  let aspect: "9:16" | "16:9" | "1:1" | undefined;
  let voice: string | undefined;
  let title: string | undefined;

  for (const a of args) {
    if (a.startsWith("--aspect=")) {
      aspect = a.slice(9) as "9:16" | "16:9" | "1:1";
    } else if (a.startsWith("--voice=")) {
      voice = a.slice(8);
    } else if (a.startsWith("--title=")) {
      title = a.slice(8);
    } else if (!a.startsWith("--") && !slug) {
      slug = a.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    }
  }
  return { slug, aspect, voice, title };
}

function main() {
  const config = loadStudioConfig();
  const { slug, aspect, voice, title } = parseArgs(process.argv);

  if (!slug) {
    console.error('Usage: npm run video:new -- <project-slug> [--aspect=9:16|16:9|1:1] [--voice="Hải Đăng"]');
    process.exit(1);
  }

  const p = getProjectPaths(config, slug);
  if (fs.existsSync(p.storyboardPath)) {
    console.error(`Project already exists at: ${p.projectDir}`);
    process.exit(1);
  }

  fs.mkdirSync(p.audioDir, { recursive: true });
  fs.mkdirSync(p.previewsDir, { recursive: true });

  const storyboard = {
    slug,
    title: title || `Video ${slug}`,
    subtitle: "Giải thích nhanh bằng hoạt hình 2D",
    channelName: config.branding.channelName,
    aspect: aspect || config.branding.defaultAspect,
    fps: config.render.fps,
    voice: voice || config.tts.defaultVoice,
    defaultTheme: config.branding.defaultTheme,
    showProgressBar: config.branding.showProgressBar,
    showChannelBadge: config.branding.showChannelBadge,
    scenes: [
      {
        id: "s01-hook",
        type: "intro-hook",
        theme: "night-mystery",
        background: "night-hill",
        heading: "Có thể bạn chưa biết!",
        illustration: "mystery",
        narration: "Có thể bạn chưa biết một sự thật cực kỳ thú vị đang chờ chúng ta khám phá hôm nay.",
      },
      {
        id: "s02-title",
        type: "title-hero",
        theme: "sunburst-amber",
        background: "sunburst",
        heading: title || "CHỦ ĐỀ MỚI",
        subheading: "Tóm tắt dễ hiểu trong 60 giây",
        illustration: "mainHero",
        narration: "Chào mừng bạn đến với tập hôm nay! Hãy cùng tìm hiểu ngắn gọn và dễ nhớ nhất nhé.",
      },
      {
        id: "s03-context",
        type: "narrative",
        theme: "warm-folk",
        background: "terraced-hills",
        pill: { text: "Bối cảnh · Nguồn gốc", icon: "pin" },
        illustration: "mainHero",
        narration: "Đây là phần nội dung chính đầu tiên được tóm tắt từ tài liệu của bạn.",
      },
      {
        id: "s04-outro",
        type: "outro-poll",
        theme: "royal-finale",
        background: "sunburst",
        poll: {
          question: "Tập sau bạn muốn xem gì?",
          optionA: { label: "Chủ đề A", color: "#F59E0B" },
          optionB: { label: "Chủ đề B", color: "#38BDF8" },
        },
        narration: "Tập sau bạn muốn mình làm về chủ đề A hay chủ đề B? Bình luận bên dưới nhé!",
      },
    ],
  };

  const illustrationsTemplate = `import React from "react";
import type { IllustrationMap, IllustrationRenderProps } from "../../src/types/storyboard";
import { floatY, gentleTilt } from "../../src/lib/motion";

const INK = "#2C1E14";

/**
 * Custom 2D flat-vector cartoon illustration for "${slug}".
 * Keep outlines thick (6-7px in 420x420 viewBox), warm flat fills, and subtle motion.
 */
const MainHero: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#E86A33",
}) => {
  const dy = floatY(frame, fps, 9, 2.6);
  const tilt = gentleTilt(frame, fps, 2.5, 3.0);

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="364" rx="110" ry="20" fill="rgba(0,0,0,0.16)" />
      <g transform={\`translate(210, \${210 + dy}) rotate(\${tilt}) translate(-210, -210)\`}>
        <rect
          x="95"
          y="95"
          width="230"
          height="230"
          rx="48"
          fill={accentColor}
          stroke={INK}
          strokeWidth="7"
        />
        <circle cx="170" cy="190" r="12" fill={INK} />
        <circle cx="250" cy="190" r="12" fill={INK} />
        <path
          d="M175 240 Q210 268 245 240"
          fill="none"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export const ILLUSTRATIONS: IllustrationMap = {
  mainHero: MainHero,
};
`;

  fs.writeFileSync(p.storyboardPath, JSON.stringify(storyboard, null, 2), "utf8");
  fs.writeFileSync(p.illustrationsPath, illustrationsTemplate, "utf8");
  ensureActiveProjectFiles(config, slug);

  console.log(`Created new video project: ${p.projectDir}`);
  console.log(`  - Storyboard:    ${path.relative(config.workspaceRoot, p.storyboardPath)}`);
  console.log(`  - Illustrations: ${path.relative(config.workspaceRoot, p.illustrationsPath)}`);
  console.log(`\nNext steps:`);
  console.log(`  1. Edit storyboard.json & illustrations.tsx`);
  console.log(`  2. Run: npm run video:build -- ${slug}`);
}

main();
