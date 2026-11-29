import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { ChannelBadge } from "../components/ChannelBadge";
import { InfoPill } from "../components/InfoPill";
import { LottieOverlay } from "../components/LottieOverlay";
import { StampBadge } from "../components/StampBadge";
import { StatCard } from "../components/StatCard";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { popIn, slideUp } from "../motion";
import { getTheme } from "../themes";
import type {
  MediaLayout,
  MediaMotion,
  MediaOverlay,
  SceneMediaSpec,
} from "../../types/storyboard";
import type { SceneRenderProps } from "./IntroHookScene";

export interface MediaStorySceneProps extends SceneRenderProps {
  durationInFrames: number;
}

function computeKenBurns(
  motion: MediaMotion,
  frame: number,
  durationInFrames: number
): string {
  const prog = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });

  switch (motion) {
    case "zoom-in": {
      const s = interpolate(prog, [0, 1], [1.0, 1.15]);
      return `scale(${s.toFixed(4)})`;
    }
    case "zoom-out": {
      const s = interpolate(prog, [0, 1], [1.16, 1.0]);
      return `scale(${s.toFixed(4)})`;
    }
    case "pan-left": {
      const tx = interpolate(prog, [0, 1], [3.5, -3.5]);
      return `scale(1.12) translateX(${tx.toFixed(3)}%)`;
    }
    case "pan-right": {
      const tx = interpolate(prog, [0, 1], [-3.5, 3.5]);
      return `scale(1.12) translateX(${tx.toFixed(3)}%)`;
    }
    case "pan-up": {
      const ty = interpolate(prog, [0, 1], [3.2, -3.2]);
      return `scale(1.12) translateY(${ty.toFixed(3)}%)`;
    }
    case "drift": {
      const tx = interpolate(prog, [0, 1], [-2.5, 2.5]);
      const ty = interpolate(prog, [0, 1], [1.8, -1.8]);
      const s = interpolate(prog, [0, 1], [1.06, 1.14]);
      return `scale(${s.toFixed(4)}) translate(${tx.toFixed(3)}%, ${ty.toFixed(3)}%)`;
    }
    case "static":
    default:
      return "scale(1)";
  }
}

