import React, { useEffect, useState } from "react";
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { continueRender, delayRender, staticFile } from "remotion";

export interface LottieOverlayProps {
  /** Either a built-in name ("sparkles", "pulse-rings", "orbit-dots", "check-burst", "wave-bars") or relative path ("lottie/custom.json"). */
  src: string;
  loop?: boolean;
  playbackRate?: number;
  style?: React.CSSProperties;
}

function normalizeLottiePath(src: string): string {
  const clean = src.replace(/^\/+/, "");
  if (clean.endsWith(".json")) return clean;
  return `lottie/${clean}.json`;
}

/**
 * Loads a Lottie JSON from the project's `public/` directory and renders it
 * frame-accurately in sync with Remotion's timeline. Fails gracefully if missing.
 */
export const LottieOverlay: React.FC<LottieOverlayProps> = ({
  src,
  loop = true,
  playbackRate = 1,
  style,
}) => {
  const [handle] = useState(() => delayRender(`Loading Lottie: ${src}`));
  const [data, setData] = useState<LottieAnimationData | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = staticFile(normalizeLottiePath(src));
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: LottieAnimationData) => {
        if (!cancelled) {
          setData(json);
        }
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [src, handle]);

  if (!data) return null;

  return (
    <Lottie
      animationData={data}
      loop={loop}
      playbackRate={playbackRate}
      style={{
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};
