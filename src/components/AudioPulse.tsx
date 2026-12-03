import React, { createContext, useContext } from "react";
import { useWindowedAudioData, visualizeAudio } from "@remotion/media-utils";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const BeatPulseContext = createContext<number>(0);

const RealAudioBeatProvider: React.FC<{
  readonly audioSrc: string;
  readonly trimStartSec: number;
  readonly children: React.ReactNode;
}> = ({ audioSrc, trimStartSec, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioFrame = frame + Math.round(trimStartSec * fps);

  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile(audioSrc),
    frame: audioFrame,
    fps,
    windowInSeconds: 30,
  });

  let intensity = 0;
  if (audioData) {
    const frequencies = visualizeAudio({
      fps,
      frame: audioFrame,
      audioData,
      numberOfSamples: 128,
      optimizeFor: "speed",
      dataOffsetInSeconds,
    });
    const lowEnd = frequencies.slice(0, 16);
    const avg = lowEnd.reduce((acc, v) => acc + v, 0) / lowEnd.length;
    intensity = Math.min(1, avg * 2.1);
  }

  return (
    <BeatPulseContext.Provider value={intensity}>
      {children}
    </BeatPulseContext.Provider>
  );
};

const FallbackBeatProvider: React.FC<{
  readonly fallbackBpm: number;
  readonly children: React.ReactNode;
}> = ({ fallbackBpm, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beatsPerSec = fallbackBpm / 60;
  const phase = ((frame / fps) * beatsPerSec) % 1;
  const intensity = Math.exp(-phase * 6.5);

  return (
    <BeatPulseContext.Provider value={intensity}>
      {children}
    </BeatPulseContext.Provider>
  );
};

export const BeatPulseProvider: React.FC<{
  readonly audioSrc: string | null;
  readonly trimStartSec?: number;
  readonly fallbackBpm?: number;
  readonly children: React.ReactNode;
}> = ({ audioSrc, trimStartSec = 0, fallbackBpm = 112, children }) => {
  if (audioSrc) {
    return (
      <RealAudioBeatProvider audioSrc={audioSrc} trimStartSec={trimStartSec}>
        {children}
      </RealAudioBeatProvider>
    );
  }
  return (
    <FallbackBeatProvider fallbackBpm={fallbackBpm}>
      {children}
    </FallbackBeatProvider>
  );
};

export const useBeatPulse = (): number => useContext(BeatPulseContext);
