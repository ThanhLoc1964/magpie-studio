import { loadFont as loadBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadPlayfairDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import type { FontPreset } from "../types/storyboard";

/**
 * Curated Vietnamese-verified font families (all include full `vietnamese` subset).
 */
const beVietnam = loadBeVietnamPro("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

const nunito = loadNunito("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["vietnamese", "latin"],
});

const baloo2 = loadBaloo2("normal", {
  weights: ["600", "700", "800"],
  subsets: ["vietnamese", "latin"],
});

const playfair = loadPlayfairDisplay("normal", {
  weights: ["600", "700", "900"],
  subsets: ["vietnamese", "latin"],
});

const lora = loadLora("normal", {
  weights: ["500", "600", "700"],
  subsets: ["vietnamese", "latin"],
});

const montserrat = loadMontserrat("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["vietnamese", "latin"],
});

const oswald = loadOswald("normal", {
  weights: ["500", "600", "700"],
  subsets: ["vietnamese", "latin"],
});

const jetbrainsMono = loadJetBrainsMono("normal", {
  weights: ["500", "600", "700"],
  subsets: ["vietnamese", "latin"],
});

export interface FontPair {
  body: string;
  display: string;
  mono: string;
}

export const FONT_PRESET_MAP: Record<FontPreset, FontPair> = {
  "folk-rounded": {
    body: `${beVietnam.fontFamily}, "Segoe UI", system-ui, sans-serif`,
    display: `${nunito.fontFamily}, ${beVietnam.fontFamily}, "Segoe UI", sans-serif`,
    mono: `${jetbrainsMono.fontFamily}, monospace`,
  },
  "editorial-serif": {
    body: `${lora.fontFamily}, ${beVietnam.fontFamily}, Georgia, serif`,
    display: `${playfair.fontFamily}, ${lora.fontFamily}, Georgia, serif`,
    mono: `${jetbrainsMono.fontFamily}, monospace`,
  },
  "tech-mono": {
    body: `${beVietnam.fontFamily}, "Segoe UI", system-ui, sans-serif`,
    display: `${montserrat.fontFamily}, ${beVietnam.fontFamily}, sans-serif`,
    mono: `${jetbrainsMono.fontFamily}, monospace`,
  },
  "bold-poster": {
    body: `${beVietnam.fontFamily}, "Segoe UI", system-ui, sans-serif`,
    display: `${oswald.fontFamily}, ${montserrat.fontFamily}, sans-serif`,
    mono: `${jetbrainsMono.fontFamily}, monospace`,
  },
  "modern-clean": {
    body: `${beVietnam.fontFamily}, "Segoe UI", system-ui, sans-serif`,
    display: `${baloo2.fontFamily}, ${nunito.fontFamily}, sans-serif`,
    mono: `${jetbrainsMono.fontFamily}, monospace`,
  },
};

export function getFontPair(preset: FontPreset = "folk-rounded"): FontPair {
  return FONT_PRESET_MAP[preset] ?? FONT_PRESET_MAP["folk-rounded"];
}

/**
 * Uses CSS custom properties set on StoryboardVideo root so every scene & component
 * automatically picks up `storyboard.fontPreset`, with safe fallback to folk-rounded.
 */
export const FONTS = {
  body: `var(--studio-font-body, ${FONT_PRESET_MAP["folk-rounded"].body})`,
  display: `var(--studio-font-display, ${FONT_PRESET_MAP["folk-rounded"].display})`,
  mono: `var(--studio-font-mono, ${FONT_PRESET_MAP["folk-rounded"].mono})`,
} as const;
