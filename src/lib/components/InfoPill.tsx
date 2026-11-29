import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { IconName } from "../../types/storyboard";
import { FONTS } from "../fonts";
import { popIn } from "../motion";
import type { ThemePalette } from "../themes";
import { CartoonIcon } from "./CartoonIcons";

export interface InfoPillProps {
  text: string;
  icon?: IconName;
  theme: ThemePalette;
  delayFrames?: number;
  compact?: boolean;
}

/**
 * Signature dark rounded pill badge (e.g. "Bắc Hà · Si Ma Cai · Lào Cai")
 * with an optional thick-outlined cartoon icon floating next to it.
 */
export const InfoPill: React.FC<InfoPillProps> = ({
  text,
  icon,
  theme,
  delayFrames = 4,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anim = popIn(frame, fps, delayFrames);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 14 : 20,
        transform: `scale(${anim.scale})`,
        opacity: anim.opacity,
        maxWidth: "92%",
      }}
    >
      {icon ? (
        <div
          style={{
            flexShrink: 0,
            filter: theme.isDark
              ? "drop-shadow(0 0 10px rgba(255,255,255,0.22))"
              : "drop-shadow(0 4px 0 rgba(0,0,0,0.18))",
          }}
        >
          <CartoonIcon
            name={icon}
            size={compact ? 48 : 64}
            ink={theme.ink}
            accent={theme.accent}
          />
        </div>
      ) : null}
      <div
        style={{
          backgroundColor: theme.pillBg,
          color: theme.pillText,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: compact ? 28 : 34,
          lineHeight: 1.25,
          padding: compact ? "12px 26px" : "16px 36px",
          borderRadius: 9999,
          letterSpacing: "0.01em",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.16)",
          border: theme.isDark ? `2px solid ${theme.accent}` : "none",
          textAlign: "center",
        }}
      >
        {text}
      </div>
    </div>
  );
};