const AtmosphericOverlay: React.FC<{
  overlay: MediaOverlay;
  frame: number;
  fps: number;
  accent: string;
}> = ({ overlay, frame, fps, accent }) => {
  if (overlay === "none") return null;

  const t = frame / fps;

  if (overlay === "warm-dust") {
    const motes = Array.from({ length: 18 }, (_, i) => {
      const seed = (i * 137.5) % 100;
      const x = (seed + Math.sin(t * 0.45 + i) * 6 + 100) % 100;
      const y = (100 - ((i * 29 + t * (6 + (i % 4) * 2.5)) % 110) + 110) % 110;
      const r = 2.5 + (i % 4) * 2.1;
      const op = 0.25 + ((Math.sin(t * 1.8 + i * 1.4) + 1) / 2) * 0.5;
      return { x, y, r, op };
    });

    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.45) 100%)",
          }}
        />
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {motes.map((m, idx) => (
            <circle
              key={idx}
              cx={m.x}
              cy={m.y}
              r={m.r * 0.14}
              fill={idx % 3 === 0 ? "#FFF4D6" : accent}
              opacity={m.op}
            />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  if (overlay === "light-leak") {
    const shift = Math.sin(t * 0.9) * 10;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at ${18 + shift}% 14%, rgba(251, 191, 36, 0.34), transparent 52%), radial-gradient(ellipse at ${84 - shift}% 82%, rgba(244, 63, 94, 0.26), transparent 48%)`,
            mixBlendMode: "screen",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (overlay === "film-grain") {
    const scanY = (frame * 7) % 100;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)",
            backgroundPosition: `0 ${scanY}px`,
            opacity: 0.65,
          }}
        />
      </AbsoluteFill>
    );
  }

  // Default: vignette
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "radial-gradient(circle at 50% 45%, transparent 44%, rgba(0,0,0,0.52) 100%)",
      }}
    />
  );
};

const MediaElement: React.FC<{
  media: SceneMediaSpec;
  fps: number;
  transform: string;
  accent: string;
  bgPrimary: string;
  bgSecondary: string;
}> = ({ media, fps, transform, accent, bgPrimary, bgSecondary }) => {
  const fit = media.fit ?? "cover";

  if (!media.src) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle at 32% 28%, ${accent}55, transparent 58%), linear-gradient(145deg, ${bgPrimary}, ${bgSecondary})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 48,
          textAlign: "center",
          transform,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 22,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: "#F8FAFC",
            opacity: 0.72,
            marginBottom: 14,
          }}
        >
          {media.kind === "video" ? "B-ROLL VIDEO SLOT" : "AI ARTWORK SLOT"}
        </div>
        {media.prompt || media.stockQuery ? (
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 28,
              color: "#E2E8F0",
              maxWidth: "82%",
              lineHeight: 1.45,
              opacity: 0.9,
            }}
          >
            {media.prompt || media.stockQuery}
          </div>
        ) : null}
      </div>
    );
  }

  const resolvedSrc = media.src.startsWith("http")
    ? media.src
    : staticFile(media.src.replace(/^\/+/, ""));

  if (media.kind === "lottie") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform,
        }}
      >
        <LottieOverlay src={media.src} loop={media.loop !== false} />
      </div>
    );
  }

  if (media.kind === "video") {
    return (
      <OffthreadVideo
        src={resolvedSrc}
        startFrom={media.startFromSec ? Math.round(media.startFromSec * fps) : 0}
        playbackRate={media.playbackRate ?? 1}
        muted={media.muted !== false}
        volume={media.muted === false ? (media.volume ?? 0.35) : 0}
        style={{
          width: "100%",
          height: "100%",
          objectFit: fit,
          transform,
        }}
      />
    );
  }

  return (
    <Img
      src={resolvedSrc}
      style={{
        width: "100%",
        height: "100%",
        objectFit: fit,
        transform,
      }}
    />
  );
};

/**
 * Versatile Media Story scene supporting:
 * 1) AI-generated artwork (Storybook / Anime / Cinema / 3D Pixar) with Ken Burns camera motion
 * 2) Real Video B-Roll & Screen Recordings (<OffthreadVideo>) with fullscreen, framed, phone-frame, or browser-frame chrome
 */
export const MediaStoryScene: React.FC<MediaStorySceneProps> = ({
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
  const theme = getTheme(scene.theme ?? defaultTheme ?? "night-mystery");
  const media: SceneMediaSpec = scene.media ?? { kind: "image" };
  const layout: MediaLayout = media.layout ?? "fullscreen";
  const motion: MediaMotion =
    media.motion ?? (media.kind === "video" ? "static" : "zoom-in");
  const overlay: MediaOverlay = media.overlay ?? "vignette";
  const dim = media.dim ?? (layout === "fullscreen" ? 0.34 : 0.14);

  const transform = computeKenBurns(motion, frame, durationInFrames);
  const headAnim = slideUp(frame, fps, 4, 22);
  const cardAnim = popIn(frame, fps, 5);

  const isFullscreen = layout === "fullscreen";
  const bg = scene.background ?? theme.defaultBackground;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.skyTop }}>
      {!isFullscreen ? (
        <SceneBackground type={bg} theme={theme} showHouse={scene.showHouse} />
      ) : (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <MediaElement
            media={media}
            fps={fps}
            transform={transform}
            accent={theme.accent}
            bgPrimary={theme.skyTop}
            bgSecondary={theme.skyBottom}
          />
          <AbsoluteFill
            style={{
              background: `linear-gradient(180deg, rgba(4,7,14,${Math.min(0.85, dim + 0.34)}) 0%, rgba(4,7,14,${dim * 0.45}) 34%, rgba(4,7,14,${dim * 0.4}) 62%, rgba(4,7,14,${Math.min(0.9, dim + 0.46)}) 100%)`,
            }}
          />
          <AtmosphericOverlay
            overlay={overlay}
            frame={frame}
            fps={fps}
            accent={theme.accent}
          />
        </AbsoluteFill>
      )}

      {showChannelBadge && channelName ? (
        <ChannelBadge name={channelName} theme={theme} />
      ) : null}

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isLandscape ? 38 : 150,
          paddingBottom: isLandscape ? 36 : 240,
          paddingLeft: 46,
          paddingRight: 46,
        }}
      >
        {/* Top HUD */}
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
                fontSize: isLandscape ? 52 : 60,
                lineHeight: 1.16,
                color: isFullscreen ? "#FFFDF7" : theme.textPrimary,
                textAlign: "center",
                maxWidth: isLandscape ? "84%" : "94%",
                textShadow: isFullscreen
                  ? "0 6px 26px rgba(0, 0, 0, 0.72)"
                  : undefined,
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
                color: isFullscreen ? "rgba(255,253,247,0.88)" : theme.textMuted,
                textAlign: "center",
                maxWidth: "85%",
                textShadow: isFullscreen
                  ? "0 3px 14px rgba(0, 0, 0, 0.65)"
                  : undefined,
              }}
            >
              {scene.subheading}
            </div>
          ) : null}
        </div>

        {/* Framed / Phone / Browser / Split Media Stage */}
        {!isFullscreen ? (
          <div
            style={{
              position: "relative",
              flex: 1,
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 18,
              marginBottom: 18,
              transform: `scale(${cardAnim.scale})`,
              opacity: cardAnim.opacity,
            }}
          >
            {layout === "phone-frame" ? (
              <div
                style={{
                  width: isLandscape ? 320 : 540,
                  height: isLandscape ? 560 : 920,
                  borderRadius: 54,
                  background: "#0F172A",
                  padding: 16,
                  border: "4px solid #334155",
                  boxShadow: "0 28px 64px rgba(0,0,0,0.45)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 24,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 110,
                    height: 24,
                    borderRadius: 999,
                    background: "#020617",
                    zIndex: 4,
                  }}
                />
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 40,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <MediaElement
                    media={media}
                    fps={fps}
                    transform={transform}
                    accent={theme.accent}
                    bgPrimary={theme.skyTop}
                    bgSecondary={theme.skyBottom}
                  />
                </div>
              </div>
            ) : layout === "browser-frame" ? (
              <div
                style={{
                  width: isLandscape ? 1280 : 940,
                  height: isLandscape ? 600 : 620,
                  borderRadius: 24,
                  background: "#0F172A",
                  border: "3px solid rgba(148,163,184,0.35)",
                  boxShadow: "0 28px 64px rgba(0,0,0,0.42)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    height: 44,
                    background: "#1E293B",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0 18px",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <span style={{ width: 13, height: 13, borderRadius: "50%", background: "#EF4444" }} />
                  <span style={{ width: 13, height: 13, borderRadius: "50%", background: "#F59E0B" }} />
                  <span style={{ width: 13, height: 13, borderRadius: "50%", background: "#22C55E" }} />
                  <div
                    style={{
                      marginLeft: 16,
                      flex: 1,
                      maxWidth: 480,
                      height: 24,
                      borderRadius: 999,
                      background: "rgba(15,23,42,0.7)",
                      color: "#94A3B8",
                      fontFamily: FONTS.mono,
                      fontSize: 13,
                      display: "flex",
                      alignItems: "center",
                      padding: "0 14px",
                    }}
                  >
                    {scene.pill?.text || "screen-recording.mp4"}
                  </div>
                </div>
                <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
                  <MediaElement
                    media={media}
                    fps={fps}
                    transform={transform}
                    accent={theme.accent}
                    bgPrimary={theme.skyTop}
                    bgSecondary={theme.skyBottom}
                  />
                </div>
              </div>
            ) : (
              /* framed / split-top */
              <div
                style={{
                  width: isLandscape ? 1240 : 920,
                  height:
                    layout === "split-top"
                      ? isLandscape
                        ? 480
                        : 760
                      : isLandscape
                        ? 580
                        : 860,
                  borderRadius: 32,
                  overflow: "hidden",
                  border: `5px solid ${theme.cardBorder}`,
                  boxShadow: "0 26px 56px rgba(0, 0, 0, 0.34)",
                  position: "relative",
                }}
              >
                <MediaElement
                  media={media}
                  fps={fps}
                  transform={transform}
                  accent={theme.accent}
                  bgPrimary={theme.skyTop}
                  bgSecondary={theme.skyBottom}
                />
                <AtmosphericOverlay
                  overlay={overlay}
                  frame={frame}
                  fps={fps}
                  accent={theme.accent}
                />
              </div>
            )}

            {scene.stamp ? (
              <div style={{ position: "absolute", top: 10, right: isLandscape ? 80 : 20, zIndex: 10 }}>
                <StampBadge text={scene.stamp.text} color={scene.stamp.color} />
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Optional Lottie decorative corner burst */}
        {scene.motion25d?.lottie ? (
          <div
            style={{
              position: "absolute",
              top: isLandscape ? 40 : 120,
              right: 40,
              width: 170,
              height: 170,
              pointerEvents: "none",
              opacity: 0.9,
            }}
          >
            <LottieOverlay src={scene.motion25d.lottie} />
          </div>
        ) : null}

        {/* Bottom HUD: Stats + Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 20,
            width: "100%",
          }}
        >
          {isFullscreen && scene.stamp ? (
            <div style={{ alignSelf: "flex-end", marginRight: 16 }}>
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
          ) : null}

          <SubtitleBox cues={cues} theme={theme} isLandscape={isLandscape} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
