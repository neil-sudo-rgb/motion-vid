import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { Camera3D } from "../../../components/Camera3D";
import { SPOTIFY_LYRICS_LINES, TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS } from "../../../config/theme";
import { clamp01, expoOut, springChain, springStep } from "../../../utils/springs";

const TRACK_SPRING = { stiffness: 130, damping: 21, mass: 1 };
const WORD_SPRING = { stiffness: 280, damping: 24, mass: 0.8 };

const POWER_WORDS = new Set(["head", "poison", "heart", "doubt"]);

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

/**
 * Scene 2 (0:05 - 0:12.6): Glossy Sky-Blue Spotify Live Lyrics Card
 * Upgraded with:
 * - Intentional progressive Zoom-In & Active 3D Camera Tracking onto each active lyric row (zero idle wobble).
 * - Kinetic Typography baseline mask-rise + word-by-word spring punch & power-word emphasis.
 */
export const Scene2SpotifyLyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = useBeatPulse();

  // Dynamic camera tracking targets locked directly to each of the 4 lyric rows as they activate
  const lineTimes = SPOTIFY_LYRICS_LINES.map((l) => l.words[0].startSec);

  const camScale =
    springChain(t, 1.03, [
      { at: lineTimes[0], to: 1.16, params: TRACK_SPRING },
      { at: lineTimes[1], to: 1.24, params: TRACK_SPRING },
      { at: lineTimes[2], to: 1.28, params: TRACK_SPRING },
      { at: lineTimes[3], to: 1.34, params: TRACK_SPRING },
    ]) +
    beat * 0.014;

  // Pan camera vertically & horizontally to keep the currently sung lyric row framed with cinematic tension
  const camX = springChain(t, 0, [
    { at: lineTimes[0], to: 36, params: TRACK_SPRING },
    { at: lineTimes[1], to: -42, params: TRACK_SPRING },
    { at: lineTimes[2], to: 44, params: TRACK_SPRING },
    { at: lineTimes[3], to: -18, params: TRACK_SPRING },
  ]);

  const camY = springChain(t, 30, [
    { at: lineTimes[0], to: 68, params: TRACK_SPRING },
    { at: lineTimes[1], to: 14, params: TRACK_SPRING },
    { at: lineTimes[2], to: -56, params: TRACK_SPRING },
    { at: lineTimes[3], to: -115, params: TRACK_SPRING },
  ]);

  const camRotateY = springChain(t, 0, [
    { at: lineTimes[0], to: -8, params: TRACK_SPRING },
    { at: lineTimes[1], to: 7.5, params: TRACK_SPRING },
    { at: lineTimes[2], to: -7, params: TRACK_SPRING },
    { at: lineTimes[3], to: 4.5, params: TRACK_SPRING },
  ]);

  const camRotateX = springChain(t, 3, [
    { at: lineTimes[0], to: 2, params: TRACK_SPRING },
    { at: lineTimes[1], to: -1.5, params: TRACK_SPRING },
    { at: lineTimes[2], to: -3, params: TRACK_SPRING },
    { at: lineTimes[3], to: 2.5, params: TRACK_SPRING },
  ]);

  const camRotateZ = springChain(t, 0, [
    { at: lineTimes[0], to: -1.6, params: TRACK_SPRING },
    { at: lineTimes[1], to: 1.5, params: TRACK_SPRING },
    { at: lineTimes[2], to: -1.4, params: TRACK_SPRING },
    { at: lineTimes[3], to: 1.1, params: TRACK_SPRING },
  ]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.lightCanvas }}>
      {/* Soft pastel sky-blue & blush-pink ambient aura orbs moving with camera parallax */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: -140,
          width: 760,
          height: 760,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(169,202,220,0.52) 0%, transparent 70%)",
          filter: "blur(40px)",
          transform: `translate(${(camX * 0.4).toFixed(1)}px, ${(camY * 0.3).toFixed(1)}px)`,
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
          background:
            "radial-gradient(circle, rgba(243,169,188,0.44) 0%, transparent 70%)",
          filter: "blur(44px)",
          transform: `translate(${(-camX * 0.35).toFixed(1)}px, ${(-camY * 0.35).toFixed(1)}px)`,
        }}
      />

      {/* Camera3D with drift=0 (Hyperframes motion-doctrine: zero idle wobble, pure intentional tracking) */}
      <Camera3D
        x={camX}
        y={camY}
        scale={camScale}
        rotateX={camRotateX}
        rotateY={camRotateY}
        rotateZ={camRotateZ}
        drift={0}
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
              padding: "54px 56px 48px 56px",
              borderRadius: 68,
              background: `linear-gradient(155deg, ${COLORS.skyCardTop} 0%, ${COLORS.skyCardBottom} 100%)`,
              boxShadow:
                "0 44px 100px rgba(45, 79, 108, 0.34), 0 14px 30px rgba(45, 79, 108, 0.18), inset 0 2px 2px rgba(255,255,255,0.35)",
              border: "1.5px solid rgba(255,255,255,0.28)",
              fontFamily: FONTS.ui,
              display: "flex",
              flexDirection: "column",
              gap: 42,
            }}
          >
            {/* Card Header: Cover Art + Track Info + Live Audio-Reactive Bars */}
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
                    0.3 +
                    0.7 *
                      Math.abs(Math.sin(t * (5.8 + barIdx * 1.15) + barIdx));
                  const barHeight = Math.max(
                    8,
                    (wave * 0.55 + beat * 0.55) * 34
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

            {/* Kinetic Word-by-Word Lyrics Block with Masked Baseline Rise & Spring Pop */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
                padding: "8px 0",
              }}
            >
              {SPOTIFY_LYRICS_LINES.map((line, lineIdx) => {
                const lineStart = line.words[0].startSec;
                const lineEnd = line.words[line.words.length - 1].endSec;
                const isActiveLine = t >= lineStart - 0.08 && t <= lineEnd + 0.15;

                // Subtle kinetic row shift: active line rises forward crisp, inactive rows stay calm
                const lineEntrance = springStep(
                  t - Math.max(0, lineIdx * 0.08),
                  { stiffness: 220, damping: 26 }
                );
                const rowMaskY = (1 - clamp01(lineEntrance)) * 54;

                return (
                  <div
                    key={lineIdx}
                    style={{
                      overflow: "hidden",
                      padding: "4px 2px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        columnGap: 16,
                        rowGap: 6,
                        lineHeight: 1.16,
                        transform: `translateY(${rowMaskY.toFixed(1)}px) scale(${isActiveLine ? 1.02 : 0.985})`,
                        transformOrigin: "left center",
                      }}
                    >
                      {line.words.map((w, wordIdx) => {
                        const dt = t - w.startSec;
                        const hitP = springStep(dt, WORD_SPRING);
                        const activeEase = expoOut(clamp01(dt / 0.18));
                        const isPower = POWER_WORDS.has(w.text.toLowerCase());
                        const isCurrent =
                          t >= w.startSec && t <= w.endSec + 0.12;

                        // Kinetic rise + spring scale overshoot right when word hits vocal
                        const kineticY =
                          dt > 0 ? (1 - hitP) * 14 : 0;
                        const kineticScale =
                          dt > 0
                            ? 1 +
                              (hitP - 1) * 0.16 +
                              (isCurrent && isPower ? 0.065 : isCurrent ? 0.035 : 0)
                            : 1;

                        const textColor =
                          activeEase > 0.04
                            ? isPower && dt > 0
                              ? COLORS.skyHighlight
                              : `rgba(255, 255, 255, ${(0.35 + activeEase * 0.65).toFixed(3)})`
                            : "rgba(18, 30, 44, 0.36)";

                        return (
                          <span
                            key={wordIdx}
                            style={{
                              display: "inline-block",
                              fontSize: 54,
                              fontWeight: 800,
                              fontStyle:
                                isPower && dt > 0 ? "italic" : "normal",
                              letterSpacing: isPower ? "-0.035em" : "-0.028em",
                              color: textColor,
                              transform: `translateY(${kineticY.toFixed(1)}px) scale(${kineticScale.toFixed(4)})`,
                              transformOrigin: "bottom center",
                              textShadow: isCurrent
                                ? isPower
                                  ? "0 6px 32px rgba(243, 169, 188, 0.65)"
                                  : "0 6px 24px rgba(255, 255, 255, 0.45)"
                                : "none",
                            }}
                          >
                            {w.text}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Card Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                paddingTop: 4,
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
