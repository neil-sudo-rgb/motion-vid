import React from "react";
import { Composition } from "remotion";
import { TheCureLyricMotion } from "./Composition";
import { TOTAL_DURATION_FRAMES } from "./config/lyrics";
import { VIDEO_SPEC } from "./config/theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TheCureLyricMotion"
      component={TheCureLyricMotion}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={VIDEO_SPEC.fps}
      width={VIDEO_SPEC.width}
      height={VIDEO_SPEC.height}
    />
  );
};
