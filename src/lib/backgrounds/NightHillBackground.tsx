import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

const STARS = [
  { x: 0.12, y: 0.1, r: 4, phase: 0 },
  { x: 0.24, y: 0.18, r: 3, phase: 1.2 },
  { x: 0.37, y: 0.08, r: 5, phase: 2.1 },
  { x: 0.51, y: 0.14, r: 3.5, phase: 0.7 },
  { x: 0.66, y: 0.09, r: 4.5, phase: 1.8 },
  { x: 0.82, y: 0.15, r: 3.5, phase: 2.9 },
  { x: 0.18, y: 0.28, r: 3, phase: 1.5 },
  { x: 0.44, y: 0.24, r: 4, phase: 0.3 },
  { x: 0.72, y: 0.26, r: 3, phase: 2.4 },
  { x: 0.89, y: 0.28, r: 4.5, phase: 1.1 },
  { x: 0.09, y: 0.37, r: 3.5, phase: 2.7 },
  { x: 0.59, y: 0.34, r: 3, phase: 0.9 },
];

export interface NightHillBackgroundProps {
  theme: ThemePalette;
}

/**
 * Starry night sky + glowing crescent moon + dark hill silhouette
 * for dramatic intro hooks ("Có thể bạn chưa biết...").
 */
export const NightHillBackground: React.FC<NightHillBackgroundProps> = ({
  theme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 68%, ${theme.hillNear} 100%)`,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Twinkling stars */}
        {STARS.map((s, idx) => {
          const opacity = 0.45 + 0.55 * Math.sin(t * 2.5 + s.phase);
          return (
            <circle
              key={idx}
              cx={width * s.x}
              cy={height * s.y}
              r={s.r}
              fill="#FFF4C2"
              opacity={opacity}
            />
          );
        })}

        {/* Crescent moon tucked cleanly in upper-right sky */}
        <g transform={`translate(${width * 0.86}, ${height * 0.085})`}>
          <circle cx={0} cy={0} r={58} fill="#FFE8A3" opacity={0.14} />
          <path
            d="M 14 -34 A 38 38 0 1 0 36 18 A 30 30 0 1 1 14 -34 Z"
            fill="#FFE699"
            stroke="#FFF8DB"
            strokeWidth={2.5}
          />
        </g>

        {/* Soft center spotlight glow */}
        <radialGradient id="nightSpotlight" cx="50%" cy="54%" r="38%">
          <stop offset="0%" stopColor={theme.accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
        </radialGradient>
        <rect width={width} height={height} fill="url(#nightSpotlight)" />

        {/* Distant dark mountain */}
        <path
          d={`M 0 ${height * 0.68} Q ${width * 0.25} ${height * 0.56} ${width * 0.55} ${height * 0.65} Q ${width * 0.8} ${height * 0.55} ${width} ${height * 0.64} L ${width} ${height} L 0 ${height} Z`}
          fill={theme.hillFar}
        />

        {/* Foreground curved dark hill */}
        <path
          d={`M 0 ${height * 0.72} Q ${width * 0.5} ${height * 0.61} ${width} ${height * 0.73} L ${width} ${height} L 0 ${height} Z`}
          fill={theme.hillNear}
          stroke={theme.grassInk}
          strokeWidth={4}
        />
      </svg>
    </AbsoluteFill>
  );
};
