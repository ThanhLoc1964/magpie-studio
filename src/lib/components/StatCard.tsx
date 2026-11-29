import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { IconName } from "../../types/storyboard";
import { FONTS } from "../fonts";
import { popIn } from "../motion";
import type { ThemePalette } from "../themes";
import { CartoonIcon } from "./CartoonIcons";

export interface StatCardProps {
  label: string;
  value?: string;
  icon?: IconName;
  theme: ThemePalette;
  delayFrames?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  theme,
  delayFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anim = popIn(frame, fps, delayFrames);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        transform: `scale(${anim.scale})`,
        opacity: anim.opacity,
        backgroundColor: theme.cardBg,
        color: theme.textPrimary,
        border: `4px solid ${theme.cardBorder}`,
        borderRadius: 22,
        padding: "14px 24px",
        boxShadow: `0 6px 0 ${theme.ink}`,
      }}
    >
      {icon ? (
        <CartoonIcon name={icon} size={40} ink={theme.ink} accent={theme.accent} />
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {value ? (
          <span
            style={{
              fontFamily: FONTS.display,
              fontWeight: 900,
              fontSize: 32,
              lineHeight: 1.1,
              color: theme.accent,
            }}
          >
            {value}
          </span>
        ) : null}
        <span
          style={{
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: value ? 24 : 28,
            lineHeight: 1.2,
            color: theme.isDark ? "#FFFFFF" : theme.ink,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};
