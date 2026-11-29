import { z } from "zod";

export const ASPECT_RATIOS = ["9:16", "16:9", "1:1"] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export const ASPECT_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
};

export const THEME_NAMES = [
  "warm-folk",
  "night-mystery",
  "sunburst-amber",
  "forest-highland",
  "royal-finale",
  "paper-editorial",
  "ocean-breeze",
  "heat-coral",
  "tech-mint",
  "cyber-navy",
  "cyber-alert",
  "lab-blueprint",
] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const BACKGROUND_TYPES = [
  "sunburst",
  "terraced-hills",
  "night-hill",
  "forest",
  "paper-grid",
  "solid-gradient",
  "cyber-grid",
] as const;
export type BackgroundType = (typeof BACKGROUND_TYPES)[number];

export const ICON_NAMES = [
  "pin",
  "clock",
  "star",
  "heart",
  "trophy",
  "ruler",
  "flame",
  "snowflake",
  "sun",
  "moon",
  "book",
  "lightbulb",
  "sparkles",
  "question",
  "check",
  "warning",
  "compass",
  "globe",
  "coffee",
  "bolt",
  "shield",
  "chart",
  "leaf",
  "arrow-right",
] as const;
export type IconName = (typeof ICON_NAMES)[number];

export const VIDEO_MODES = [
  "2d-svg",
  "ai-storybook",
  "3d-motion",
  "broll-footage",
  "25d-lottie",
] as const;
export type VideoMode = (typeof VIDEO_MODES)[number];

export const SCENE_TYPES = [
  "intro-hook",
  "title-hero",
  "narrative",
  "timeline-flow",
  "split-compare",
  "showcase-swatches",
  "milestone-trophy",
  "outro-poll",
  "media-story",
  "scene-3d",
  "parallax-25d",
] as const;
export type SceneType = (typeof SCENE_TYPES)[number];

export const MEDIA_KINDS = ["image", "video", "lottie"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

export const MEDIA_MOTIONS = [
  "zoom-in",
  "zoom-out",
  "pan-left",
  "pan-right",
  "pan-up",
  "drift",
  "static",
] as const;
export type MediaMotion = (typeof MEDIA_MOTIONS)[number];

export const MEDIA_OVERLAYS = [
  "vignette",
  "warm-dust",
  "film-grain",
  "light-leak",
  "none",
] as const;
export type MediaOverlay = (typeof MEDIA_OVERLAYS)[number];

export const MEDIA_LAYOUTS = [
  "fullscreen",
  "framed",
  "phone-frame",
  "browser-frame",
  "split-top",
] as const;
export type MediaLayout = (typeof MEDIA_LAYOUTS)[number];

export const STAGE_3D_PRESETS = [
  "bar-chart-3d",
  "globe-network-3d",
  "floating-cards-3d",
  "solar-orbit-3d",
  "cube-matrix-3d",
  "isometric-blocks-3d",
  "dna-helix-3d",
  "product-showcase-3d",
  "timeline-3d",
  "radar-pulse-3d",
] as const;
export type Stage3DPreset = (typeof STAGE_3D_PRESETS)[number];

export const CAMERA_3D_MOTIONS = [
  "orbit",
  "dolly-in",
  "crane-up",
  "pendulum",
  "static",
] as const;
export type Camera3DMotion = (typeof CAMERA_3D_MOTIONS)[number];

export const MOTION_25D_VARIANTS = [
  "flip-cards",
  "tilt-deck",
  "parallax-layers",
  "kinetic-3d",
] as const;
export type Motion25DVariant = (typeof MOTION_25D_VARIANTS)[number];

export const BUILTIN_LOTTIE_PRESETS = [
  "sparkles",
  "pulse-rings",
  "orbit-dots",
  "check-burst",
  "wave-bars",
  "arrow-up",
  "flame-glow",
  "loading-rings",
] as const;
export type BuiltinLottiePreset = (typeof BUILTIN_LOTTIE_PRESETS)[number];

export const VIENEU_VOICES = [
  "Hải Đăng",
  "Ngọc Huyền",
  "Mai Anh",
  "Thùy Dung",
  "Trúc Ly",
  "Thiện Minh",
  "Thiền Tâm Đức",
  "Quang Sơn",
  "Ngọc Trân",
  "Adam bựa",
] as const;
export type VieNeuVoice = (typeof VIENEU_VOICES)[number];

export const BGM_PRESETS = [
  "chill",
  "lofi-warm",
  "upbeat",
  "editorial",
  "mystery",
  "epic",
  "none",
] as const;
export type BgmPreset = (typeof BGM_PRESETS)[number];

export const SFX_PRESETS = [
  "whoosh",
  "pop",
  "chime",
  "ding",
  "stamp",
  "riser",
  "tick",
  "none",
] as const;
export type SfxPreset = (typeof SFX_PRESETS)[number];

export const FONT_PRESETS = [
  "folk-rounded",
  "editorial-serif",
  "tech-mono",
  "bold-poster",
  "modern-clean",
] as const;
export type FontPreset = (typeof FONT_PRESETS)[number];

const PillSchema = z.object({
  text: z.string().min(1),
  icon: z.enum(ICON_NAMES).optional(),
});

const StampSchema = z.object({
  text: z.string().min(1),
  color: z.string().optional(),
});

const StatItemSchema = z.object({
  label: z.string().min(1),
  value: z.string().optional(),
  icon: z.enum(ICON_NAMES).optional(),
});

const FlowSchema = z.object({
  badge: z.string().optional(),
  items: z.array(z.string().min(1)).min(2).max(5),
  caption: z.string().optional(),
});

const CompareSideSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  badge: z.string().optional(),
  icon: z.enum(ICON_NAMES).optional(),
  tone: z.enum(["good", "warn", "cool", "warm"]).optional(),
  illustration: z.string().optional(),
});

