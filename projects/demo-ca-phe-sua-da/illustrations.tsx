import React from "react";
import type { IllustrationMap, IllustrationRenderProps } from "../../src/types/storyboard";
import { floatY, gentleTilt } from "../../src/lib/motion";

const INK = "#2C1E14";

/**
 * Dramatic silhouetted iced coffee glass with glowing aroma curls for IntroHook.
 */
const CoffeeSilhouette: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#FFD166",
}) => {
  const t = frame / fps;
  const dy = floatY(frame, fps, 9, 2.5);
  const steamShift = (t * 28) % 36;

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <g transform={`translate(0, ${dy})`}>
        {/* Subtle golden halo */}
        <circle cx="210" cy="220" r="142" fill={accentColor} opacity="0.14" />

        {/* Rising glowing aroma wisps */}
        <g
          stroke={accentColor}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.88"
        >
          <path
            d={`M170 ${122 - steamShift * 0.5} Q156 ${92 - steamShift * 0.5} 174 ${66 - steamShift * 0.5}`}
          />
          <path
            d={`M210 ${112 - steamShift * 0.6} Q228 ${82 - steamShift * 0.6} 206 ${52 - steamShift * 0.6}`}
          />
          <path
            d={`M250 ${124 - steamShift * 0.45} Q264 ${94 - steamShift * 0.45} 246 ${68 - steamShift * 0.45}`}
          />
        </g>

        {/* Straw */}
        <path
          d="M250 144 L286 74 L318 82"
          fill="none"
          stroke={accentColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dark glass silhouette */}
        <path
          d="M126 144 H294 L272 344 C270 356 260 364 248 364 H172 C160 364 150 356 148 344 Z"
          fill="#11152B"
          stroke={accentColor}
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Glowing playful eyes */}
        <circle cx="186" cy="238" r="10" fill={accentColor} />
        <circle cx="234" cy="238" r="10" fill={accentColor} />
        <circle cx="190" cy="234" r="3.5" fill="#FFFFFF" />
        <circle cx="238" cy="234" r="3.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/**
 * Cheerful flat-vector Vietnamese Iced Coffee mascot with ice cubes & condensed milk layer.
 */
const CoffeeCupMascot: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
}) => {
  const dy = floatY(frame, fps, 10, 2.4);
  const tilt = gentleTilt(frame, fps, 2.8, 2.8);
  const isBlinking = frame % 96 > 91;

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      {/* Ground shadow */}
      <ellipse cx="210" cy="378" rx="112" ry="20" fill="rgba(0,0,0,0.18)" />

      <g transform={`translate(210, ${220 + dy}) rotate(${tilt}) translate(-210, -220)`}>
        {/* Red-white striped straw */}
        <path
          d="M248 134 L286 58 L322 68"
          fill="none"
          stroke={INK}
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M248 134 L286 58 L322 68"
          fill="none"
          stroke="#EF4444"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Glass outer body */}
        <path
          d="M120 132 H300 L276 346 C274 358 264 366 250 366 H170 C156 366 146 358 144 346 Z"
          fill="#FFF9EE"
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />

        {/* Coffee liquid body */}
        <path
          d="M132 168 H288 L270 320 H150 Z"
          fill="#8B4A22"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Creamy condensed milk bottom layer */}
        <path
          d="M150 314 H270 L266 344 C264 352 257 358 248 358 H172 C163 358 156 352 154 344 Z"
          fill="#F9E5C0"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Foam top */}
        <ellipse cx="210" cy="168" rx="78" ry="16" fill="#C98A55" stroke={INK} strokeWidth="5" />

        {/* Ice cubes */}
        <rect
          x="152"
          y="150"
          width="42"
          height="42"
          rx="9"
          fill="#E0F2FE"
          stroke={INK}
          strokeWidth="5"
          transform="rotate(-12 173 171)"
        />
        <rect
          x="212"
          y="146"
          width="44"
          height="44"
          rx="9"
          fill="#BAE6FD"
          stroke={INK}
          strokeWidth="5"
          transform="rotate(14 234 168)"
        />

        {/* Glass shine */}
        <path
          d="M142 192 L154 294"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Friendly cartoon face */}
        {isBlinking ? (
          <g stroke={INK} strokeWidth="5.5" strokeLinecap="round">
            <line x1="176" y1="244" x2="194" y2="244" />
            <line x1="226" y1="244" x2="244" y2="244" />
          </g>
        ) : (
          <>
            <circle cx="185" cy="244" r="9" fill={INK} />
            <circle cx="235" cy="244" r="9" fill={INK} />
            <circle cx="188" cy="240" r="3" fill="#FFFFFF" />
            <circle cx="238" cy="240" r="3" fill="#FFFFFF" />
          </>
        )}
        <ellipse cx="164" cy="258" rx="11" ry="6" fill="#F97316" opacity="0.55" />
        <ellipse cx="256" cy="258" rx="11" ry="6" fill="#F97316" opacity="0.55" />
        <path
          d="M196 264 Q210 278 224 264"
          fill="none"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

