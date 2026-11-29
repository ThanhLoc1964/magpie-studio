import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ChannelBadge } from "../components/ChannelBadge";
import { InfoPill } from "../components/InfoPill";
import { StampBadge } from "../components/StampBadge";
import { StatCard } from "../components/StatCard";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { slideUp } from "../motion";
import { getTheme } from "../themes";
import { Stage3D } from "../three/Stage3D";
import type { SceneRenderProps } from "./IntroHookScene";

export interface Scene3DProps extends SceneRenderProps {
  durationInFrames: number;
}

/**
 * Full-canvas WebGL / Three.js 3D Motion Graphics scene with crisp Vietnamese 2D HUD,
 * optional 3D data-item legend cards, and TikTok/Shorts 9:16 safe-zone padding.
 */
export const Scene3D: React.FC<Scene3DProps> = ({
  scene,
  cues,
  channelName,
  showChannelBadge,
  defaultTheme,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "cyber-navy");
  const spec = scene.scene3d ?? { preset: "cube-matrix-3d" as const };
  const headAnim = slideUp(frame, fps, 4, 24);

  const isDark = Boolean(theme.isDark);
  const bgGradient = isDark
    ? `radial-gradient(circle at 50% 42%, ${theme.skyBottom} 0%, ${theme.skyTop} 68%, #04070E 100%)`
    : `radial-gradient(circle at 50% 42%, ${theme.skyTop} 0%, ${theme.skyBottom} 100%)`;

  const legendItems = spec.items?.slice(0, isLandscape ? 5 : 4) ?? [];

  return (
    <AbsoluteFill style={{ background: bgGradient }}>
      {/* Live WebGL 3D Stage */}
      <AbsoluteFill>
        <Stage3D
          width={width}
          height={height}
          spec={spec}
          accentColor={theme.accent}
          secondaryColor={theme.rayA}
          isDark={isDark}
          durationInFrames={durationInFrames}
        />
      </AbsoluteFill>

      {/* Soft cinematic scrim at top & bottom for crisp typography legibility */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: theme.isDark
            ? "linear-gradient(180deg, rgba(5,10,22,0.72) 0%, rgba(5,10,22,0.06) 28%, rgba(5,10,22,0.08) 66%, rgba(5,10,22,0.82) 100%)"
            : "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.52) 100%)",
        }}
      />

      {showChannelBadge && channelName ? (
        <ChannelBadge name={channelName} theme={theme} />
      ) : null}

      {/* Crisp Vietnamese 2D HUD */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 42 : 145,
          paddingBottom: isLandscape ? 38 : 240,
          paddingLeft: 48,
          paddingRight: 48,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 12 : 18,
            width: "100%",
            transform: `translateY(${headAnim.translateY}px)`,
            opacity: headAnim.opacity,
          }}
        >
          {scene.pill ? (
            <InfoPill
              text={scene.pill.text}
              icon={scene.pill.icon}
              theme={theme}
              compact={isLandscape}
            />
          ) : null}

          {scene.heading ? (
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: isLandscape ? 54 : 62,
                lineHeight: 1.16,
                color: theme.textPrimary,
                textAlign: "center",
                maxWidth: isLandscape ? "82%" : "94%",
                textShadow: theme.isDark
                  ? "0 6px 26px rgba(0, 0, 0, 0.55)"
                  : "0 4px 16px rgba(255, 255, 255, 0.65)",
              }}
            >
              {scene.heading}
            </div>
          ) : null}

          {scene.subheading ? (
            <div
              style={{
                fontFamily: FONTS.body,
                fontWeight: 600,
                fontSize: isLandscape ? 26 : 30,
                color: theme.textMuted,
                textAlign: "center",
                maxWidth: "85%",
              }}
            >
              {scene.subheading}
            </div>
          ) : null}
        </div>

        {/* Bottom legend / stats + subtitles */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 20,
            width: "100%",
          }}
        >
          {scene.stamp ? (
            <div style={{ alignSelf: "flex-end", marginRight: isLandscape ? 40 : 12 }}>
              <StampBadge text={scene.stamp.text} color={scene.stamp.color} />
            </div>
          ) : null}

          {scene.stats && scene.stats.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 16,
                maxWidth: "94%",
              }}
            >
              {scene.stats.map((st, idx) => (
                <StatCard
                  key={idx}
                  label={st.label}
                  value={st.value}
                  icon={st.icon}
                  theme={theme}
                  delayFrames={8 + idx * 6}
                />
              ))}
            </div>
          ) : legendItems.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 12,
                maxWidth: "92%",
              }}
            >
              {legendItems.map((it, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 18px",
                    borderRadius: 999,
                    background: theme.isDark
                      ? "rgba(15, 23, 42, 0.78)"
                      : "rgba(255, 255, 255, 0.88)",
                    border: `2px solid ${it.color || theme.accent}`,
                    color: theme.textPrimary,
                    fontFamily: FONTS.body,
                    fontWeight: 700,
                    fontSize: isLandscape ? 22 : 26,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.22)",
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: it.color || theme.accent,
                    }}
                  />
                  <span>{it.label}</span>
                  {it.value !== undefined ? (
                    <span style={{ color: it.color || theme.accent }}>{it.value}</span>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          <SubtitleBox cues={cues} theme={theme} isLandscape={isLandscape} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
