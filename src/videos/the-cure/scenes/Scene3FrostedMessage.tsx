import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { Camera3D } from "../../../components/Camera3D";
import { CHAT_MESSAGES, TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../../../config/theme";
import { clamp01, springChain, springStep } from "../../../utils/springs";

const CAM_TRACK_SPRING = { stiffness: 120, damping: 21, mass: 1 };
const WORD_STAGGER_SPRING = { stiffness: 300, damping: 26, mass: 0.8 };
const EMPHASIS_WORDS = new Set(["toxins", "bloodstream", "hard", "suck", "out"]);

const TypingIndicator: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        alignSelf: "flex-start",
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "22px 26px",
        borderRadius: 28,
        borderBottomLeftRadius: 8,
        background: "rgba(255,255,255,0.82)",
        boxShadow: "0 10px 26px rgba(0,0,0,0.12)",
      }}
    >
      {[0, 1, 2].map((dotIdx) => {
        const opacity =
          0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 7 - dotIdx * 0.95));
        const bounce = Math.sin(frame / 7 - dotIdx * 0.95) * -3;
        return (
          <span
            key={dotIdx}
            style={{
              width: 13,
              height: 13,
              borderRadius: 999,
              background: "#4A5568",
              opacity,
              transform: `translateY(${bounce}px)`,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Scene 3 (0:12.4 - 0:19.1): Frosted-Glass iMessage Chat
 * Upgraded with:
 * - Active Camera Zoom-In Tracking locked onto each incoming chat bubble (zero idle wobble).
 * - Word-by-Word Kinetic Typography baseline mask stagger & power-word accent inside bubbles.
 */
export const Scene3FrostedMessage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = useBeatPulse();

  const msg1Time = CHAT_MESSAGES[0]?.enterSec ?? 0.42;
  const msg2TypingTime =
    (CHAT_MESSAGES[1]?.enterSec ?? 3.68) -
    (CHAT_MESSAGES[1]?.typingSec ?? 1.05);
  const msg2Time = CHAT_MESSAGES[1]?.enterSec ?? 3.68;

  // Dynamic Camera Zoom-In & Tracking across the two emotional bubbles
  const camScale =
    springChain(t, 1.02, [
      { at: msg1Time, to: 1.22, params: CAM_TRACK_SPRING },
      { at: msg2TypingTime, to: 1.15, params: CAM_TRACK_SPRING },
      { at: msg2Time, to: 1.28, params: CAM_TRACK_SPRING },
    ]) +
    beat * 0.014;

  const camX = springChain(t, 0, [
    { at: msg1Time, to: -82, params: CAM_TRACK_SPRING },
    { at: msg2TypingTime, to: 52, params: CAM_TRACK_SPRING },
    { at: msg2Time, to: 88, params: CAM_TRACK_SPRING },
  ]);

  const camY = springChain(t, 20, [
    { at: msg1Time, to: 118, params: CAM_TRACK_SPRING },
    { at: msg2TypingTime, to: 18, params: CAM_TRACK_SPRING },
    { at: msg2Time, to: -34, params: CAM_TRACK_SPRING },
  ]);

  const camRotateY = springChain(t, 0, [
    { at: msg1Time, to: 6.5, params: CAM_TRACK_SPRING },
    { at: msg2TypingTime, to: -3, params: CAM_TRACK_SPRING },
    { at: msg2Time, to: -6.8, params: CAM_TRACK_SPRING },
  ]);

  const camRotateX = springChain(t, 2, [
    { at: msg1Time, to: -2, params: CAM_TRACK_SPRING },
    { at: msg2Time, to: 2.5, params: CAM_TRACK_SPRING },
  ]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#8DB4CC" }}>
      {/* Blurred full-bleed "the cure" album cover backdrop */}
      <AbsoluteFill>
        <Img
          src={staticFile(TRACK_CONFIG.coverArt)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${(1.22 + (camScale - 1) * 0.25).toFixed(4)})`,
            filter: "blur(38px) saturate(1.25) brightness(0.95)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(16,24,36,0.22) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Zero idle wobble — pure intentional zoom-in tracking camera */}
      <Camera3D
        x={camX}
        y={camY}
        scale={camScale}
        rotateY={camRotateY}
        rotateX={camRotateX}
        drift={0}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 110,
          }}
        >
          {/* Frosted-Glass iOS iMessage Window */}
          <div
            style={{
              width: 880,
              height: 1120,
              borderRadius: 62,
              background: "rgba(255, 255, 255, 0.24)",
              backdropFilter: "blur(32px)",
              border: "2px solid rgba(255, 255, 255, 0.48)",
              boxShadow:
                "0 44px 110px rgba(15, 28, 42, 0.34), inset 0 2px 3px rgba(255,255,255,0.65)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
              fontFamily: FONTS.ui,
            }}
          >
            {/* iOS Contact Header */}
            <div
              style={{
                padding: "36px 40px 28px 40px",
                borderBottom: "1.5px solid rgba(255,255,255,0.28)",
                background: "rgba(255,255,255,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 5L8 12L15 19"
                  stroke={COLORS.imessageBlue}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Img
                  src={staticFile(TRACK_CONFIG.coverArt)}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 999,
                    objectFit: "cover",
                    border: "2.5px solid rgba(255,255,255,0.8)",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.18)",
                  }}
                />
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#14181F",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {TRACK_CONFIG.artist}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: "#22C55E",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 600,
                      color: "rgba(20,24,31,0.62)",
                    }}
                  >
                    playing {TRACK_CONFIG.title}
                  </span>
                </div>
              </div>

              <div style={{ width: 36 }} />
            </div>

            {/* Live Message Thread with Kinetic Word-by-Word Typography */}
            <div
              style={{
                flex: 1,
                padding: "36px 40px",
                display: "flex",
                flexDirection: "column",
                gap: 32,
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  fontSize: 22,
                  fontWeight: 600,
                  color: "rgba(20,24,31,0.55)",
                  marginBottom: 4,
                }}
              >
                Today 11:42 PM
              </div>

              {CHAT_MESSAGES.map((msg, idx) => {
                const isSent = msg.from === "me";
                const enterFrame = Math.round(msg.enterSec * fps);
                const typingFrames = Math.round((msg.typingSec ?? 0) * fps);
                const typingStart = enterFrame - typingFrames;

                const isTyping =
                  !isSent &&
                  typingFrames > 0 &&
                  frame >= typingStart &&
                  frame < enterFrame;

                if (isTyping) {
                  return <TypingIndicator key={`typing-${idx}`} />;
                }

                if (frame < enterFrame) {
                  return null;
                }

                const bubbleSpring = spring({
                  frame: frame - enterFrame,
                  fps,
                  config: { damping: 16, stiffness: 220, mass: 0.7 },
                });

                const reactionFrame =
                  enterFrame + Math.round((msg.reactionDelaySec ?? 0.65) * fps);
                const reactionSpring = spring({
                  frame: frame - reactionFrame,
                  fps,
                  config: SPRINGS.bouncy,
                });

                const words = msg.text.split(" ");

                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: isSent ? "flex-end" : "flex-start",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        maxWidth: "82%",
                        padding: "24px 30px",
                        borderRadius: 32,
                        borderBottomRightRadius: isSent ? 10 : 32,
                        borderBottomLeftRadius: isSent ? 32 : 10,
                        background: isSent
                          ? COLORS.imessageBlue
                          : "rgba(255, 255, 255, 0.88)",
                        color: isSent ? "#FFFFFF" : "#14181F",
                        fontSize: 35,
                        fontWeight: 600,
                        lineHeight: 1.28,
                        letterSpacing: "-0.02em",
                        boxShadow: isSent
                          ? "0 16px 36px rgba(10, 132, 255, 0.36)"
                          : "0 14px 32px rgba(15, 28, 42, 0.16)",
                        opacity: interpolate(bubbleSpring, [0, 1], [0, 1]),
                        transform: `translateY(${interpolate(bubbleSpring, [0, 1], [28, 0])}px) scale(${interpolate(bubbleSpring, [0, 1], [0.88, 1])})`,
                        transformOrigin: isSent ? "bottom right" : "bottom left",
                      }}
                    >
                      {/* Word-by-word kinetic baseline mask stagger synced to vocal cadence */}
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          columnGap: 10,
                          rowGap: 4,
                        }}
                      >
                        {words.map((word, wIdx) => {
                          const wordDelay = wIdx * 0.22;
                          const wordDt = t - (msg.enterSec + wordDelay);
                          const wP = springStep(wordDt, WORD_STAGGER_SPRING);
                          const isEmphasis = EMPHASIS_WORDS.has(
                            word.toLowerCase().replace(/[^a-z]/g, "")
                          );
                          const visible = wordDt >= -0.02;

                          return (
                            <span
                              key={wIdx}
                              style={{
                                display: "inline-block",
                                overflow: "hidden",
                                verticalAlign: "bottom",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-block",
                                  fontWeight: isEmphasis ? 800 : 600,
                                  fontStyle: isEmphasis ? "italic" : "normal",
                                  color: isEmphasis
                                    ? isSent
                                      ? COLORS.skyHighlight
                                      : COLORS.blushDeep
                                    : "inherit",
                                  opacity: visible ? clamp01(wP * 1.4) : 0,
                                  transform: `translateY(${((1 - wP) * 34).toFixed(1)}px) scale(${(0.92 + wP * 0.08).toFixed(4)})`,
                                }}
                              >
                                {word}
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Tapback emoji reaction pill */}
                      {msg.reaction && frame >= reactionFrame && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: -22,
                            [isSent ? "left" : "right"]: 16,
                            width: 48,
                            height: 48,
                            borderRadius: 999,
                            background: "rgba(255,255,255,0.96)",
                            boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 26,
                            transform: `scale(${interpolate(reactionSpring, [0, 1], [0, 1])})`,
                          }}
                        >
                          {msg.reaction}
                        </div>
                      )}
                    </div>

                    {msg.timeLabel && (
                      <span
                        style={{
                          fontSize: 19,
                          fontWeight: 500,
                          color: "rgba(20,24,31,0.52)",
                          padding: "6px 10px 0 10px",
                          opacity: interpolate(bubbleSpring, [0, 1], [0, 1]),
                        }}
                      >
                        {isSent ? `Read ${msg.timeLabel}` : msg.timeLabel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Authentic Frosted iMessage Compose Bar */}
            <div
              style={{
                padding: "24px 34px 34px 34px",
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 70,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.44)",
                  border: "1.5px solid rgba(255,255,255,0.62)",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 30px",
                  fontSize: 26,
                  fontWeight: 500,
                  color: "rgba(20,24,31,0.48)",
                }}
              >
                iMessage
              </div>
              <div
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: 999,
                  background: COLORS.imessageBlue,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 10px 24px rgba(10, 132, 255, 0.36)",
                }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 19V5M12 5L6 11M12 5L18 11"
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
