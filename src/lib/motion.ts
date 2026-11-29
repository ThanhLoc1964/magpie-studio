import { Easing, interpolate, spring } from "remotion";

export const SPRING_SNAPPY = {
  damping: 14,
  stiffness: 180,
  mass: 0.7,
};

export const SPRING_BOUNCY = {
  damping: 11,
  stiffness: 150,
  mass: 0.85,
};

export const SPRING_SMOOTH = {
  damping: 20,
  stiffness: 120,
  mass: 0.9,
};

/** Scale & opacity pop-in entrance (0 -> 1) */
export function popIn(frame: number, fps: number, delayFrames = 0) {
  const f = Math.max(0, frame - delayFrames);
  const progress = spring({ frame: f, fps, config: SPRING_BOUNCY });
  return {
    scale: interpolate(progress, [0, 1], [0.72, 1]),
    opacity: interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
  };
}

/** Smooth slide-up + fade-in entrance */
export function slideUp(
  frame: number,
  fps: number,
  delayFrames = 0,
  distancePx = 42
) {
  const f = Math.max(0, frame - delayFrames);
  const progress = spring({ frame: f, fps, config: SPRING_SNAPPY });
  return {
    translateY: interpolate(progress, [0, 1], [distancePx, 0]),
    opacity: interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" }),
  };
}

/** Gentle continuous idle float for illustrated characters/objects */
export function floatY(frame: number, fps: number, amplitude = 8, periodSec = 2.6) {
  const phase = (frame / fps / periodSec) * Math.PI * 2;
  return Math.sin(phase) * amplitude;
}

/** Subtle continuous cartoon tilt/wiggle in degrees */
export function gentleTilt(frame: number, fps: number, maxDeg = 2.4, periodSec = 3.2) {
  const phase = (frame / fps / periodSec) * Math.PI * 2;
  return Math.sin(phase) * maxDeg;
}

/** Smooth scene-level fade in & fade out envelope */
export function sceneEnvelope(
  frame: number,
  durationInFrames: number,
  fadeFrames = 8
): number {
  if (durationInFrames <= fadeFrames * 2) return 1;
  const fadeIn = interpolate(frame, [0, fadeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeFrames, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    }
  );
  return Math.min(fadeIn, fadeOut);
}
