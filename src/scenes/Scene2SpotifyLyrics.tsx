import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../components/AudioPulse";
import { Camera3D } from "../components/Camera3D";
import { SPOTIFY_LYRICS_LINES, TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

const SpotifyMark: React.FC<{ readonly size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
    <path
      d="M7.2 9.4C10.5 8.4 14.7 8.6 17.5 10.2"
      stroke={COLORS.skyCardBottom}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M7.9 12.6C10.6 11.8 14.1 12 16.5 13.3"
      stroke={COLORS.skyCardBottom}
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path
      d="M8.6 15.6C10.8 15 13.5 15.2 15.4 16.2"
      stroke={COLORS.skyCardBottom}
      strokeWidth="1.45"
      strokeLinecap="round"
    />
  </svg>
);

export const Scene2SpotifyLyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const beat = useBeatPulse();

  // Entrance pop of the glossy Spotify Lyrics Card (inspired by Sabrina Carpenter - Espresso)
  const cardEnter = spring({
    frame,
    fps,
    config: SPRINGS.smooth,
  });

  // Smooth 3D camera path interpolated cleanly across the 4 lyric lines
  const lineStartTimes = SPOTIFY_LYRICS_LINES.map((l) => l.words[0].startSec);
  const camKeyframes = [0, ...lineStartTimes, totalSec];

  const camX = interpolate(
    t,
    camKeyframes,
    [0, ...SPOTIFY_LYRICS_LINES.map((l) => l.camX), 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const camY = interpolate(
    t,
    camKeyframes,
    [20, ...SPOTIFY_LYRICS_LINES.map((l) => l.camY), -40],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const camRotateY = interpolate(
    t,
    camKeyframes,
    [0, ...SPOTIFY_LYRICS_LINES.map((l) => l.camRotateY), 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const camScaleBase = interpolate(
    t,
    camKeyframes,
    [0.92, ...SPOTIFY_LYRICS_LINES.map((l) => l.camScale), 1.05],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const camRotateX = interpolate(t, [0, totalSec * 0.5, totalSec], [4, -2.5, 3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enterScale = interpolate(cardEnter, [0, 1], [0.84, 1]);
  const enterY = interpolate(cardEnter, [0, 1], [90, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.lightCanvas }}>
      {/* Soft pastel sky-blue & blush-pink ambient aura orbs extracted from cover art */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: -140,
          width: 760,
          height: 760,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(169,202,220,0.52) 0%, transparent 70%)`,
          filter: "blur(40px)",
          transform: `translate(${Math.sin(t * 0.8) * 30}px, ${Math.cos(t * 0.6) * 24}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -140,
          right: -120,
          width: 720,
          height: 720,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(243,169,188,0.42) 0%, transparent 70%)`,
          filter: "blur(44px)",
          transform: `translate(${Math.cos(t * 0.7) * -28}px, ${Math.sin(t * 0.9) * 24}px)`,
        }}
      />

      <Camera3D
        x={camX}
        y={camY + enterY}
        scale={camScaleBase * enterScale + beat * 0.015}
        rotateX={camRotateX}
        rotateY={camRotateY}
        rotateZ={Math.sin(t * 0.85) * 1.4}
        drift={0.85}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 90,
          }}
        >
          {/* Glossy Rounded Spotify Lyrics Card */}
          <div
            style={{
              width: 840,
              padding: "56px 56px 50px 56px",
              borderRadius: 68,
              background: `linear-gradient(155deg, ${COLORS.skyCardTop} 0%, ${COLORS.skyCardBottom} 100%)`,
              boxShadow:
                "0 44px 100px rgba(45, 79, 108, 0.34), 0 14px 30px rgba(45, 79, 108, 0.18), inset 0 2px 2px rgba(255,255,255,0.35)",
              border: "1.5px solid rgba(255,255,255,0.28)",
              fontFamily: FONTS.ui,
              display: "flex",
              flexDirection: "column",
              gap: 44,
            }}
          >
            {/* Card Header: Cover Art + Track Info + Live Mini Equalizer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <Img
                  src={staticFile(TRACK_CONFIG.coverArt)}
                  style={{
                    width: 102,
                    height: 102,
                    borderRadius: 18,
                    objectFit: "cover",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.26)",
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 38,
                      fontWeight: 800,
                      color: "#FFFFFF",
                      letterSpacing: "-0.025em",
                      lineHeight: 1.1,
                    }}
                  >
                    {TRACK_CONFIG.title}
                  </span>
                  <span
                    style={{
                      fontSize: 27,
                      fontWeight: 500,
                      color: "rgba(255,255,255,0.82)",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {TRACK_CONFIG.artist}
                  </span>
                </div>
              </div>

              {/* Audio-reactive mini equalizer bars */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 6,
                  height: 36,
                  paddingRight: 8,
                }}
              >
                {[0, 1, 2, 3].map((barIdx) => {
                  const wave =
                    0.35 +
                    0.65 *
                      Math.abs(Math.sin(t * (5.2 + barIdx * 1.1) + barIdx));
                  const barHeight = Math.max(
                    8,
                    (wave * 0.65 + beat * 0.45) * 34
                  );
                  return (
                    <div
                      key={barIdx}
                      style={{
                        width: 7,
                        height: barHeight,
                        borderRadius: 4,
                        background: COLORS.blushPink,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Word-by-Word Highlighted Lyrics Block */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
                padding: "8px 0",
              }}
            >
              {SPOTIFY_LYRICS_LINES.map((line, lineIdx) => (
                <div
                  key={lineIdx}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    columnGap: 16,
                    rowGap: 6,
                    lineHeight: 1.16,
                  }}
                >
                  {line.words.map((w, wordIdx) => {
                    const wordProgress = interpolate(
                      t,
                      [w.startSec, w.startSec + 0.16],
                      [0, 1],
                      {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: Easing.bezier(0.16, 1, 0.3, 1),
                      }
                    );
                    const isCurrent = t >= w.startSec && t <= w.endSec + 0.12;
                    const liftY = interpolate(wordProgress, [0, 1], [6, 0]);
                    const popScale = isCurrent ? 1.035 : 1;

                    return (
                      <span
                        key={wordIdx}
                        style={{
                          display: "inline-block",
                          fontSize: 52,
                          fontWeight: 800,
                          letterSpacing: "-0.03em",
                          color:
                            wordProgress > 0.05
                              ? `rgba(255, 255, 255, ${interpolate(wordProgress, [0, 1], [0.35, 1])})`
                              : "rgba(18, 30, 44, 0.36)",
                          transform: `translateY(${liftY}px) scale(${popScale})`,
                          textShadow: isCurrent
                            ? "0 6px 26px rgba(255,255,255,0.45)"
                            : "none",
                        }}
                      >
                        {w.text}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Card Footer: Spotify Mark + Wordmark */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                paddingTop: 6,
              }}
            >
              <SpotifyMark size={44} />
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  letterSpacing: "-0.02em",
                }}
              >
                Spotify
              </span>
            </div>
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