const SwatchItemSchema = z.object({
  label: z.string().min(1),
  color: z.string().min(1),
  tag: z.string().optional(),
  variant: z.string().optional(),
});

const TrophySchema = z.object({
  year: z.string().optional(),
  rank: z.string().optional(),
  badge: z.string().optional(),
});

const PollOptionSchema = z.object({
  label: z.string().min(1),
  illustration: z.string().optional(),
  color: z.string().optional(),
});

export const SceneMediaSchema = z.object({
  kind: z.enum(MEDIA_KINDS).default("image"),
  src: z.string().optional(),
  prompt: z.string().optional(),
  stockQuery: z.string().optional(),
  artStyle: z.string().optional(),
  motion: z.enum(MEDIA_MOTIONS).optional(),
  overlay: z.enum(MEDIA_OVERLAYS).optional(),
  layout: z.enum(MEDIA_LAYOUTS).optional(),
  fit: z.enum(["cover", "contain"]).optional(),
  dim: z.number().min(0).max(0.85).optional(),
  startFromSec: z.number().min(0).optional(),
  playbackRate: z.number().min(0.25).max(4).optional(),
  muted: z.boolean().optional(),
  volume: z.number().min(0).max(1).optional(),
  loop: z.boolean().optional(),
});
export type SceneMediaSpec = z.infer<typeof SceneMediaSchema>;

export const Scene3DItemSchema = z.object({
  label: z.string().min(1),
  value: z.number().optional(),
  color: z.string().optional(),
});

export const Scene3DSchema = z.object({
  preset: z.enum(STAGE_3D_PRESETS).default("cube-matrix-3d"),
  cameraMotion: z.enum(CAMERA_3D_MOTIONS).optional(),
  accentColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  wireframe: z.boolean().optional(),
  speed: z.number().min(0.2).max(3).optional(),
  items: z.array(Scene3DItemSchema).optional(),
});
export type Scene3DSpec = z.infer<typeof Scene3DSchema>;

export const Motion25DCardSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  backTitle: z.string().optional(),
  backText: z.string().optional(),
  badge: z.string().optional(),
  color: z.string().optional(),
  icon: z.enum(ICON_NAMES).optional(),
});

