import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

export interface TerracedHillsBackgroundProps {
  theme: ThemePalette;
  showHouse?: boolean;
}

const GrassTuft: React.FC<{ x: number; y: number; color: string; scale?: number }> = ({
  x,
  y,
  color,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path
      d="M -9 0 L -13 -16 M 0 0 L 0 -20 M 9 0 L 13 -16"
      stroke={color}
      strokeWidth={3.2}
      strokeLinecap="round"
    />
  </g>
);

/**
 * Signature flat-vector terraced hillside background inspired by @old.man.klub:
 * warm sky, rolling hills with crisp dark outlines, contour terraces, grass tufts,
 * and an optional stylized wooden house on the horizon.
 */
export const TerracedHillsBackground: React.FC<TerracedHillsBackgroundProps> = ({
  theme,
  showHouse = false,
}) => {
  const { width, height } = useVideoConfig();
  const horizonY = height * 0.45;
  const sw = 4.2;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 50%, ${theme.hillNear} 50%)`,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        {/* Soft distant clouds */}
        <g opacity={0.45} fill="#FFFFFF">
          <ellipse cx={width * 0.2} cy={height * 0.14} rx={88} ry={28} />
          <ellipse cx={width * 0.25} cy={height * 0.13} rx={58} ry={24} />
          <ellipse cx={width * 0.8} cy={height * 0.2} rx={96} ry={28} />
          <ellipse cx={width * 0.74} cy={height * 0.19} rx={62} ry={22} />
        </g>

        {/* Far rolling hills */}
        <path
          d={`M -20 ${horizonY + 90} Q ${width * 0.24} ${horizonY - 120} ${width * 0.52} ${horizonY + 35} Q ${width * 0.78} ${horizonY - 115} ${width + 20} ${horizonY + 65} L ${width + 20} ${height} L -20 ${height} Z`}
          fill={theme.hillFar}
          stroke={theme.ink}
          strokeWidth={sw}
        />

        {/* Optional wooden stilt/highland house on right horizon */}
        {showHouse ? (
          <g transform={`translate(${width * 0.72}, ${horizonY + 5})`}>
            <rect
              x={14}
              y={56}
              width={185}
              height={102}
              fill="#7A5234"
              stroke={theme.ink}
              strokeWidth={sw}
            />
            {/* Wooden plank lines */}
            <path
              d="M 48 56 V 158 M 82 56 V 158 M 116 56 V 158 M 150 56 V 158 M 180 56 V 158"
              stroke={theme.ink}
              strokeWidth={2.5}
              opacity={0.65}
            />
            {/* Door */}
            <rect
              x={88}
              y={94}
              width={40}
              height={64}
              fill="#54351E"
              stroke={theme.ink}
              strokeWidth={3.5}
            />
            {/* Sloped roof */}
            <polygon
              points="0,58 34,8 190,8 216,58"
              fill="#5C4E45"
              stroke={theme.ink}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </g>
        ) : null}

        {/* Mid terrace slope */}
        <path
          d={`M -20 ${horizonY + 130} Q ${width * 0.35} ${horizonY + 75} ${width + 20} ${horizonY + 145} L ${width + 20} ${height} L -20 ${height} Z`}
          fill={theme.hillMid}
          stroke={theme.ink}
          strokeWidth={sw}
        />

        {/* Foreground terraced field contours */}
        <path
          d={`M -20 ${horizonY + 230} Q ${width * 0.5} ${horizonY + 175} ${width + 20} ${horizonY + 245} L ${width + 20} ${height} L -20 ${height} Z`}
          fill={theme.hillNear}
          stroke={theme.ink}
          strokeWidth={sw}
        />
        <path
          d={`M -20 ${horizonY + 340} Q ${width * 0.48} ${horizonY + 300} ${width + 20} ${horizonY + 365}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth={3.6}
        />
        <path
          d={`M -20 ${horizonY + 495} Q ${width * 0.52} ${horizonY + 465} ${width + 20} ${horizonY + 520}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth={3.6}
        />
        <path
          d={`M -20 ${horizonY + 670} Q ${width * 0.48} ${horizonY + 645} ${width + 20} ${horizonY + 690}`}
          fill="none"
          stroke={theme.ink}
          strokeWidth={3.6}
        />

        {/* Scattered 3-blade grass tufts */}
        <GrassTuft x={width * 0.14} y={horizonY + 175} color={theme.grassInk} scale={0.9} />
        <GrassTuft x={width * 0.31} y={horizonY + 255} color={theme.grassInk} scale={0.95} />
        <GrassTuft x={width * 0.84} y={horizonY + 280} color={theme.grassInk} scale={0.95} />
        <GrassTuft x={width * 0.18} y={horizonY + 390} color={theme.grassInk} scale={1.05} />
        <GrassTuft x={width * 0.76} y={horizonY + 410} color={theme.grassInk} scale={1.0} />
        <GrassTuft x={width * 0.25} y={horizonY + 560} color={theme.grassInk} scale={1.1} />
        <GrassTuft x={width * 0.68} y={horizonY + 590} color={theme.grassInk} scale={1.05} />
        <GrassTuft x={width * 0.46} y={horizonY + 735} color={theme.grassInk} scale={1.1} />
      </svg>
    </AbsoluteFill>
  );
};
