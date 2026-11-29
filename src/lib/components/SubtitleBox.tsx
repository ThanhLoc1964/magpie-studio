import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleCue } from "../../types/storyboard";
import { FONTS } from "../fonts";
import { slideUp } from "../motion";
import type { ThemePalette } from "../themes";

export interface SubtitleBoxProps {
  cues: SubtitleCue[];
  theme: ThemePalette;
  isLandscape?: boolean;
}

/**
 * Signature rounded dark translucent subtitle card matching the @old.man.klub
 * aesthetic: high contrast, clean Vietnamese diacritics, automatic cue cycling.
 */
export const SubtitleBox: React.FC<SubtitleBoxProps> = ({
  cues,
  theme,
  isLandscape = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!cues.length) return null;

  const activeCue =
    cues.find((c) => frame >= c.startFrame && frame < c.endFrame) ??
    cues[cues.length - 1];

  const cueLocalFrame = Math.max(0, frame - activeCue.startFrame);
  const anim = slideUp(cueLocalFrame, fps, 0, 12);
  const opacity = 0.72 + anim.opacity * 0.28;

  return (
    <div
      style={{
        width: isLandscape ? "82%" : "88%",
        maxWidth: isLandscape ? 1480 : 940,
        transform: `translateY(${anim.translateY}px)`,
        opacity,
        backgroundColor: theme.subtitleBg,
        color: theme.subtitleText,
        borderRadius: 24,
        padding: isLandscape ? "18px 36px" : "28px 38px",
        fontFamily: FONTS.body,
        fontWeight: 700,
        fontSize: isLandscape ? 34 : 42,
        lineHeight: 1.36,
        textAlign: "center",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.24)",
        border: `2px solid ${theme.isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(255, 255, 255, 0.14)"}`,
      }}
    >
      {activeCue.text}
    </div>
  );
};
