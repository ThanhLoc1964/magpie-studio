import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { InfoPill } from "../components/InfoPill";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

/**
 * Cycles cleanly through multiple variants/colors/types across the scene duration
 * (just like @old.man.klub cycling through dog coat colors!).
 */
export const ShowcaseSwatchesScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  defaultTheme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "warm-folk");
  const bg = scene.background ?? theme.defaultBackground;
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.lightbulb;

  const swatches =
    scene.swatches && scene.swatches.length > 0
      ? scene.swatches
      : [
          { label: "Biến thể 1", color: "#F59E0B" },
          { label: "Biến thể 2", color: "#EF4444" },
          { label: "Biến thể 3", color: "#10B981" },
        ];

  const framesPerSwatch = Math.max(1, Math.floor(durationInFrames / swatches.length));
  const activeIdx = Math.min(swatches.length - 1, Math.floor(frame / framesPerSwatch));
  const active = swatches[activeIdx];
  const localFrame = frame - activeIdx * framesPerSwatch;
  const pop = popIn(localFrame, fps, 0);
  const isWide = isLandscape && Boolean(scene.illustrationProps?.wide);

  return (
    <AbsoluteFill>
      <SceneBackground type={bg} theme={theme} />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 32 : 160,
          paddingBottom: isLandscape ? 34 : 250,
          paddingLeft: 44,
          paddingRight: 44,
          gap: isLandscape ? 16 : 20,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            width: "100%",
          }}
        >
          {scene.pill ? (
            <InfoPill text={scene.pill.text} icon={scene.pill.icon} theme={theme} compact={isLandscape} />
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        {/* Active swatch visual */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isWide ? 18 : 22,
          }}
        >
          <div
            style={{
              width: isWide ? 1420 : isLandscape ? 420 : 580,
              height: isWide ? 450 : isLandscape ? 420 : 580,
              transform: `scale(${pop.scale})`,
            }}
          >
            <Illus
              frame={frame}
              fps={fps}
              width={isWide ? 1420 : 580}
              height={isWide ? 450 : 580}
              accentColor={active.color}
              variant={active.variant ?? active.label}
              extra={scene.illustrationProps}
            />
          </div>

          {/* Swatch selector strip */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 16,
            }}
          >
            {swatches.map((sw, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={idx}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 12,
                    backgroundColor: isActive
                      ? theme.isDark
                        ? sw.color
                        : theme.ink
                      : theme.cardBg,
                    color: isActive
                      ? theme.isDark
                        ? "#0B132B"
                        : "#FFFFFF"
                      : theme.textPrimary,
                    border: `4px solid ${isActive ? sw.color : theme.cardBorder}`,
                    borderRadius: 9999,
                    padding: "10px 24px",
                    fontFamily: FONTS.body,
                    fontWeight: 800,
                    fontSize: isLandscape ? 25 : 28,
                    transform: isActive ? "scale(1.06)" : "scale(0.95)",
                    opacity: isActive ? 1 : 0.72,
                    boxShadow: isActive ? "0 8px 20px rgba(0,0,0,0.22)" : "none",
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 9999,
                      backgroundColor: sw.color,
                      border: "3px solid #FFFFFF",
                    }}
                  />
                  <span>{sw.label}</span>
                  {sw.tag ? (
                    <span
                      style={{
                        backgroundColor: theme.isDark ? "rgba(9,14,28,0.8)" : theme.accent,
                        color: "#FFFFFF",
                        fontSize: 19,
                        padding: "3px 10px",
                        borderRadius: 9999,
                      }}
                    >
                      {sw.tag}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
