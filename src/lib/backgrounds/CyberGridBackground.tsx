import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemePalette } from "../themes";

export interface CyberGridBackgroundProps {
  theme: ThemePalette;
}

/**
 * Technical automotive cyber-blueprint backdrop supporting both dark HUD themes
 * (`cyber-navy`, `cyber-alert`) and crisp bright engineering paper (`lab-blueprint`).
 */
export const CyberGridBackground: React.FC<CyberGridBackgroundProps> = ({
  theme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const isDark = Boolean(theme.isDark);
  const gridMinor = 40;
  const gridMajor = 160;
  const scanY = ((t * 52) % (height + 160)) - 80;
  const gridColor = isDark ? theme.accent : theme.ink;
  const minorOpacity = isDark ? 0.065 : 0.045;
  const majorOpacity = isDark ? 0.14 : 0.095;
  const cornerStroke = isDark ? theme.accent : theme.accent;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 100%)`,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <pattern
            id={`cyberMinor-${theme.name}`}
            width={gridMinor}
            height={gridMinor}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridMinor} 0 L 0 0 0 ${gridMinor}`}
              fill="none"
              stroke={gridColor}
              strokeWidth={1}
              opacity={minorOpacity}
            />
          </pattern>
          <pattern
            id={`cyberMajor-${theme.name}`}
            width={gridMajor}
            height={gridMajor}
            patternUnits="userSpaceOnUse"
          >
            <rect
              width={gridMajor}
              height={gridMajor}
              fill={`url(#cyberMinor-${theme.name})`}
            />
            <path
              d={`M ${gridMajor} 0 L 0 0 0 ${gridMajor}`}
              fill="none"
              stroke={gridColor}
              strokeWidth={1.6}
              opacity={majorOpacity}
            />
          </pattern>
          <radialGradient id={`cyberGlow-${theme.name}`} cx="50%" cy="48%" r="52%">
            <stop
              offset="0%"
              stopColor={theme.accent}
              stopOpacity={isDark ? 0.14 : 0.07}
            />
            <stop offset="100%" stopColor={theme.accent} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`scanGrad-${theme.name}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.accent} stopOpacity={0} />
            <stop
              offset="50%"
              stopColor={theme.accent}
              stopOpacity={isDark ? 0.14 : 0.07}
            />
            <stop offset="100%" stopColor={theme.accent} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Blueprint grid */}
        <rect
          width={width}
          height={height}
          fill={`url(#cyberMajor-${theme.name})`}
        />

        {/* Soft center telemetry glow */}
        <rect
          width={width}
          height={height}
          fill={`url(#cyberGlow-${theme.name})`}
        />

        {/* Subtle slow telemetry scan band */}
        <rect
          x={0}
          y={scanY}
          width={width}
          height={96}
          fill={`url(#scanGrad-${theme.name})`}
        />

        {/* Engineering corner HUD viewfinder brackets */}
        <g
          stroke={cornerStroke}
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
          opacity={isDark ? 0.45 : 0.28}
        >
          <path d="M 32 76 L 32 32 L 76 32" />
          <path d={`M ${width - 76} 32 L ${width - 32} 32 L ${width - 32} 76`} />
          <path d={`M 32 ${height - 76} L 32 ${height - 32} L 76 ${height - 32}`} />
          <path
            d={`M ${width - 76} ${height - 32} L ${width - 32} ${height - 32} L ${width - 32} ${height - 76}`}
          />
        </g>

        {/* Subtle circuit trace lines along left/right margins */}
        <g
          stroke={cornerStroke}
          strokeWidth={2}
          fill="none"
          opacity={isDark ? 0.22 : 0.14}
        >
          <path d={`M 32 ${height * 0.35} H 72 L 92 ${height * 0.35 + 20}`} />
          <circle cx={96} cy={height * 0.35 + 24} r={4.5} fill={cornerStroke} />
          <path
            d={`M ${width - 32} ${height * 0.62} H ${width - 72} L ${width - 92} ${height * 0.62 - 20}`}
          />
          <circle
            cx={width - 96}
            cy={height * 0.62 - 24}
            r={4.5}
            fill={cornerStroke}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