export const Motion25DSchema = z.object({
  variant: z.enum(MOTION_25D_VARIANTS).default("tilt-deck"),
  cards: z.array(Motion25DCardSchema).optional(),
  lottie: z.string().optional(),
  tiltIntensity: z.number().min(0).max(2).optional(),
});
export type Motion25DSpec = z.infer<typeof Motion25DSchema>;

export const SceneSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/i, "Scene id must be alphanumeric/hyphens"),
  type: z.enum(SCENE_TYPES),
  narration: z.string().min(1),
  subtitle: z.union([z.string(), z.array(z.string())]).optional(),
  theme: z.enum(THEME_NAMES).optional(),
  background: z.enum(BACKGROUND_TYPES).optional(),
  pill: PillSchema.optional(),
  stamp: StampSchema.optional(),
  heading: z.string().optional(),
  subheading: z.string().optional(),
  illustration: z.string().optional(),
  illustrationProps: z.record(z.unknown()).optional(),
  media: SceneMediaSchema.optional(),
  scene3d: Scene3DSchema.optional(),
  motion25d: Motion25DSchema.optional(),
  stats: z.array(StatItemSchema).optional(),
  flow: FlowSchema.optional(),
  compare: z
    .object({
      left: CompareSideSchema,
      right: CompareSideSchema,
    })
    .optional(),
  swatches: z.array(SwatchItemSchema).optional(),
  trophy: TrophySchema.optional(),
  poll: z
    .object({
      question: z.string().optional(),
      optionA: PollOptionSchema,
      optionB: PollOptionSchema,
    })
    .optional(),
  voice: z.string().optional(),
  sfx: z.enum(SFX_PRESETS).optional(),
  durationOverrideSec: z.number().positive().optional(),
  paddingSec: z.number().min(0).max(5).optional(),
  showHouse: z.boolean().optional(),
});

export type SceneSpec = z.infer<typeof SceneSpecSchema>;

export const StoryboardSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/i),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  channelName: z.string().optional(),
  videoMode: z.enum(VIDEO_MODES).optional(),
  artStyle: z.string().optional(),
  aspect: z.enum(ASPECT_RATIOS).default("9:16"),
  fps: z.number().int().positive().default(30),
  voice: z.string().optional(),
  refAudioPath: z.string().nullable().optional(),
  defaultTheme: z.enum(THEME_NAMES).default("warm-folk"),
  fontPreset: z.enum(FONT_PRESETS).optional(),
  styleGuide: z.string().optional(),
  bgm: z
    .object({
      file: z.string().optional(),
      preset: z.enum(BGM_PRESETS).optional(),
      volume: z.number().min(0).max(1).optional(),
    })
    .optional(),
  sfx: z.boolean().optional(),
  sfxVolume: z.number().min(0).max(1).optional(),
  normalizeLoudness: z.boolean().optional(),
  showProgressBar: z.boolean().default(true),
  showChannelBadge: z.boolean().default(true),
  showSubtitles: z.boolean().optional(),
  scenes: z.array(SceneSpecSchema).min(1),
});

export type Storyboard = z.infer<typeof StoryboardSchema>;

export interface SubtitleCue {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface TimelineSceneEntry {
  id: string;
  audioFile: string | null;
  audioDurationSec: number;
  startFrame: number;
  durationInFrames: number;
  audioDelayFrames: number;
  voice: string;
  subtitleCues: SubtitleCue[];
}

export interface TimelineData {
  slug: string;
  fps: number;
  generatedAt: string;
  totalDurationInFrames: number;
  totalDurationInSec: number;
  scenes: TimelineSceneEntry[];
}

export interface IllustrationRenderProps {
  frame: number;
  fps: number;
  width: number;
  height: number;
  accentColor?: string;
  variant?: string;
  extra?: Record<string, unknown>;
}

export type IllustrationComponent = React.FC<IllustrationRenderProps>;
export type IllustrationMap = Record<string, IllustrationComponent>;
