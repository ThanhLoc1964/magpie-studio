import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackground } from "../backgrounds/SceneBackground";
import { CartoonIcon } from "../components/CartoonIcons";
import { ChannelBadge } from "../components/ChannelBadge";
import { InfoPill } from "../components/InfoPill";
import { LottieOverlay } from "../components/LottieOverlay";
import { StampBadge } from "../components/StampBadge";
import { StatCard } from "../components/StatCard";
import { SubtitleBox } from "../components/SubtitleBox";
import { FONTS } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { popIn, slideUp } from "../motion";
import { getTheme } from "../themes";
import type { Motion25DSpec } from "../../types/storyboard";
import type { SceneRenderProps } from "./IntroHookScene";

export interface Parallax25DSceneProps extends SceneRenderProps {
  durationInFrames: number;
}

/**
 * True CSS 3D / 2.5D perspective + Lottie vector animation scene:
 * - `flip-cards`: 3D cards physically flipping along Y-axis mid-scene to reveal insights
 * - `tilt-deck`: Isometric tilted glass/paper card stack floating in Z-depth
 * - `parallax-layers`: Multi-depth Z-plane parallax stage with floating callouts & particles
 * - `kinetic-3d`: Extruded 3D perspective floor grid + pitched kinetic typography + Lottie burst
 */
