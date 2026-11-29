import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

export interface PaperCardBackgroundProps {
  theme: ThemePalette;
}

/**
 * Clean warm editorial grid paper backdrop — ideal for documents, tech,
 * finance, history timelines, and educational diagrams.
 */
export const PaperCardBackground: React.FC<PaperCardBackgroundProps> = ({
  theme,
}) => {
  const { width, height } = useVideoConfig();
  const grid = 56;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 100%)`,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <pattern
            id="paperGridPattern"
            width={grid}
            height={grid}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${grid} 0 L 0 0 0 ${grid}`}
              fill="none"
              stroke={theme.ink}
              strokeWidth={1.4}
              opacity={0.08}
            />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#paperGridPattern)" />
        {/* Subtle bottom accent wave */}
        <path
          d={`M 0 ${height * 0.84} Q ${width * 0.5} ${height * 0.79} ${width} ${height * 0.85} L ${width} ${height} L 0 ${height} Z`}
          fill={theme.hillFar}
          opacity={0.35}
        />
      </svg>
    </AbsoluteFill>
  );
};
