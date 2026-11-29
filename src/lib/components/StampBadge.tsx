import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../fonts";
import { popIn } from "../motion";

export interface StampBadgeProps {
  text: string;
  color?: string;
  delayFrames?: number;
}

/**
 * Tilted editorial stamp (like "TRUYỀN THUYẾT", "SỰ THẬT", "HIẾM GẶP").
 */
export const StampBadge: React.FC<StampBadgeProps> = ({
  text,
  color = "#C83E37",
  delayFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anim = popIn(frame, fps, delayFrames);

  return (
    <div
      style={{
        display: "inline-block",
        transform: `rotate(-6deg) scale(${anim.scale})`,
        opacity: anim.opacity,
        border: `5px solid ${color}`,
        borderRadius: 14,
        padding: "8px 24px",
        color,
        backgroundColor: "rgba(255, 250, 240, 0.92)",
        fontFamily: FONTS.display,
        fontWeight: 900,
        fontSize: 32,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        boxShadow: "0 6px 0 rgba(0,0,0,0.14)",
      }}
    >
      {text}
    </div>
  );
};
