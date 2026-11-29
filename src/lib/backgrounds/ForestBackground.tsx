import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

const PineTree: React.FC<{ x: number; y: number; scale: number; fill: string; ink: string }> = ({
  x,
  y,
  scale,
  fill,
  ink,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <rect x={-8} y={40} width={16} height={36} fill="#6B4423" stroke={ink} strokeWidth={3.5} />
    <polygon points="0,-52 -42,10 42,10" fill={fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
    <polygon points="0,-16 -50,48 50,48" fill={fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
  </g>
);

export interface ForestBackgroundProps {
  theme: ThemePalette;
}

export const ForestBackground: React.FC<ForestBackgroundProps> = ({ theme }) => {
  const { width, height } = useVideoConfig();
  const baseY = height * 0.54;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 58%, ${theme.hillNear} 100%)`,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Far hills */}
        <path
          d={`M -20 ${baseY + 40} Q ${width * 0.3} ${baseY - 120} ${width * 0.6} ${baseY + 10} Q ${width * 0.85} ${baseY - 95} ${width + 20} ${baseY + 20} L ${width + 20} ${height} L -20 ${height} Z`}
          fill={theme.hillFar}
          stroke={theme.ink}
          strokeWidth={4}
        />

        {/* Stylized cartoon trees */}
        <PineTree x={width * 0.14} y={baseY + 25} scale={1.1} fill={theme.hillMid} ink={theme.ink} />
        <PineTree x={width * 0.25} y={baseY + 55} scale={0.85} fill={theme.hillNear} ink={theme.ink} />
        <PineTree x={width * 0.82} y={baseY + 15} scale={1.2} fill={theme.hillMid} ink={theme.ink} />
        <PineTree x={width * 0.91} y={baseY + 60} scale={0.9} fill={theme.hillNear} ink={theme.ink} />

        {/* Foreground meadow */}
        <path
          d={`M -20 ${baseY + 165} Q ${width * 0.5} ${baseY + 105} ${width + 20} ${baseY + 175} L ${width + 20} ${height} L -20 ${height} Z`}
          fill={theme.hillNear}
          stroke={theme.ink}
          strokeWidth={4.2}
        />
      </svg>
    </AbsoluteFill>
  );
};
