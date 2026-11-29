import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type {
  IllustrationMap,
  SceneSpec,
  SubtitleCue,
} from "../../types/storyboard";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { ChannelBadge } from "../components/ChannelBadge";
import { InfoPill } from "../components/InfoPill";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn, slideUp } from "../motion";
import { getTheme } from "../themes";

export interface SceneRenderProps {
  scene: SceneSpec;
  cues: SubtitleCue[];
  illustrations: IllustrationMap;
  channelName?: string;
  showChannelBadge?: boolean;
  defaultTheme: SceneSpec["theme"];
}

export const IntroHookScene: React.FC<SceneRenderProps> = ({
  scene,
  cues,
  illustrations,
  channelName,
  showChannelBadge,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? "night-mystery");
  const bg = scene.background ?? theme.defaultBackground;
  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.mystery;

  const illusAnim = popIn(frame, fps, 6);
  const titleAnim = slideUp(frame, fps, 2, 24);
  const isWide = isLandscape && Boolean(scene.illustrationProps?.wide);

  return (
    <AbsoluteFill>
      <SceneBackground type={bg} theme={theme} showHouse={scene.showHouse} />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 32 : 120,
          paddingBottom: isLandscape ? 36 : 260,
          paddingLeft: 48,
          paddingRight: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 24,
            width: "100%",
          }}
        >
          {showChannelBadge && channelName ? (
            <ChannelBadge name={channelName} theme={theme} />
          ) : null}
          {scene.pill ? (
            <InfoPill text={scene.pill.text} icon={scene.pill.icon} theme={theme} compact={isLandscape} />
          ) : null}
          {scene.heading ? (
            <div
              style={{
                transform: `translateY(${titleAnim.translateY}px)`,
                opacity: titleAnim.opacity,
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: isLandscape ? 50 : 58,
                color: theme.accent,
                textAlign: "center",
                textShadow: "0 4px 16px rgba(0,0,0,0.4)",
                maxWidth: "90%",
              }}
            >
              {scene.heading}
            </div>
          ) : null}
          {!isLandscape ? (
            <SubtitleBox cues={cues} theme={theme} isLandscape={false} />
          ) : null}
        </div>

        <div
          style={{
            width: isWide ? 1360 : isLandscape ? 460 : 620,
            height: isWide ? 470 : isLandscape ? 460 : 620,
            transform: `scale(${illusAnim.scale})`,
            opacity: illusAnim.opacity,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Illus
            frame={frame}
            fps={fps}
            width={isWide ? 1360 : 620}
            height={isWide ? 470 : 620}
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
