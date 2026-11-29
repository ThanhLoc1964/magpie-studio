import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { CartoonIcon } from "../components/CartoonIcons";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { popIn } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

/**
 * Interactive dual-option outro poll ("Tập sau bạn muốn xem gì: A hay B?")
 * to drive TikTok/YouTube comments.
 */
export const OutroPollScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? "royal-finale");
  const bg = scene.background ?? "sunburst";

  const optA = scene.poll?.optionA ?? { label: "Chủ đề A", color: "#F59E0B" };
  const optB = scene.poll?.optionB ?? { label: "Chủ đề B", color: "#38BDF8" };
  const options = [
    { opt: optA, delay: 6 },
    { opt: optB, delay: 14 },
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
          paddingTop: isLandscape ? 32 : 165,
          paddingBottom: isLandscape ? 34 : 250,
          paddingLeft: 44,
          paddingRight: 44,
          gap: isLandscape ? 18 : 28,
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
          {scene.poll?.question ? (
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: isLandscape ? 42 : 50,
                color: "#FFFFFF",
                textAlign: "center",
                textShadow: "0 5px 0 rgba(0,0,0,0.3)",
                maxWidth: "90%",
              }}
            >
              {scene.poll.question}
            </div>
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        {/* Two big choice cards */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 32,
            width: "100%",
            maxWidth: isLandscape ? 1320 : 940,
            justifyContent: "center",
          }}
        >
          {options.map(({ opt, delay }, idx) => {
            const anim = popIn(frame, fps, delay);
            const OptIllus = opt.illustration ? illustrations[opt.illustration] : null;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  transform: `scale(${anim.scale})`,
                  opacity: anim.opacity,
                  backgroundColor: "rgba(255, 255, 255, 0.96)",
                  border: `5px solid ${theme.cardBorder}`,
                  borderRadius: 30,
                  padding: isLandscape ? "24px 28px" : "32px 24px",
                  boxShadow: `0 10px 0 ${theme.ink}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: isLandscape ? 14 : 20,
                }}
              >
                <CartoonIcon
                  name="question"
                  size={isLandscape ? 54 : 68}
                  ink={theme.ink}
                  accent={opt.color ?? (idx === 0 ? "#F59E0B" : "#0EA5E9")}
                />
                {OptIllus ? (
                  <div style={{ width: isLandscape ? 220 : 240, height: isLandscape ? 200 : 240 }}>
                    <OptIllus
                      frame={frame}
                      fps={fps}
                      width={isLandscape ? 220 : 240}
                      height={isLandscape ? 200 : 240}
                      accentColor={opt.color ?? theme.accent}
                    />
                  </div>
                ) : null}
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontWeight: 900,
                    fontSize: isLandscape ? 30 : 36,
                    color: theme.ink,
                    textAlign: "center",
                    lineHeight: 1.25,
                  }}
                >
                  {opt.label}
                </div>
              </div>
            );
          })}
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : (
          <div style={{ height: 10 }} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
