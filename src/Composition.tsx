import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, interpolate, staticFile, useVideoConfig } from "remotion";
import { BeatPulseProvider } from "./components/AudioPulse";
import { FilmGrain } from "./components/FilmGrain";
import {
  SCENE_DURATIONS_FRAMES,
  TRACK_CONFIG,
  TRANSITION_FRAMES,
} from "./config/lyrics";
import { COLORS } from "./config/theme";
import { Scene1WrappedIntro } from "./scenes/Scene1WrappedIntro";
import { Scene2SpotifyLyrics } from "./scenes/Scene2SpotifyLyrics";
import { Scene3FrostedMessage } from "./scenes/Scene3FrostedMessage";
import { Scene4WrappedTracking3D } from "./scenes/Scene4WrappedTracking3D";
import { Scene5ChromaticOutro } from "./scenes/Scene5ChromaticOutro";

export const TheCureLyricMotion: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();

  const snappyTransition = springTiming({
    config: { damping: 200 },
    durationInFrames: TRANSITION_FRAMES,
  });

  return (
    <BeatPulseProvider
      audioSrc={TRACK_CONFIG.audioSrc}
      trimStartSec={TRACK_CONFIG.audioTrimStartSec}
      fallbackBpm={TRACK_CONFIG.fallbackBpm}
    >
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

        {/* 5-Scene Hybrid Contrast Arc Master Timeline */}
        <TransitionSeries>
          <TransitionSeries.Sequence
            name="1. Spotify Wrapped Intro"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene1WrappedIntro}
          >
            <Scene1WrappedIntro />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={fade()}
            timing={snappyTransition}
          />

          <TransitionSeries.Sequence
            name="2. Spotify Live Lyrics 3D"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene2SpotifyLyrics}
          >
            <Scene2SpotifyLyrics />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={slide({ direction: "from-bottom" })}
            timing={snappyTransition}
          />

          <TransitionSeries.Sequence
            name="3. Frosted iMessage Chat"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene3FrostedMessage}
          >
            <Scene3FrostedMessage />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={slide({ direction: "from-right" })}
            timing={snappyTransition}
          />

          <TransitionSeries.Sequence
            name="4. Wrapped 3D Zoom-In Tracking"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene4KineticRibbons}
          >
            <Scene4WrappedTracking3D />
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition
            presentation={fade()}
            timing={snappyTransition}
          />

          <TransitionSeries.Sequence
            name="5. Dark Chromatic Outro"
            durationInFrames={SCENE_DURATIONS_FRAMES.scene5ChromaticOutro}
          >
            <Scene5ChromaticOutro />
          </TransitionSeries.Sequence>
        </TransitionSeries>

        {/* Global Subtle Analog Film Grain Overlay */}
        <FilmGrain opacity={0.05} dark />
      </AbsoluteFill>
    </BeatPulseProvider>
  );
};
