import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { CartoonIcon } from "../components/CartoonIcons";
import { InfoPill } from "../components/InfoPill";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn, slideUp } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

/**
 * Historical origin / process / migration flow scene ("A -> B -> C").
 */
export const TimelineFlowScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  defaultTheme,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "paper-editorial");
  const bg = scene.background ?? theme.defaultBackground;
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.globe;

  const items = scene.flow?.items ?? ["Khởi nguồn", "Phát triển", "Hiện đại"];
  const illusAnim = popIn(frame, fps, 10);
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
          gap: isLandscape ? 16 : 24,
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
          ) : scene.flow?.badge ? (
            <InfoPill text={scene.flow.badge} icon="clock" theme={theme} compact={isLandscape} />
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        {/* Flow ribbon */}
        <div
          style={{
            display: "flex",
            flexDirection: isLandscape || items.length <= 2 ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            width: "100%",
            maxWidth: isLandscape ? 1620 : 900,
          }}
        >
          {items.map((item, idx) => {
            const anim = slideUp(frame, fps, 8 + idx * 10, 26);
            return (
              <React.Fragment key={idx}>
                <div
                  style={{
                    transform: `translateY(${anim.translateY}px)`,
                    opacity: anim.opacity,
                    backgroundColor: idx === items.length - 1 ? theme.accent : theme.cardBg,
                    color: idx === items.length - 1 ? (theme.isDark ? theme.ink : "#FFFFFF") : theme.textPrimary,
                    border: `4px solid ${theme.cardBorder}`,
                    borderRadius: 22,
                    padding: isLandscape ? "14px 24px" : "20px 30px",
                    fontFamily: FONTS.display,
                    fontWeight: 800,
                    fontSize: isLandscape ? 28 : 34,
                    textAlign: "center",
                    boxShadow: `0 6px 0 ${theme.ink}`,
                    minWidth: isLandscape ? 220 : 320,
                  }}
                >
                  {item}
                </div>
                {idx < items.length - 1 ? (
                  <div
                    style={{
                      transform:
                        isLandscape || items.length <= 2 ? "none" : "rotate(90deg)",
                      opacity: anim.opacity,
                    }}
                  >
                    <CartoonIcon name="arrow-right" size={40} ink={theme.isDark ? theme.accent : theme.ink} accent={theme.accent} />
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        {/* Supporting illustration */}
        <div
          style={{
            width: isWide ? 1420 : isLandscape ? 340 : 480,
            height: isWide ? 430 : isLandscape ? 340 : 480,
            transform: `scale(${illusAnim.scale})`,
            opacity: illusAnim.opacity,
          }}
        >
          <Illus
            frame={frame}
            fps={fps}
            width={isWide ? 1420 : 480}
            height={isWide ? 430 : 480}
            accentColor={theme.accent}
            extra={scene.illustrationProps}
          />
        </div>

        {isLandscape ? (
          <SubtitleBox cues={cues} theme={theme} isLandscape={true} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
