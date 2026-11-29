import React from "react";
import { Composition } from "remotion";
import { ACTIVE_PROJECT } from "./active-project";
import { StoryboardVideo } from "./lib/scenes/StoryboardVideo";
import { ASPECT_DIMENSIONS, type Storyboard, type TimelineData } from "./types/storyboard";

/**
 * Wraps StoryboardVideo with non-serializable React illustration components
 * bound directly in JS scope (Remotion defaultProps must remain JSON-serializable).
 */
const ActiveStoryboardComposition: React.FC<{
  storyboard: Storyboard;
  timeline: TimelineData;
}> = ({ storyboard, timeline }) => {
  return (
    <StoryboardVideo
      storyboard={storyboard}
      timeline={timeline}
      illustrations={ACTIVE_PROJECT.illustrations}
    />
  );
};

export const RemotionRoot: React.FC = () => {
  const { storyboard, timeline } = ACTIVE_PROJECT;
  const dims = ASPECT_DIMENSIONS[storyboard.aspect ?? "9:16"];

  return (
    <Composition
      id="StoryboardVideo"
      component={ActiveStoryboardComposition as unknown as React.FC<Record<string, unknown>>}
      durationInFrames={Math.max(1, timeline.totalDurationInFrames)}
      fps={timeline.fps || storyboard.fps || 30}
      width={dims.width}
      height={dims.height}
      defaultProps={{
        storyboard,
        timeline,
      }}
      calculateMetadata={({ props }) => {
        const sb = (props.storyboard as Storyboard) ?? storyboard;
        const tl = (props.timeline as TimelineData) ?? timeline;
        const d = ASPECT_DIMENSIONS[sb.aspect ?? "9:16"];
        return {
          durationInFrames: Math.max(1, tl.totalDurationInFrames),
          fps: tl.fps || sb.fps || 30,
          width: d.width,
          height: d.height,
        };
      }}
    />
  );
};