/**
 * Traditional Vietnamese stainless-steel coffee Phin dripping dark drops into a glass.
 */
const CoffeePhin: React.FC<IllustrationRenderProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const dropProgress = (t * 1.15) % 1;
  const dropY = 212 + dropProgress * 66;
  const dropOpacity = dropProgress < 0.88 ? 1 : 1 - (dropProgress - 0.88) / 0.12;
  const dy = floatY(frame, fps, 6, 3.0);

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="376" rx="120" ry="20" fill="rgba(0,0,0,0.17)" />

      <g transform={`translate(0, ${dy})`}>
        {/* Glass below */}
        <path
          d="M140 210 H280 L264 352 C262 362 254 368 242 368 H178 C166 368 158 362 156 352 Z"
          fill="#FFF8EC"
          stroke={INK}
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        {/* Condensed milk + coffee pooling at bottom */}
        <path
          d="M150 282 H270 L264 334 H156 Z"
          fill="#5C2D12"
          stroke={INK}
          strokeWidth="5"
        />
        <path
          d="M156 330 H264 L261 352 C260 358 254 362 246 362 H174 C166 362 160 358 159 352 Z"
          fill="#F9E5BE"
          stroke={INK}
          strokeWidth="5"
        />

        {/* Animated coffee drip */}
        <path
          d={`M210 ${dropY - 12} C210 ${dropY - 12} 220 ${dropY + 4} 220 ${dropY + 10} C220 ${dropY + 16} 215.5 ${dropY + 20} 210 ${dropY + 20} C204.5 ${dropY + 20} 200 ${dropY + 16} 200 ${dropY + 10} C200 ${dropY + 4} 210 ${dropY - 12} 210 ${dropY - 12} Z`}
          fill="#4A210B"
          stroke={INK}
          strokeWidth="3.5"
          opacity={dropOpacity}
        />

        {/* Phin base saucer */}
        <rect
          x="114"
          y="194"
          width="192"
          height="18"
          rx="9"
          fill="#CBD5E1"
          stroke={INK}
          strokeWidth="6"
        />

        {/* Phin chamber */}
        <rect
          x="146"
          y="104"
          width="128"
          height="90"
          rx="8"
          fill="#E2E8F0"
          stroke={INK}
          strokeWidth="6.5"
        />
        {/* Handle */}
        <path
          d="M274 124 H298 C312 124 316 134 316 148 C316 162 310 172 296 172 H274"
          fill="none"
          stroke={INK}
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Metallic highlight */}
        <line x1="168" y1="118" x2="168" y2="180" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.8" />

        {/* Phin lid + knob */}
        <rect
          x="136"
          y="88"
          width="148"
          height="18"
          rx="9"
          fill="#94A3B8"
          stroke={INK}
          strokeWidth="6"
        />
        <circle cx="210" cy="76" r="14" fill="#CBD5E1" stroke={INK} strokeWidth="6" />

        {/* Coffee beans around base */}
        <g transform="translate(88, 344) rotate(-25)">
          <ellipse cx="0" cy="0" rx="22" ry="15" fill="#6F3B1B" stroke={INK} strokeWidth="5" />
          <path d="M-18 0 Q0 -8 18 0" fill="none" stroke={INK} strokeWidth="3.5" />
        </g>
        <g transform="translate(332, 346) rotate(22)">
          <ellipse cx="0" cy="0" rx="22" ry="15" fill="#6F3B1B" stroke={INK} strokeWidth="5" />
          <path d="M-18 0 Q0 8 18 0" fill="none" stroke={INK} strokeWidth="3.5" />
        </g>
      </g>
    </svg>
  );
};

/**
 * Dynamic variant cup used in ShowcaseSwatchesScene (switches colors & topping cleanly!).
 */
