import React from "react";
import { FONTS } from "../fonts";
import type { ThemePalette } from "../themes";

export interface ChannelBadgeProps {
  name: string;
  theme: ThemePalette;
}

export const ChannelBadge: React.FC<ChannelBadgeProps> = ({ name, theme }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        backgroundColor: theme.isDark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.82)",
        color: theme.isDark ? "#FFFFFF" : theme.ink,
        border: `3px solid ${theme.isDark ? "rgba(255,255,255,0.35)" : theme.ink}`,
        borderRadius: 9999,
        padding: "10px 26px",
        fontFamily: FONTS.display,
        fontWeight: 800,
        fontSize: 26,
        letterSpacing: "0.02em",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      }}
    >
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: 9999,
          backgroundColor: theme.accent,
          display: "inline-block",
        }}
      />
      <span>{name}</span>
    </div>
  );
};
