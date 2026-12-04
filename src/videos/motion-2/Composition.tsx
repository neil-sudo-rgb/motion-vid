import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { AbsoluteFill, interpolate, staticFile, useVideoConfig } from "remotion";
import { BeatPulseProvider } from "../../components/AudioPulse";
import { FilmGrain } from "../../components/FilmGrain";
import {
  hyperCutTheCurve,
  hyperZoomThrough,
} from "../../components/HyperframesTransitions";
import {
  MOTION_2_PALETTE,
  MOTION_2_SCENES,
  MOTION_2_SEAMS,
  MOTION_2_TRACK,
} from "./config";
import { Scene1AppleNotesFlip } from "./scenes/Scene1AppleNotesFlip";
import { Scene2ClockRackFocus } from "./scenes/Scene2ClockRackFocus";
import { Scene3PaperSlantedBanners } from "./scenes/Scene3PaperSlantedBanners";
import { Scene4ImessageFilmstrip } from "./scenes/Scene4ImessageFilmstrip";
import { Scene5FlareMarqueeWall } from "./scenes/Scene5FlareMarqueeWall";
import { Scene6ParallaxRollOutro } from "./scenes/Scene6ParallaxRollOutro";

/**
 * Motion 2 Master Timeline — "About You" by The 1975 (38.06s / 2284 frames @ 60fps).
 * Follows Vector Ledger (`motion-doctrine` + `cut-the-curve` + `seam-craft`):
 * - Opaque obsidian stage ground (#0B0C10) guarantees zero white-flash across seams.
 * - S1 -> S2: Z-Forward Zoom-Through (push) into midnight nightstand room
 * - S2 -> S3: Cut the Curve (upward) elevating into light-mode warm notebook paper
 * - S3 -> S4: Cut the Curve (leftward — dominant film current) into dark iMessage + 35mm collage
 * - S4 -> S5: Cut the Curve (leftward — sustained current) into kinetic marquee + stillness + flare
 * - S5 -> S6: Inverse Zoom-Through (pull — payoff arrival) on Matty Healy climax & handwritten outro
 */
export const Motion2Composition: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <BeatPulseProvider
      audioSrc={MOTION_2_TRACK.audioSrc}
      trimStartSec={MOTION_2_TRACK.audioTrimStartSec}
      fallbackBpm={MOTION_2_TRACK.fallbackBpm}
    >
      {/* Opaque stage ground per seam-craft white-flash guard */}
      <AbsoluteFill style={{ backgroundColor: MOTION_2_PALETTE.obsidian }}>
        {MOTION_2_TRACK.audioSrc ? (
          <Audio
            src={staticFile(MOTION_2_TRACK.audioSrc)}
            trimBefore={Math.round(MOTION_2_TRACK.audioTrimStartSec * fps)}
            volume={(f) => {
              const fadeIn = interpolate(f, [0, Math.round(0.25 * fps)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const fadeOut = interpolate(
                f,
                [durationInFrames - Math.round(1.2 * fps), durationInFrames],
                [1, 0],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }
              );
              return fadeIn * fadeOut;
            }}
          />
        ) : null}

        <TransitionSeries>
          <TransitionSeries.Sequence
            name="1. Apple Notes -> 3D Flip Safari"
            durationInFrames={MOTION_2_SCENES.scene1AppleNotesFlip}
          >
            <Scene1AppleNotesFlip />
          </TransitionSeries.Sequence>

          {/* Seam 1 -> 2: Z-Forward Zoom-Through (Push) */}
          <TransitionSeries.Transition
            presentation={hyperZoomThrough({ direction: "push", peakBlur: 14 })}
            timing={linearTiming({
              durationInFrames: MOTION_2_SEAMS.s1ToS2ZoomPush,
            })}
          />

          <TransitionSeries.Sequence
            name="2. Nightstand Clock + Rack Focus"
            durationInFrames={MOTION_2_SCENES.scene2ClockRackFocus}
          >
            <Scene2ClockRackFocus />
          </TransitionSeries.Sequence>

          {/* Seam 2 -> 3: Cut the Curve (Upward Elevation -> Light Mode) */}
          <TransitionSeries.Transition
            presentation={hyperCutTheCurve({
              direction: "up",
              travelPx: 220,
              blurPx: 10,
            })}
            timing={linearTiming({
              durationInFrames: MOTION_2_SEAMS.s2ToS3CurveUp,
            })}
          />

          <TransitionSeries.Sequence
            name="3. Warm Paper 3D Flip + Slanted Strips"
            durationInFrames={MOTION_2_SCENES.scene3PaperSlantedBanners}
          >
            <Scene3PaperSlantedBanners />
          </TransitionSeries.Sequence>

          {/* Seam 3 -> 4: Cut the Curve (Leftward — Dominant Current) */}
          <TransitionSeries.Transition
            presentation={hyperCutTheCurve({
              direction: "left",
              travelPx: 220,
              blurPx: 10,
            })}
            timing={linearTiming({
              durationInFrames: MOTION_2_SEAMS.s3ToS4CurveLeft,
            })}
          />

          <TransitionSeries.Sequence
            name="4. Dark iMessage + 35mm Collage"
            durationInFrames={MOTION_2_SCENES.scene4ImessageFilmstrip}
          >
            <Scene4ImessageFilmstrip />
          </TransitionSeries.Sequence>

          {/* Seam 4 -> 5: Cut the Curve (Leftward — Sustained Current) */}
          <TransitionSeries.Transition
            presentation={hyperCutTheCurve({
              direction: "left",
              travelPx: 220,
              blurPx: 10,
            })}
            timing={linearTiming({
              durationInFrames: MOTION_2_SEAMS.s4ToS5CurveLeft,
            })}
          />

          <TransitionSeries.Sequence
            name="5. Marquee Wall -> Stillness -> Flare"
            durationInFrames={MOTION_2_SCENES.scene5FlareMarqueeWall}
          >
            <Scene5FlareMarqueeWall />
          </TransitionSeries.Sequence>

          {/* Seam 5 -> 6: Inverse Zoom-Through (Pull — Climax Arrival Payoff) */}
          <TransitionSeries.Transition
            presentation={hyperZoomThrough({ direction: "pull", peakBlur: 12 })}
            timing={linearTiming({
              durationInFrames: MOTION_2_SEAMS.s5ToS6ZoomPull,
            })}
          />

          <TransitionSeries.Sequence
            name="6. 2.5D Parallax + 180 Roll Outro"
            durationInFrames={MOTION_2_SCENES.scene6ParallaxRollOutro}
          >
            <Scene6ParallaxRollOutro />
          </TransitionSeries.Sequence>
        </TransitionSeries>

        {/* Subtle analog 35mm grain */}
        <FilmGrain opacity={0.06} dark />
      </AbsoluteFill>
    </BeatPulseProvider>
  );
};