export const Parallax25DScene: React.FC<Parallax25DSceneProps> = ({
  scene,
  cues,
  illustrations,
  channelName,
  showChannelBadge,
  defaultTheme,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const theme = getTheme(scene.theme ?? defaultTheme ?? "royal-finale");
  const bg = scene.background ?? theme.defaultBackground;
  const spec: Motion25DSpec = scene.motion25d ?? { variant: "tilt-deck" };
  const variant = spec.variant ?? "tilt-deck";
  const tilt = spec.tiltIntensity ?? 1;
  const t = frame / fps;

  const prog = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });
  const headAnim = slideUp(frame, fps, 4, 24);
  const cards =
    spec.cards && spec.cards.length > 0
      ? spec.cards
      : [
          {
            title: scene.heading || "Điểm nhấn 1",
            subtitle: scene.subheading || "Góc nhìn 2.5D trực quan",
            backTitle: "Sự thật bất ngờ",
            backText: "Dữ liệu chuyển động có chiều sâu giúp giữ chân người xem lâu hơn.",
            badge: "01",
          },
          {
            title: "Tác động thực tế",
            subtitle: "Chuyển cảnh mượt 3D",
            backTitle: "Kết quả nổi bật",
            backText: "Tăng độ nhận diện thương hiệu và tốc độ nắm bắt ý chính.",
            badge: "02",
          },
        ];

  const Illus =
    (scene.illustration && illustrations[scene.illustration]) ||
    BUILT_IN_ILLUSTRATIONS.sparkles;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Deep Background Layer with subtle parallax drift */}
      <AbsoluteFill
        style={{
          transform: `scale(1.08) translateX(${(Math.sin(t * 0.6) * 14 * tilt).toFixed(2)}px)`,
        }}
      >
        <SceneBackground type={bg} theme={theme} showHouse={scene.showHouse} />
      </AbsoluteFill>

      {/* Perspective floor grid for kinetic-3d & parallax depth */}
      {(variant === "kinetic-3d" || variant === "parallax-layers") ? (
        <div
          style={{
            position: "absolute",
            left: "-15%",
            right: "-15%",
            bottom: "-12%",
            height: "52%",
            perspective: 900,
            pointerEvents: "none",
            opacity: theme.isDark ? 0.42 : 0.25,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              transform: `rotateX(68deg) translateY(${((frame * 2.4) % 64).toFixed(1)}px)`,
              backgroundImage: `linear-gradient(${theme.accent}66 2px, transparent 2px), linear-gradient(90deg, ${theme.accent}66 2px, transparent 2px)`,
              backgroundSize: "64px 64px",
              maskImage: "linear-gradient(180deg, transparent 0%, black 50%, black 100%)",
              WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 50%, black 100%)",
            }}
          />
        </div>
      ) : null}

      {/* Floating ambient foreground depth orbs */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const left = ((i * 19 + 8) % 88) + Math.sin(t * 0.8 + i) * 3;
          const top = ((i * 23 + 12) % 74) + Math.cos(t * 0.9 + i * 1.3) * 4;
          const size = 18 + (i % 3) * 16;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${left}%`,
                top: `${top}%`,
                width: size,
                height: size,
                borderRadius: i % 2 === 0 ? "50%" : 8,
                background: i % 2 === 0 ? theme.accent : theme.rayA,
                opacity: 0.22,
                transform: `rotate(${frame * (i % 2 === 0 ? 1.2 : -1.1)}deg)`,
                filter: "blur(1px)",
              }}
            />
          );
        })}
      </AbsoluteFill>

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
          paddingLeft: 44,
          paddingRight: 44,
        }}
      >
        {/* Top HUD */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 10 : 16,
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
          {scene.heading && variant !== "kinetic-3d" ? (
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 900,
                fontSize: isLandscape ? 50 : 58,
                lineHeight: 1.16,
                color: theme.textPrimary,
                textAlign: "center",
                maxWidth: isLandscape ? "86%" : "94%",
              }}
            >
              {scene.heading}
            </div>
          ) : null}
        </div>

        {/* Center 2.5D Interactive Perspective Stage */}
        <div
          style={{
            position: "relative",
            flex: 1,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            perspective: 1300,
          }}
        >
          {scene.stamp ? (
            <div style={{ position: "absolute", top: 6, right: isLandscape ? 48 : 14, zIndex: 20 }}>
              <StampBadge text={scene.stamp.text} color={scene.stamp.color} />
            </div>
          ) : null}

          {variant === "flip-cards" ? (
            <div
              style={{
                display: "flex",
                flexDirection: isLandscape ? "row" : "column",
                gap: isLandscape ? 34 : 26,
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
              }}
            >
              {cards.slice(0, isLandscape ? 3 : 2).map((card, idx) => {
                const enter = popIn(frame, fps, 6 + idx * 7);
                const flipStart = Math.floor(durationInFrames * 0.34) + idx * 10;
                const flipSpring = spring({
                  frame: Math.max(0, frame - flipStart),
                  fps,
                  config: { damping: 14, stiffness: 80 },
                });
                const hasBack = Boolean(card.backTitle || card.backText);
                const rotY = hasBack ? flipSpring * 180 : Math.sin(t * 1.4 + idx) * 10 * tilt;
                const accent = card.color || (idx % 2 === 0 ? theme.accent : theme.rayA);
                const cardW = isLandscape ? 430 : 820;
                const cardH = isLandscape ? 370 : 320;

                return (
                  <div
                    key={idx}
                    style={{
                      width: cardW,
                      height: cardH,
                      perspective: 1100,
                      transform: `scale(${enter.scale})`,
                      opacity: enter.opacity,
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        position: "relative",
                        transformStyle: "preserve-3d",
                        transform: `rotateY(${rotY.toFixed(2)}deg) rotateX(${(Math.sin(t * 1.2 + idx) * 3.5 * tilt).toFixed(2)}deg)`,
                      }}
                    >
                      {/* Front face */}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          borderRadius: 30,
                          background: theme.cardBg,
                          border: `4px solid ${theme.cardBorder}`,
                          boxShadow: "0 22px 46px rgba(0,0,0,0.28)",
                          padding: 32,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: 14,
                          overflow: "hidden",
                        }}
                      >
                        {/* Sweeping glass light sheen */}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                            background: `linear-gradient(115deg, transparent ${((frame * 2.2 + idx * 35) % 140) - 35}%, rgba(255,255,255,0.22) ${((frame * 2.2 + idx * 35) % 140) - 18}%, transparent ${((frame * 2.2 + idx * 35) % 140)}%)`,
                          }}
                        />
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span
                            style={{
                              padding: "6px 16px",
                              borderRadius: 999,
                              background: accent,
                              color: "#FFFDF7",
                              fontFamily: FONTS.mono,
                              fontWeight: 800,
                              fontSize: 22,
                            }}
                          >
                            {card.badge || `0${idx + 1}`}
                          </span>
                          {card.icon ? <CartoonIcon name={card.icon} size={40} ink={theme.ink} accent={accent} /> : null}
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontWeight: 900,
                            fontSize: isLandscape ? 34 : 40,
                            color: theme.textPrimary,
                            lineHeight: 1.2,
                          }}
                        >
                          {card.title}
                        </div>
                        {card.subtitle ? (
                          <div
                            style={{
                              fontFamily: FONTS.body,
                              fontWeight: 600,
                              fontSize: isLandscape ? 23 : 27,
                              color: theme.textMuted,
                              lineHeight: 1.38,
                            }}
                          >
                            {card.subtitle}
                          </div>
                        ) : null}
                      </div>

                      {/* Back face (revealed on flip) */}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                          borderRadius: 30,
                          background: `linear-gradient(145deg, ${accent}, ${theme.skyBottom})`,
                          border: `4px solid #FFFDF7`,
                          boxShadow: "0 26px 52px rgba(0,0,0,0.36)",
                          padding: 32,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: 14,
                          overflow: "hidden",
                        }}
                      >
                        {/* Sweeping glass light sheen */}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                            background: `linear-gradient(115deg, transparent ${((frame * 2.2 + idx * 35) % 140) - 35}%, rgba(255,255,255,0.22) ${((frame * 2.2 + idx * 35) % 140) - 18}%, transparent ${((frame * 2.2 + idx * 35) % 140)}%)`,
                          }}
                        />
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontWeight: 900,
                            fontSize: isLandscape ? 34 : 40,
                            color: "#FFFDF7",
                            lineHeight: 1.2,
                          }}
                        >
                          {card.backTitle || card.title}
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.body,
                            fontWeight: 600,
                            fontSize: isLandscape ? 24 : 28,
                            color: "rgba(255,253,247,0.92)",
                            lineHeight: 1.4,
                          }}
                        >
                          {card.backText || card.subtitle || ""}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : variant === "tilt-deck" ? (
            <div
              style={{
                display: "flex",
                flexDirection: isLandscape ? "row" : "column",
                gap: isLandscape ? 26 : 22,
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                transformStyle: "preserve-3d",
                transform: `rotateX(${(7 * tilt + Math.sin(t * 1.1) * 3.5 * tilt).toFixed(2)}deg) rotateY(${(-8 * tilt + Math.cos(t * 0.9) * 5 * tilt).toFixed(2)}deg)`,
              }}
            >
              {cards.slice(0, 3).map((card, idx) => {
                const enter = spring({
                  frame: Math.max(0, frame - idx * 8),
                  fps,
                  config: { damping: 14, stiffness: 110 },
                });
                const accent = card.color || (idx === 0 ? theme.accent : theme.rayA);
                const floatZ = idx * 24 + Math.sin(t * 1.8 + idx) * 10;
                return (
                  <div
                    key={idx}
                    style={{
                      width: isLandscape ? 430 : 860,
                      borderRadius: 28,
                      padding: isLandscape ? "28px 26px" : "26px 32px",
                      background: theme.cardBg,
                      border: `4px solid ${theme.cardBorder}`,
                      borderLeft: `12px solid ${accent}`,
                      boxShadow: `0 22px 44px rgba(0,0,0,0.32)`,
                      transform: `translateZ(${floatZ.toFixed(1)}px) translateY(${interpolate(enter, [0, 1], [60, 0]).toFixed(1)}px)`,
                      opacity: enter,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span
                        style={{
                          padding: "4px 14px",
                          borderRadius: 999,
                          background: accent,
                          color: "#FFFDF7",
                          fontFamily: FONTS.mono,
                          fontWeight: 800,
                          fontSize: 20,
                        }}
                      >
                        {card.badge || `0${idx + 1}`}
                      </span>
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontWeight: 900,
                          fontSize: isLandscape ? 30 : 36,
                          color: theme.textPrimary,
                        }}
                      >
                        {card.title}
                      </div>
                    </div>
                    {card.subtitle ? (
                      <div
                        style={{
                          fontFamily: FONTS.body,
                          fontWeight: 600,
                          fontSize: isLandscape ? 22 : 26,
                          color: theme.textMuted,
                          lineHeight: 1.38,
                        }}
                      >
                        {card.subtitle}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : variant === "kinetic-3d" ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 24,
                transformStyle: "preserve-3d",
                transform: `rotateX(${interpolate(spring({ frame, fps, config: { damping: 14, stiffness: 90 } }), [0, 1], [48, 6 * tilt]).toFixed(2)}deg) rotateY(${(Math.sin(t * 1.1) * 7 * tilt).toFixed(2)}deg)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontWeight: 900,
                  fontSize: isLandscape ? 88 : 96,
                  lineHeight: 1.08,
                  textAlign: "center",
                  color: theme.textPrimary,
                  maxWidth: isLandscape ? 1400 : 920,
                  textShadow: `0 6px 0 ${theme.accent}, 0 18px 38px rgba(0,0,0,0.42)`,
                }}
              >
                {scene.heading || cards[0]?.title || "CHUYỂN ĐỘNG 2.5D"}
              </div>
              {scene.subheading ? (
                <div
                  style={{
                    fontFamily: FONTS.body,
                    fontWeight: 700,
                    fontSize: isLandscape ? 32 : 36,
                    color: theme.textMuted,
                    textAlign: "center",
                    maxWidth: "82%",
                  }}
                >
                  {scene.subheading}
                </div>
              ) : null}
            </div>
          ) : (
            /* parallax-layers */
            <div
              style={{
                position: "relative",
                width: isLandscape ? 1100 : 880,
                height: isLandscape ? 480 : 780,
                transformStyle: "preserve-3d",
                transform: `rotateY(${interpolate(prog, [0, 1], [-8 * tilt, 8 * tilt]).toFixed(2)}deg) rotateX(${(Math.sin(t) * 4 * tilt).toFixed(2)}deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Midground glass halo card */}
              <div
                style={{
                  position: "absolute",
                  inset: isLandscape ? "24px 120px" : "56px 44px",
                  borderRadius: 42,
                  background: theme.isDark
                    ? "rgba(15, 23, 42, 0.56)"
                    : "rgba(255, 255, 255, 0.56)",
                  border: `3px solid ${theme.accent}66`,
                  boxShadow: "0 30px 64px rgba(0,0,0,0.28)",
                  transform: "translateZ(-40px)",
                }}
              />

              {/* Center hero visual (media image OR SVG illustration) */}
              <div
                style={{
                  width: isLandscape ? 460 : 580,
                  height: isLandscape ? 420 : 580,
                  transform: `translateZ(35px) translateY(${(Math.sin(t * 2) * 10).toFixed(1)}px)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {scene.media?.src && scene.media.kind === "image" ? (
                  <Img
                    src={
                      scene.media.src.startsWith("http")
                        ? scene.media.src
                        : staticFile(scene.media.src.replace(/^\/+/, ""))
                    }
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: 32,
                      border: `4px solid ${theme.cardBorder}`,
                      boxShadow: "0 24px 48px rgba(0,0,0,0.38)",
                    }}
                  />
                ) : (
                  <Illus
                    frame={frame}
                    fps={fps}
                    width={540}
                    height={540}
                    accentColor={theme.accent}
                    extra={scene.illustrationProps}
                  />
                )}
              </div>

              {/* Foreground floating depth cards */}
              {cards.slice(0, 2).map((card, idx) => (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: idx === 0 ? 10 : undefined,
                    right: idx === 1 ? 10 : undefined,
                    top: idx === 0 ? 28 : undefined,
                    bottom: idx === 1 ? 28 : undefined,
                    maxWidth: isLandscape ? 340 : 410,
                    padding: "16px 22px",
                    borderRadius: 22,
                    background: theme.cardBg,
                    border: `3px solid ${card.color || theme.accent}`,
                    boxShadow: "0 18px 38px rgba(0,0,0,0.3)",
                    transform: `translateZ(${75 + idx * 18}px) translateY(${(Math.sin(t * 2.2 + idx * 2) * 8).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontWeight: 800,
                      fontSize: 24,
                      color: theme.textPrimary,
                    }}
                  >
                    {card.title}
                  </div>
                  {card.subtitle ? (
                    <div
                      style={{
                        fontFamily: FONTS.body,
                        fontWeight: 600,
                        fontSize: 19,
                        color: theme.textMuted,
                        marginTop: 4,
                      }}
                    >
                      {card.subtitle}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          {/* Optional Lottie Overlay synced to Remotion frame */}
          {spec.lottie ? (
            <div
              style={{
                position: "absolute",
                top: isLandscape ? -10 : 8,
                right: isLandscape ? 42 : 8,
                width: isLandscape ? 190 : 210,
                height: isLandscape ? 190 : 210,
                pointerEvents: "none",
                zIndex: 25,
              }}
            >
              <LottieOverlay src={spec.lottie} />
            </div>
          ) : null}
        </div>

        {/* Bottom HUD */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isLandscape ? 14 : 18,
            width: "100%",
          }}
        >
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
