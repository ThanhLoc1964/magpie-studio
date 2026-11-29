import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type {
  IllustrationMap,
  SceneSpec,
  Storyboard,
  TimelineData,
  TimelineSceneEntry,
} from "../../types/storyboard";
import { ProgressBar } from "../components/ProgressBar";
import { getFontPair } from "../fonts";
import { BUILT_IN_ILLUSTRATIONS } from "../illustrations/BuiltInIllustrations";
import { sceneEnvelope } from "../motion";
import { getTheme } from "../themes";
import { IntroHookScene } from "./IntroHookScene";
import { MediaStoryScene } from "./MediaStoryScene";
import { MilestoneTrophyScene } from "./MilestoneTrophyScene";
import { NarrativeScene } from "./NarrativeScene";
import { OutroPollScene } from "./OutroPollScene";
import { Parallax25DScene } from "./Parallax25DScene";
import { Scene3D } from "./Scene3D";
import { ShowcaseSwatchesScene } from "./ShowcaseSwatchesScene";
import { SplitCompareScene } from "./SplitCompareScene";
import { TimelineFlowScene } from "./TimelineFlowScene";
import { TitleHeroScene } from "./TitleHeroScene";

export interface StoryboardVideoProps {
  storyboard: Storyboard;
  timeline: TimelineData;
  illustrations?: IllustrationMap;
}

const DEFAULT_SCENE_SFX: Record<SceneSpec["type"], string> = {
  "intro-hook": "pop",
  "title-hero": "chime",
  narrative: "tick",
  "timeline-flow": "stamp",
  "split-compare": "whoosh",
  "showcase-swatches": "pop",
  "milestone-trophy": "chime",
  "outro-poll": "ding",
  "media-story": "whoosh",
  "scene-3d": "riser",
  "parallax-25d": "pop",
};

const SceneContent: React.FC<{
  scene: SceneSpec;
  entry: TimelineSceneEntry;
  storyboard: Storyboard;
  mergedIllustrations: IllustrationMap;
}> = ({ scene, entry, storyboard, mergedIllustrations }) => {
  const frame = useCurrentFrame();
  const opacity = sceneEnvelope(frame, entry.durationInFrames, 7);
  const sfxPreset =
    storyboard.sfx === false || scene.sfx === "none"
      ? null
      : (scene.sfx ?? DEFAULT_SCENE_SFX[scene.type]);

  const sharedProps = {
    scene,
    cues: storyboard.showSubtitles === false ? [] : entry.subtitleCues,
    illustrations: mergedIllustrations,
    channelName: storyboard.channelName,
    showChannelBadge: storyboard.showChannelBadge,
    defaultTheme: storyboard.defaultTheme,
  };

  let content: React.ReactNode;
  switch (scene.type) {
    case "intro-hook":
      content = <IntroHookScene {...sharedProps} />;
      break;
    case "title-hero":
      content = <TitleHeroScene {...sharedProps} />;
      break;
    case "timeline-flow":
      content = <TimelineFlowScene {...sharedProps} />;
      break;
    case "split-compare":
      content = <SplitCompareScene {...sharedProps} />;
      break;
    case "showcase-swatches":
      content = <ShowcaseSwatchesScene {...sharedProps} />;
      break;
    case "milestone-trophy":
      content = <MilestoneTrophyScene {...sharedProps} />;
      break;
    case "outro-poll":
      content = <OutroPollScene {...sharedProps} />;
      break;
    case "media-story":
      content = <MediaStoryScene {...sharedProps} durationInFrames={entry.durationInFrames} />;
      break;
    case "scene-3d":
      content = <Scene3D {...sharedProps} durationInFrames={entry.durationInFrames} />;
      break;
    case "parallax-25d":
      content = <Parallax25DScene {...sharedProps} durationInFrames={entry.durationInFrames} />;
      break;
    case "narrative":
    default:
      content = <NarrativeScene {...sharedProps} />;
      break;
  }

  return (
    <AbsoluteFill style={{ opacity }}>
      {content}
      {sfxPreset ? (
        <Audio
          src={staticFile(`sfx/${sfxPreset}.wav`)}
          volume={storyboard.sfxVolume ?? 0.24}
        />
      ) : null}
      {entry.audioFile ? (
        <Sequence from={entry.audioDelayFrames}>
          <Audio src={staticFile(entry.audioFile)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Master composition: renders every scene in exact sync with VieNeu-TTS audio,
 * auto-timed Vietnamese subtitles, optional background music, and progress bar.
 */
export const StoryboardVideo: React.FC<StoryboardVideoProps> = ({
  storyboard,
  timeline,
  illustrations = {},
}) => {
  const mergedIllustrations: IllustrationMap = {
    ...BUILT_IN_ILLUSTRATIONS,
    ...illustrations,
  };
  const baseTheme = getTheme(storyboard.defaultTheme);
  const fontPair = getFontPair(storyboard.fontPreset);

  const sceneMap = new Map<string, SceneSpec>();
  for (const sc of storyboard.scenes) {
    sceneMap.set(sc.id, sc);
  }

  return (
    <AbsoluteFill
      style={
        {
          backgroundColor: baseTheme.ink,
          "--studio-font-body": fontPair.body,
          "--studio-font-display": fontPair.display,
          "--studio-font-mono": fontPair.mono,
        } as React.CSSProperties
      }
    >
      {storyboard.bgm?.file ? (
        <Audio
          src={staticFile(storyboard.bgm.file)}
          volume={storyboard.bgm.volume ?? 0.12}
          loop
        />
      ) : null}

      {timeline.scenes.map((entry) => {
        const scene = sceneMap.get(entry.id);
        if (!scene) return null;
        return (
          <Sequence
            key={entry.id}
            from={entry.startFrame}
            durationInFrames={entry.durationInFrames}
            name={entry.id}
          >
            <SceneContent
              scene={scene}
              entry={entry}
              storyboard={storyboard}
              mergedIllustrations={mergedIllustrations}
            />
          </Sequence>
        );
      })}

      {storyboard.showProgressBar ? (
        <ProgressBar accent={baseTheme.accent} />
      ) : null}
    </AbsoluteFill>
  );
};
