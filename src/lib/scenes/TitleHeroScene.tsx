import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { ChannelBadge } from "../components/ChannelBadge";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn, slideUp } from "../motion";
import { getTheme } from "../themes";
import type { SceneRenderProps } from "./IntroHookScene";

export const TitleHeroScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  channelName,
  showChannelBadge,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? "sunburst-amber");
  const bg = scene.background ?? "sunburst";
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.lightbulb;

  const titleAnim = popIn(frame, fps, 4);
  const subAnim = slideUp(frame, fps, 10, 22);
  const illusAnim = popIn(frame, fps, 8);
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
          paddingTop: isLandscape ? 28 : 120,
          paddingBottom: isLandscape ? 34 : 250,
          paddingLeft: 48,
          paddingRight: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 20,
            width: "100%",
          }}
        >
          {showChannelBadge && channelName ? (
            <ChannelBadge name={channelName} theme={theme} />
          ) : null}

          <div
            style={{
              transform: `scale(${titleAnim.scale})`,
              opacity: titleAnim.opacity,
              backgroundColor: theme.cardBg,
              border: `5px solid ${theme.cardBorder}`,
              borderRadius: 28,
              padding: isLandscape ? "16px 46px" : "24px 44px",
              boxShadow: `0 10px 0 ${theme.ink}`,
              textAlign: "center",
              maxWidth: "92%",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: isLandscape ? 50 : 66,
                lineHeight: 1.12,
                color: theme.textPrimary,
                textTransform: "uppercase",
                letterSpacing: "0.01em",
              }}
            >
              {scene.heading ?? "CHỦ ĐỀ HÔM NAY"}
            </div>
            {scene.subheading ? (
              <div
                style={{
                  marginTop: 8,
                  transform: `translateY(${subAnim.translateY}px)`,
                  opacity: subAnim.opacity,
                  fontFamily: FONTS.body,
                  fontWeight: 700,
                  fontSize: isLandscape ? 26 : 34,
                  color: theme.accent,
                }}
              >
                {scene.subheading}
              </div>
            ) : null}
          </div>

          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        <div
          style={{
            width: isWide ? 1360 : isLandscape ? 460 : 640,
            height: isWide ? 440 : isLandscape ? 460 : 640,
            transform: `scale(${illusAnim.scale})`,
            opacity: illusAnim.opacity,
          }}
        >
          <Illus
            frame={frame}
            fps={fps}
            width={isWide ? 1360 : 640}
            height={isWide ? 440 : 640}
            accentColor={theme.accent}
            extra={scene.illustrationProps}
          />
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
