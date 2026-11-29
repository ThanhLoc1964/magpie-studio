import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { InfoPill } from "../components/InfoPill";
import { StampBadge } from "../components/StampBadge";
import { StatCard } from "../components/StatCard";
import { SubtitleBox } from "../components/SubtitleBox";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

/**
 * Primary storytelling scene directly inspired by @old.man.klub:
 * - Upper third: InfoPill + SubtitleBox (cleanly over the open sky)
 * - Middle/lower spotlight: custom 2D flat-vector illustration + optional stamp & stat badges
 * - Bottom 240px on 9:16 left clear for TikTok/Reels/Shorts UI safe zone!
 */
export const NarrativeScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  defaultTheme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "warm-folk");
  const bg = scene.background ?? theme.defaultBackground;
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.book;

  const illusAnim = popIn(frame, fps, 6);
  const isWide = isLandscape && Boolean(scene.illustrationProps?.wide);
  const hasStats = Boolean(scene.stats && scene.stats.length > 0);

  return (
    <AbsoluteFill>
      <SceneBackground type={bg} theme={theme} showHouse={scene.showHouse} />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 32 : 165,
          paddingBottom: isLandscape ? 34 : 250,
          paddingLeft: 44,
          paddingRight: 44,
        }}
      >
        {/* Top info area */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 24,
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

        {/* Visual stage */}
        <div
          style={{
            position: "relative",
            width: "100%",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: isWide ? 16 : 24,
          }}
        >
          {scene.stamp ? (
            <div style={{ position: "absolute", top: isWide ? 4 : 18, right: isLandscape ? 60 : 28, zIndex: 10 }}>
              <StampBadge text={scene.stamp.text} color={scene.stamp.color} />
            </div>
          ) : null}

          <div
            style={{
              width: isWide ? (hasStats ? 1460 : 1560) : isLandscape ? 460 : 650,
              height: isWide ? (hasStats ? 470 : 590) : isLandscape ? 460 : 650,
              transform: `scale(${illusAnim.scale})`,
              opacity: illusAnim.opacity,
            }}
          >
            <Illus
              frame={frame}
              fps={fps}
              width={isWide ? 1460 : 650}
              height={isWide ? (hasStats ? 470 : 590) : 650}
              accentColor={theme.accent}
              extra={scene.illustrationProps}
            />
          </div>

          {scene.stats && scene.stats.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 18,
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
                  delayFrames={10 + idx * 7}
                />
              ))}
            </div>
          ) : null}
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
