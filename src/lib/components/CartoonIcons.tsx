import React from "react";
import type { IconName } from "../../types/storyboard";

export interface CartoonIconProps {
  name: IconName;
  size?: number;
  ink?: string;
  accent?: string;
}

/**
 * Cohesive flat-vector cartoon icon library with thick warm outlines
 * inspired by modern 2D animated Vietnamese explainer videos.
 */
export const CartoonIcon: React.FC<CartoonIconProps> = ({
  name,
  size = 44,
  ink = "#2C1E14",
  accent = "#F97316",
}) => {
  const sw = 3.2;

  switch (name) {
    case "pin":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 44C24 44 38 30.2 38 19C38 11.3 31.7 5 24 5C16.3 5 10 11.3 10 19C10 30.2 24 44 24 44Z"
            fill={accent}
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx="24" cy="19" r="5.5" fill="#FFF7EB" stroke={ink} strokeWidth={sw} />
        </svg>
      );

    case "clock":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="#FFF5DF" stroke={ink} strokeWidth={sw} />
          <path
            d="M24 14V24L31 28"
            stroke={accent}
            strokeWidth={sw + 0.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="2.5" fill={ink} />
        </svg>
      );

    case "star":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 6L29.2 16.8L41 18.4L32.4 26.7L34.5 38.5L24 32.8L13.5 38.5L15.6 26.7L7 18.4L18.8 16.8L24 6Z"
            fill="#FBBF24"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "heart":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 41C24 41 7 30.5 7 18.2C7 12.2 11.6 8 16.8 8C20.2 8 22.8 9.8 24 12.2C25.2 9.8 27.8 8 31.2 8C36.4 8 41 12.2 41 18.2C41 30.5 24 41 24 41Z"
            fill="#EF4444"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "trophy":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M14 10H34V21C34 27 29.5 31 24 31C18.5 31 14 27 14 21V10Z"
            fill="#FBBF24"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M14 13H8C8 20 10.5 23 14 23M34 13H40C40 20 37.5 23 34 23"
            stroke={ink}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M24 31V38M16 40H32" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <rect x="17" y="37" width="14" height="5" rx="2" fill="#D97706" stroke={ink} strokeWidth={sw - 0.4} />
        </svg>
      );

    case "ruler":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect
            x="6"
            y="16"
            width="36"
            height="16"
            rx="3"
            fill="#FDE047"
            stroke={ink}
            strokeWidth={sw}
          />
          <path
            d="M13 16V23M19 16V21M25 16V24M31 16V21M37 16V23"
            stroke={ink}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </svg>
      );

    case "flame":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M25 6C25 6 37 15 37 27C37 34.5 31.2 41 24 41C16.8 41 11 34.5 11 27C11 21 15 16 17 14C17 18 19.5 20 19.5 20C19.5 20 19 12 25 6Z"
            fill="#F97316"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M24 41C20 41 17 37.5 17 33.5C17 29.5 21 26 24 23C27 26 31 29.5 31 33.5C31 37.5 28 41 24 41Z"
            fill="#FDE047"
            stroke={ink}
            strokeWidth={2.4}
          />
        </svg>
      );

    case "snowflake":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="#E0F2FE" stroke={ink} strokeWidth={sw} />
          <path
            d="M24 10V38M10 24H38M14 14L34 34M34 14L14 34"
            stroke="#0284C7"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth={2.6} />
        </svg>
      );

    case "sun":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="10" fill="#FACC15" stroke={ink} strokeWidth={sw} />
          <path
            d="M24 5V10M24 38V43M5 24H10M38 24H43M10.5 10.5L14 14M34 34L37.5 37.5M37.5 10.5L34 14M14 34L10.5 37.5"
            stroke={ink}
            strokeWidth={sw}
            strokeLinecap="round"
          />
        </svg>
      );

    case "moon":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M34 31.5C25.5 31.5 19.5 25.5 19.5 17C19.5 13.5 20.6 10.3 22.5 7.8C14.3 9 8 16 8 24.5C8 33.8 15.5 41 24.8 41C32.2 41 38.4 36.2 40.5 29.6C38.5 30.8 36.3 31.5 34 31.5Z"
            fill="#FDE68A"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "book":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M8 12C8 10 10 9 13 9H24V38H12C9.8 38 8 36.8 8 35V12Z"
            fill="#FFF7EB"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M40 12C40 10 38 9 35 9H24V38H36C38.2 38 40 36.8 40 35V12Z"
            fill="#FDE68A"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M13 17H20M13 23H20M28 17H35M28 23H35" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
        </svg>
      );

    case "lightbulb":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 7C16.8 7 11 12.6 11 19.6C11 24.5 14 28.4 17 31V35H31V31C34 28.4 37 24.5 37 19.6C37 12.6 31.2 7 24 7Z"
            fill="#FDE047"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <rect x="18" y="35" width="12" height="6" rx="2" fill="#CBD5E1" stroke={ink} strokeWidth={sw - 0.4} />
          <path d="M21 20L24 24L27 20" stroke={ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "sparkles":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M22 6L25.5 18.5L38 22L25.5 25.5L22 38L18.5 25.5L6 22L18.5 18.5L22 6Z"
            fill="#FBBF24"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M36 6L37.6 11.4L43 13L37.6 14.6L36 20L34.4 14.6L29 13L34.4 11.4L36 6Z"
            fill="#FDE68A"
            stroke={ink}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "question":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill={accent} stroke={ink} strokeWidth={sw} />
          <path
            d="M18.5 18.5C18.5 15.2 21 13 24.3 13C27.5 13 29.8 15 29.8 17.8C29.8 20.5 27.6 21.8 25.4 23.2C24.2 24 23.8 25 23.8 27"
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle cx="23.8" cy="33.5" r="2.5" fill="#FFFFFF" />
        </svg>
      );

    case "check":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="#22C55E" stroke={ink} strokeWidth={sw} />
          <path
            d="M15 24.5L21.5 31L34 17.5"
            stroke="#FFFFFF"
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "warning":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 7L42 39H6L24 7Z"
            fill="#FACC15"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M24 19V28" stroke={ink} strokeWidth={4} strokeLinecap="round" />
          <circle cx="24" cy="33.5" r="2.2" fill={ink} />
        </svg>
      );

    case "compass":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="#FFF7EB" stroke={ink} strokeWidth={sw} />
          <polygon points="31,17 26,26 17,31 22,22" fill={accent} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx="24" cy="24" r="2.4" fill="#FFFFFF" stroke={ink} strokeWidth={2} />
        </svg>
      );

    case "globe":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="#60A5FA" stroke={ink} strokeWidth={sw} />
          <ellipse cx="24" cy="24" rx="9" ry="18" stroke={ink} strokeWidth={2.6} fill="none" />
          <path d="M6 24H42M9 15H39M9 33H39" stroke={ink} strokeWidth={2.4} />
        </svg>
      );

    case "coffee":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M10 18H33V31C33 36 28.5 39 21.5 39C14.5 39 10 36 10 31V18Z" fill="#B45309" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M33 21H37C39.5 21 41 22.8 41 25.5C41 28.2 39.5 30 37 30H33" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 12C16 10 18 9 18 7M23 12C23 10 25 9 25 7" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
        </svg>
      );

    case "bolt":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M27 6L11 26H23L20 42L37 22H25L27 6Z"
            fill="#FACC15"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "shield":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M24 6L39 12V23C39 33 32.5 39.5 24 42C15.5 39.5 9 33 9 23V12L24 6Z"
            fill="#38BDF8"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M17 24L22 29L32 19" stroke="#FFFFFF" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "chart":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="8" y="26" width="8" height="14" rx="2" fill="#60A5FA" stroke={ink} strokeWidth={sw - 0.3} />
          <rect x="20" y="18" width="8" height="22" rx="2" fill="#FBBF24" stroke={ink} strokeWidth={sw - 0.3} />
          <rect x="32" y="10" width="8" height="30" rx="2" fill="#34D399" stroke={ink} strokeWidth={sw - 0.3} />
        </svg>
      );

    case "leaf":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M11 37C11 20 22 9 39 9C39 26 28 37 11 37Z"
            fill="#4ADE80"
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M11 37L29 19" stroke={ink} strokeWidth={sw - 0.4} strokeLinecap="round" />
        </svg>
      );

    case "arrow-right":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path
            d="M8 24H37M28 14L39 24L28 34"
            stroke={ink}
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
