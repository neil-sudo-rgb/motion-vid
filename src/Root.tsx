import React from "react";
import { Composition } from "remotion";
import { VIDEO_SPEC } from "./config/theme";
import { Motion2Composition } from "./videos/motion-2/Composition";
import { MOTION_2_DURATION_FRAMES } from "./videos/motion-2/config";
import { TheCureLyricMotion } from "./videos/the-cure/Composition";
import { TOTAL_DURATION_FRAMES } from "./videos/the-cure/config/lyrics";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TheCureLyricMotion"
        component={TheCureLyricMotion}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_SPEC.fps}
        width={VIDEO_SPEC.width}
        height={VIDEO_SPEC.height}
      />

      <Composition
        id="Motion2"
        component={Motion2Composition}
        durationInFrames={MOTION_2_DURATION_FRAMES}
        fps={VIDEO_SPEC.fps}
        width={VIDEO_SPEC.width}
        height={VIDEO_SPEC.height}
      />
    </>
  );
};
