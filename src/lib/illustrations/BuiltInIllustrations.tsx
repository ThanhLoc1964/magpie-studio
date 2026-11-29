import React from "react";
import type { IllustrationMap, IllustrationRenderProps } from "../../types/storyboard";
import { floatY, gentleTilt } from "../motion";

const INK = "#2C1E14";

const LightbulbMascot: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#FACC15",
}) => {
  const dy = floatY(frame, fps, 10, 2.4);
  const tilt = gentleTilt(frame, fps, 3, 3.0);
  const glow = 0.2 + 0.14 * Math.sin((frame / fps) * 4);

  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="368" rx="95" ry="20" fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(210, ${200 + dy}) rotate(${tilt}) translate(-210, -200)`}>
        <circle cx="210" cy="170" r="130" fill={accentColor} opacity={glow} />
        {/* Rays */}
        <g stroke={INK} strokeWidth="6" strokeLinecap="round">
          <line x1="210" y1="24" x2="210" y2="52" />
          <line x1="94" y1="68" x2="116" y2="90" />
          <line x1="326" y1="68" x2="304" y2="90" />
          <line x1="56" y1="168" x2="86" y2="168" />
          <line x1="364" y1="168" x2="334" y2="168" />
        </g>
        {/* Bulb glass */}
        <path
          d="M210 74C152 74 108 118 108 172C108 212 132 240 156 264V296H264V264C288 240 312 212 312 172C312 118 268 74 210 74Z"
          fill={accentColor}
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Highlight */}
        <path
          d="M150 124C138 140 134 156 136 176"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Cute face */}
        <circle cx="182" cy="176" r="8" fill={INK} />
        <circle cx="238" cy="176" r="8" fill={INK} />
        <path d="M192 202Q210 218 228 202" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Socket */}
        <rect x="160" y="296" width="100" height="22" rx="8" fill="#CBD5E1" stroke={INK} strokeWidth="6" />
        <rect x="172" y="318" width="76" height="20" rx="8" fill="#94A3B8" stroke={INK} strokeWidth="6" />
      </g>
    </svg>
  );
};

const BookShowcase: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#E86A33",
}) => {
  const dy = floatY(frame, fps, 8, 2.8);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="356" rx="132" ry="22" fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0, ${dy})`}>
        {/* Back cover */}
        <rect x="64" y="110" width="292" height="206" rx="18" fill={accentColor} stroke={INK} strokeWidth="7" />
        {/* Left page */}
        <path
          d="M84 100H202C206 100 210 105 210 112V298H84C78 298 74 294 74 288V110C74 104 78 100 84 100Z"
          fill="#FFFDF6"
          stroke={INK}
          strokeWidth="6"
        />
        {/* Right page */}
        <path
          d="M218 100H336C342 100 346 104 346 110V288C346 294 342 298 336 298H210V112C210 105 214 100 218 100Z"
          fill="#FEF5E4"
          stroke={INK}
          strokeWidth="6"
        />
        {/* Text lines */}
        <g stroke={INK} strokeWidth="5.5" strokeLinecap="round" opacity="0.65">
          <line x1="104" y1="142" x2="182" y2="142" />
          <line x1="104" y1="172" x2="176" y2="172" />
          <line x1="104" y1="202" x2="184" y2="202" />
          <line x1="104" y1="232" x2="162" y2="232" />
          <line x1="236" y1="142" x2="314" y2="142" />
          <line x1="236" y1="172" x2="306" y2="172" />
          <line x1="236" y1="202" x2="318" y2="202" />
        </g>
        {/* Bookmark ribbon */}
        <polygon points="284,100 314,100 314,166 299,150 284,166" fill="#FBBF24" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const GoldenTrophy: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#FBBF24",
}) => {
  const dy = floatY(frame, fps, 9, 2.2);
  const tilt = gentleTilt(frame, fps, 2.5, 2.5);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="368" rx="110" ry="20" fill="rgba(0,0,0,0.2)" />
      <g transform={`translate(210, ${210 + dy}) rotate(${tilt}) translate(-210, -210)`}>
        {/* Handles */}
        <path
          d="M126 116H82C82 178 106 206 138 206M294 116H338C338 178 314 206 282 206"
          fill="none"
          stroke={INK}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M126 116H82C82 178 106 206 138 206M294 116H338C338 178 314 206 282 206"
          fill="none"
          stroke={accentColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Cup body */}
        <path
          d="M122 86H298V176C298 228 260 264 210 264C160 264 122 228 122 176V86Z"
          fill={accentColor}
          stroke={INK}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {/* Shine */}
        <path d="M150 112V176" stroke="#FEF9C3" strokeWidth="10" strokeLinecap="round" opacity="0.8" />
        {/* Star */}
        <path
          d="M210 128L222 154L250 158L230 177L235 205L210 191L185 205L190 177L170 158L198 154Z"
          fill="#FFFBEB"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Stem & base */}
        <rect x="192" y="264" width="36" height="44" fill="#D97706" stroke={INK} strokeWidth="6" />
        <rect x="138" y="308" width="144" height="36" rx="10" fill="#92400E" stroke={INK} strokeWidth="7" />
        <rect x="168" y="318" width="84" height="16" rx="5" fill="#FDE68A" stroke={INK} strokeWidth="4" />
      </g>
    </svg>
  );
};

