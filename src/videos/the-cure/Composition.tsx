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
  HYPER_SEAM_FRAMES,
  SCENE_DURATIONS_FRAMES,
  TRACK_CONFIG,
} from "./config/lyrics";
import { COLORS } from "../../config/theme";
import { Scene1DynamicIsland } from "./scenes/Scene1DynamicIsland";
import { Scene2SpotifyLyrics } from "./scenes/Scene2SpotifyLyrics";
import { Scene3FrostedMessage } from "./scenes/Scene3FrostedMessage";
import { Scene4Kinetic3DHyper } from "./scenes/Scene4Kinetic3DHyper";
import { Scene5AlbumKineticOutro } from "./scenes/Scene5AlbumKineticOutro";

/**
 * Master Timeline following Hyperframes `motion-doctrine` + `seam-craft` Vector Ledger:
 * - Opaque stage ground (#0E0E12) prevents any white flash at mid-window seams.
 * - Seam 1 -> 2: Z-Forward Zoom-Through (push) on chorus drop
 * - Seam 2 -> 3: Cut the Curve (upward)
 * - Seam 3 -> 4: Cut the Curve (leftward — the film's current)
 * - Seam 4 -> 5: Inverse Zoom-Through (pull — payoff / arrival beat)
 */
export const TheCureLyricMotion: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <BeatPulseProvider
      audioSrc={TRACK_CONFIG.audioSrc}
      trimStartSec={TRACK_CONFIG.audioTrimStartSec}
      fallbackBpm={TRACK_CONFIG.fallbackBpm}
    >
      {/* Opaque stage ground per Hyperframes seam-craft white-flash guard */}
      <AbsoluteFill style={{ backgroundColor: COLORS.darkCanvas }}>
        {/* Master Audio Track with studio fade-in & fade-out */}
        {TRACK_CONFIG.audioSrc ? (
          <Audio
            src={staticFile(TRACK_CONFIG.audioSrc)}
            trimBefore={Math.round(TRACK_CONFIG.audioTrimStartSec * fps)}
            volume={(f) => {
              const fadeIn = interpolate(f, [0, Math.round(0.35 * fps)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const fadeOut = interpolate(
                f,
                [durationInFrames - Math.round(1.4 * fps), durationInFrames],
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
            name="1. Dribbble Dynamic Island"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene1DynamicIsland}
          >
            <Scene1DynamicIsland />
          </TransitionSeries.Sequence>

          {/* Seam 1 -> 2: Hyperframes Z-Forward Zoom-Through */}
          <TransitionSeries.Transition
            presentation={hyperZoomThrough({ direction: "push", peakBlur: 14 })}
            timing={linearTiming({
              durationInFrames: HYPER_SEAM_FRAMES.s1ToS2ZoomPush,
            })}
          />

          <TransitionSeries.Sequence
            name="2. Spotify Lyrics Zoom & Tracking"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene2SpotifyLyrics}
          >
            <Scene2SpotifyLyrics />
          </TransitionSeries.Sequence>

          {/* Seam 2 -> 3: Hyperframes Cut the Curve (Upward) */}
          <TransitionSeries.Transition
            presentation={hyperCutTheCurve({
              direction: "up",
              travelPx: 220,
              blurPx: 8,
            })}
            timing={linearTiming({
              durationInFrames: HYPER_SEAM_FRAMES.s2ToS3CurveUp,
            })}
          />

          <TransitionSeries.Sequence
            name="3. Frosted iMessage Zoom & Kinetic"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene3FrostedMessage}
          >
            <Scene3FrostedMessage />
          </TransitionSeries.Sequence>

          {/* Seam 3 -> 4: Hyperframes Cut the Curve (Leftward) */}
          <TransitionSeries.Transition
            presentation={hyperCutTheCurve({
              direction: "left",
              travelPx: 220,
              blurPx: 8,
            })}
            timing={linearTiming({
              durationInFrames: HYPER_SEAM_FRAMES.s3ToS4CurveLeft,
            })}
          />

          <TransitionSeries.Sequence
            name="4. 3D Kinetic Typography (Hyperframes)"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene4Kinetic3D}
          >
            <Scene4Kinetic3DHyper />
          </TransitionSeries.Sequence>

          {/* Seam 4 -> 5: Hyperframes Inverse Zoom-Through (Payoff / Arrival) */}
          <TransitionSeries.Transition
            presentation={hyperZoomThrough({ direction: "pull", peakBlur: 12 })}
            timing={linearTiming({
              durationInFrames: HYPER_SEAM_FRAMES.s4ToS5ZoomPull,
            })}
          />

          <TransitionSeries.Sequence
            name="5. Album Palette Kinetic Outro"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene5AlbumOutro}
          >
            <Scene5AlbumKineticOutro />
          </TransitionSeries.Sequence>
        </TransitionSeries>

        {/* Subtle lightweight analog grain */}
        <FilmGrain opacity={0.04} dark />
      </AbsoluteFill>
    </BeatPulseProvider>
  );
};
