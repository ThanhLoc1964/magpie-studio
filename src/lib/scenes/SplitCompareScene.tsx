import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { CartoonIcon } from "../components/CartoonIcons";
import { InfoPill } from "../components/InfoPill";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { popIn } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

const TONE_COLORS = {
  good: { bg: "#ECFDF5", badge: "#16A34A", text: "#14532D" },
  warn: { bg: "#FEF2F2", badge: "#DC2626", text: "#7F1D1D" },
  cool: { bg: "#EFF6FF", badge: "#0284C7", text: "#0C4A6E" },
  warm: { bg: "#FFF7ED", badge: "#EA580C", text: "#7C2D12" },
};

/**
 * Two-panel visual comparison scene (e.g., Highland cold vs Southern heat,
 * Pros vs Cons, Old vs New).
 */
export const SplitCompareScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  defaultTheme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "heat-coral");
  const bg = scene.background ?? theme.defaultBackground;

  const left = scene.compare?.left ?? { title: "Điểm mạnh", tone: "good" as const };
  const right = scene.compare?.right ?? { title: "Hạn chế", tone: "warn" as const };

  const cards = [
    { side: left, delay: 6 },
    { side: right, delay: 16 },
  ];

  return (
    <AbsoluteFill>
      <SceneBackground type={bg} theme={theme} />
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
          gap: 24,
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
            <InfoPill text={scene.pill.text} icon={scene.pill.icon} theme={theme} />
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: isLandscape ? "row" : "column",
            gap: 28,
            width: "100%",
            maxWidth: isLandscape ? 1560 : 920,
            flex: 1,
            alignItems: "stretch",
            justifyContent: "center",
          }}
        >
          {cards.map(({ side, delay }, idx) => {
            const anim = popIn(frame, fps, delay);
            const palette = TONE_COLORS[side.tone ?? (idx === 0 ? "cool" : "warm")];
            const SideIllus = side.illustration ? illustrations[side.illustration] : null;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  transform: `scale(${anim.scale})`,
                  opacity: anim.opacity,
                  backgroundColor: palette.bg,
                  border: `5px solid ${theme.ink}`,
                  borderRadius: 32,
                  padding: "30px 34px",
                  boxShadow: `0 10px 0 ${theme.ink}`,
                  display: "flex",
                  flexDirection: isLandscape ? "column" : "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 24,
                }}
              >
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                  {side.badge ? (
                    <span
                      style={{
                        alignSelf: "flex-start",
                        backgroundColor: palette.badge,
                        color: "#FFFFFF",
                        fontFamily: FONTS.body,
                        fontWeight: 800,
                        fontSize: 22,
                        padding: "6px 18px",
                        borderRadius: 9999,
                      }}
                    >
                      {side.badge}
                    </span>
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      fontFamily: FONTS.display,
                      fontWeight: 900,
                      fontSize: 40,
                      color: palette.text,
                      lineHeight: 1.15,
                    }}
                  >
                    {side.icon ? (
                      <CartoonIcon name={side.icon} size={50} ink={theme.ink} accent={palette.badge} />
                    ) : null}
                    <span>{side.title}</span>
                  </div>
                  {side.subtitle ? (
                    <div
                      style={{
                        fontFamily: FONTS.body,
                        fontWeight: 600,
                        fontSize: 28,
                        color: theme.ink,
                        lineHeight: 1.35,
                        opacity: 0.85,
                      }}
                    >
                      {side.subtitle}
                    </div>
                  ) : null}
                </div>

                {SideIllus ? (
                  <div
                    style={{
                      width: isLandscape ? 540 : 210,
                      height: isLandscape ? 340 : 210,
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <SideIllus
                      frame={frame}
                      fps={fps}
                      width={isLandscape ? 540 : 220}
                      height={isLandscape ? 340 : 220}
                      accentColor={palette.badge}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