const GlobeMascot: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#38BDF8",
}) => {
  const dy = floatY(frame, fps, 8, 2.8);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <ellipse cx="210" cy="364" rx="105" ry="20" fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0, ${dy})`}>
        <circle cx="210" cy="200" r="128" fill={accentColor} stroke={INK} strokeWidth="7" />
        {/* Stylized continents */}
        <path
          d="M132 138C156 122 192 128 202 154C210 174 184 192 174 214C164 236 140 248 122 232C102 214 106 156 132 138Z"
          fill="#4ADE80"
          stroke={INK}
          strokeWidth="5.5"
        />
        <path
          d="M242 120C274 126 308 156 304 196C300 226 274 246 252 234C234 224 236 196 226 174C218 154 220 116 242 120Z"
          fill="#4ADE80"
          stroke={INK}
          strokeWidth="5.5"
        />
        <path
          d="M204 260C224 252 254 264 252 286C250 304 220 314 202 302C186 292 188 268 204 260Z"
          fill="#4ADE80"
          stroke={INK}
          strokeWidth="5.5"
        />
        {/* Latitude lines */}
        <ellipse cx="210" cy="200" rx="64" ry="128" fill="none" stroke={INK} strokeWidth="3.5" opacity="0.35" />
        <line x1="82" y1="200" x2="338" y2="200" stroke={INK} strokeWidth="3.5" opacity="0.35" />
      </g>
    </svg>
  );
};

const MysterySilhouette: React.FC<IllustrationRenderProps> = ({
  frame,
  fps,
  accentColor = "#FFD166",
}) => {
  const dy = floatY(frame, fps, 10, 2.5);
  const pulse = 1 + 0.06 * Math.sin((frame / fps) * 3.5);
  return (
    <svg viewBox="0 0 420 420" width="100%" height="100%">
      <g transform={`translate(210, ${210 + dy}) scale(${pulse}) translate(-210, -210)`}>
        <circle cx="210" cy="210" r="134" fill={accentColor} opacity="0.16" />
        <circle cx="210" cy="210" r="106" fill="#141833" stroke={accentColor} strokeWidth="7" />
        <path
          d="M174 172C174 146 192 132 214 132C236 132 254 146 254 168C254 188 238 198 222 210C212 218 208 226 208 242"
          fill="none"
          stroke={accentColor}
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="208" cy="276" r="12" fill={accentColor} />
      </g>
    </svg>
  );
};

export const BUILT_IN_ILLUSTRATIONS: IllustrationMap = {
  lightbulb: LightbulbMascot,
  book: BookShowcase,
  trophy: GoldenTrophy,
  globe: GlobeMascot,
  mystery: MysterySilhouette,
};
