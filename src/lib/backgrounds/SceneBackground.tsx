import React from "react";
import { AbsoluteFill } from "remotion";
import type { BackgroundType } from "../../types/storyboard";
import type { ThemePalette } from "../themes";
import { CyberGridBackground } from "./CyberGridBackground";
import { ForestBackground } from "./ForestBackground";
import { NightHillBackground } from "./NightHillBackground";
import { PaperCardBackground } from "./PaperCardBackground";
import { SunburstBackground } from "./SunburstBackground";
import { TerracedHillsBackground } from "./TerracedHillsBackground";

export interface SceneBackgroundProps {
  type: BackgroundType;
  theme: ThemePalette;
  showHouse?: boolean;
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  type,
  theme,
  showHouse,
}) => {
  switch (type) {
    case "cyber-grid":
      return <CyberGridBackground theme={theme} />;
    case "sunburst":
      return <SunburstBackground theme={theme} />;
    case "terraced-hills":
      return <TerracedHillsBackground theme={theme} showHouse={showHouse} />;
    case "night-hill":
      return <NightHillBackground theme={theme} />;
    case "forest":
      return <ForestBackground theme={theme} />;
    case "paper-grid":
      return <PaperCardBackground theme={theme} />;
    case "solid-gradient":
    default:
      return (
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 100%)`,
          }}
        />
      );
  }
};
