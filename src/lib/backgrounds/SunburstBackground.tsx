import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

export interface SunburstBackgroundProps {
  theme: ThemePalette;
  rayCount?: number;
}

/**
 * Energetic comic sunburst rays slowly rotating behind hero / milestone / outro scenes.
 */
export const SunburstBackground: React.FC<SunburstBackgroundProps> = ({
  theme,
  rayCount = 16,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const cx = width / 2;
  const cy = height * 0.54;
  const radius = Math.hypot(width, height) * 1.1;
  const rotation = (frame / fps) * 6; // gentle 6 deg/sec rotation

  const rays: React.ReactNode[] = [];
  const sliceDeg = 360 / rayCount;
  for (let i = 0; i < rayCount; i++) {
    const startAngle = ((i * sliceDeg) * Math.PI) / 180;
    const endAngle = (((i + 0.5) * sliceDeg) * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    rays.push(
      <path
        key={i}
        d={`M ${cx} ${cy} L ${x1} ${y1} L ${x2} ${y2} Z`}
        fill={theme.rayA}
      />
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: theme.rayB, overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <g transform={`rotate(${rotation} ${cx} ${cy})`}>{rays}</g>
        <circle
          cx={cx}
          cy={cy}
          r={Math.min(width, height) * 0.36}
          fill="rgba(255,255,255,0.12)"
        />
      </svg>
    </AbsoluteFill>
  );
};