const CoffeeVariant: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#9A5B2C",
  variant = "classic",
}) => {
  const dy = floatY(frame, fps, 8, 2.4);
  const isEgg = variant === "egg";
  const isBacXiu = variant === "bacxiu";

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="368" rx="115" ry="20" fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0, ${dy})`}>
        {/* Cup handle for egg coffee, straw for iced drinks */}
        {isEgg ? (
          <path
            d="M286 196 H318 C342 196 350 218 350 242 C350 268 338 286 312 286 H280"
            fill="none"
            stroke={INK}
            strokeWidth="12"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M250 138 L286 64 L318 74"
            fill="none"
            stroke={INK}
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Outer glass / cup */}
        <path
          d={
            isEgg
              ? "M122 162 H298 L284 328 C280 348 264 360 244 360 H176 C156 360 140 348 136 328 Z"
              : "M122 136 H298 L274 344 C272 356 262 364 248 364 H172 C158 364 148 356 146 344 Z"
          }
          fill="#FFFDF7"
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />

        {/* Drink body dynamically colored by swatch accentColor */}
        <path
          d={
            isEgg
              ? "M136 226 H284 L276 324 C274 340 262 350 246 350 H174 C158 350 146 340 144 324 Z"
              : "M134 176 H286 L266 342 C264 350 256 356 246 356 H174 C164 356 156 350 154 342 Z"
          }
          fill={isEgg ? "#5B2C11" : accentColor}
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Top cream layer for Egg Coffee OR heavy milk layer for Bac Xiu */}
        {isEgg ? (
          <path
            d="M128 176 C132 146 168 134 210 134 C252 134 288 146 292 176 C294 202 284 226 284 226 H136 C136 226 126 202 128 176 Z"
            fill="#FDE047"
            stroke={INK}
            strokeWidth="6"
          />
        ) : isBacXiu ? (
          <path
            d="M144 256 H276 L266 342 C264 350 256 356 246 356 H174 C164 356 156 350 154 342 Z"
            fill="#FFF3D6"
            stroke={INK}
            strokeWidth="5"
          />
        ) : (
          <g>
            <rect
              x="156"
              y="158"
              width="38"
              height="38"
              rx="8"
              fill="#E0F2FE"
              stroke={INK}
              strokeWidth="4.5"
              transform="rotate(-10 175 177)"
            />
            <rect
              x="218"
              y="156"
              width="38"
              height="38"
              rx="8"
              fill="#BAE6FD"
              stroke={INK}
              strokeWidth="4.5"
              transform="rotate(14 237 175)"
            />
          </g>
        )}

        {/* Cute eyes */}
        <circle cx="186" cy="272" r="8.5" fill={INK} />
        <circle cx="234" cy="272" r="8.5" fill={INK} />
        <path
          d="M196 294 Q210 306 224 294"
          fill="none"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

const PhoBowl: React.FC<IllustrationRenderProps> = ({ frame, fps }) => {
  const dy = floatY(frame, fps, 6, 2.5);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="348" rx="112" ry="18" fill="rgba(0,0,0,0.14)" />
      <g transform={`translate(0, ${dy})`}>
        {/* Steam */}
        <g stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.65">
          <path d="M164 134 Q152 108 168 86" />
          <path d="M210 126 Q224 98 206 74" />
          <path d="M256 134 Q268 108 252 86" />
        </g>
        {/* Chopsticks */}
        <line x1="252" y1="186" x2="348" y2="112" stroke="#92400E" strokeWidth="10" strokeLinecap="round" />
        <line x1="268" y1="198" x2="358" y2="138" stroke="#92400E" strokeWidth="10" strokeLinecap="round" />
        {/* Bowl */}
        <path
          d="M84 196 H336 C332 284 282 326 210 326 C138 326 88 284 84 196 Z"
          fill="#FFF8EC"
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Decorative blue stripe */}
        <path d="M100 236 H320" stroke="#2563EB" strokeWidth="10" strokeLinecap="round" />
        {/* Broth & herbs */}
        <ellipse cx="210" cy="196" rx="126" ry="30" fill="#D99B4E" stroke={INK} strokeWidth="6" />
        <ellipse cx="176" cy="192" rx="34" ry="14" fill="#9A3412" stroke={INK} strokeWidth="4" />
        <ellipse cx="238" cy="198" rx="30" ry="12" fill="#9A3412" stroke={INK} strokeWidth="4" />
        <circle cx="152" cy="204" r="9" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
        <circle cx="212" cy="184" r="9" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
        <circle cx="268" cy="190" r="8" fill="#22C55E" stroke={INK} strokeWidth="3.5" />
      </g>
    </svg>
  );
};

const BanhMi: React.FC<IllustrationRenderProps> = ({ frame, fps }) => {
  const dy = floatY(frame, fps, 6, 2.5);
  const tilt = gentleTilt(frame, fps, 2.5, 2.8);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="348" rx="116" ry="18" fill="rgba(0,0,0,0.14)" />
      <g transform={`translate(210, ${220 + dy}) rotate(${tilt - 14}) translate(-210, -220)`}>
        {/* Bread loaf */}
        <rect x="64" y="152" width="292" height="124" rx="62" fill="#E6A145" stroke={INK} strokeWidth="7" />
        {/* Filling peeking out */}
        <path
          d="M94 214 Q142 184 186 210 Q232 182 276 210 Q308 192 330 214"
          fill="none"
          stroke="#22C55E"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M116 218 Q166 202 212 218 Q258 202 308 218"
          fill="none"
          stroke="#EF4444"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Golden crust slashes */}
        <g stroke="#B45309" strokeWidth="7" strokeLinecap="round">
          <line x1="126" y1="168" x2="156" y2="188" />
          <line x1="196" y1="164" x2="226" y2="184" />
          <line x1="266" y1="168" x2="296" y2="188" />
        </g>
      </g>
    </svg>
  );
};

export const ILLUSTRATIONS: IllustrationMap = {
  coffeeSilhouette: CoffeeSilhouette,
  coffeeCupMascot: CoffeeCupMascot,
  coffeePhin: CoffeePhin,
  coffeeVariant: CoffeeVariant,
  phoBowl: PhoBowl,
  banhMi: BanhMi,
};
