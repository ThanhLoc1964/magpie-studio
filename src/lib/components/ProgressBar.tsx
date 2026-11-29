import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface ProgressBarProps {
  accent: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 10,
        backgroundColor: "rgba(0, 0, 0, 0.16)",
        zIndex: 50,
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          backgroundColor: accent,
          borderTopRightRadius: 999,
          borderBottomRightRadius: 999,
        }}
      />
    </div>
  );
};
