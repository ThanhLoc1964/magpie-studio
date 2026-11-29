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

const CONFETTI = [
  { x: 0.1, delay: 0, color: "#FBBF24", size: 22, speed: 1.1 },
  { x: 0.2, delay: 4, color: "#F472B6", size: 18, speed: 0.9 },
  { x: 0.32, delay: 2, color: "#34D399", size: 24, speed: 1.2 },
  { x: 0.48, delay: 7, color: "#60A5FA", size: 20, speed: 1.0 },
  { x: 0.64, delay: 1, color: "#FBBF24", size: 26, speed: 1.15 },
  { x: 0.78, delay: 5, color: "#FB7185", size: 20, speed: 0.95 },
  { x: 0.9, delay: 3, color: "#A7F3D0", size: 22, speed: 1.05 },
  { x: 0.15, delay: 11, color: "#FDE047", size: 16, speed: 1.25 },
  { x: 0.84, delay: 9, color: "#38BDF8", size: 18, speed: 1.1 },
];

/**
 * Celebratory milestone / achievement / #1 winner scene with animated confetti.
 */
export const MilestoneTrophyScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? "royal-finale");
  const bg = scene.background ?? "sunburst";
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.trophy;

  const badgeAnim = popIn(frame, fps, 4);
  const illusAnim = popIn(frame, fps, 8);

  return (
    <AbsoluteFill>
      <SceneBackground type={bg} theme={theme} />

      {/* Falling confetti layer */}
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {CONFETTI.map((c, idx) => {
          const t = Math.max(0, frame - c.delay) / fps;
          const y = ((t * 280 * c.speed) % (height + 120)) - 60;
          const rot = t * 180 * (idx % 2 === 0 ? 1 : -1);
          const sway = Math.sin(t * 3 + idx) * 28;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: width * c.x + sway,
                top: y,
                width: c.size,
                height: c.size * 0.65,
                backgroundColor: c.color,
                borderRadius: 4,
                border: "2px solid rgba(0,0,0,0.22)",
                transform: `rotate(${rot}deg)`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 42 : 160,
          paddingBottom: isLandscape ? 44 : 250,
          paddingLeft: 44,
          paddingRight: 44,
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
            <InfoPill text={scene.pill.text} icon={scene.pill.icon ?? "trophy"} theme={theme} />
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          {scene.trophy?.year || scene.trophy?.rank ? (
            <div
              style={{
                transform: `scale(${badgeAnim.scale})`,
                opacity: badgeAnim.opacity,
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                backgroundColor: "#FBBF24",
                color: "#261638",
                border: "5px solid #261638",
                borderRadius: 9999,
                padding: "12px 34px",
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: 40,
                boxShadow: "0 8px 0 #261638",
              }}
            >
              {scene.trophy.rank ? <span>{scene.trophy.rank}</span> : null}
              {scene.trophy.year ? <span>{scene.trophy.year}</span> : null}
            </div>
          ) : null}

          <div
            style={{
              width: isLandscape ? 420 : 600,
              height: isLandscape ? 420 : 600,
              transform: `scale(${illusAnim.scale})`,
              opacity: illusAnim.opacity,
            }}
          >
            <Illus
              frame={frame}
              fps={fps}
              width={600}
              height={600}
              accentColor={theme.accent}
              extra={scene.illustrationProps}
            />
          </div>
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
