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
import { useBeatPulse } from "../components/AudioPulse";
import { Camera3D } from "../components/Camera3D";
import { CHAT_MESSAGES, TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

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
        background: "rgba(255,255,255,0.78)",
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

export const Scene3FrostedMessage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const beat = useBeatPulse();

  // Glass window entrance
  const cardSpring = spring({
    frame,
    fps,
    config: SPRINGS.smooth,
  });

  // Dynamic 3D camera pan tracking the 2 real emotional chorus bubbles (0.42s & 3.68s)
  const camX = interpolate(t, [0, 0.9, 3.2, 4.3, totalSec], [0, -34, -14, 34, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camY = interpolate(t, [0, 0.9, 3.2, 4.3, totalSec], [38, 22, 6, -28, -16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRotateY = interpolate(t, [0, 0.9, 3.2, 4.3, totalSec], [0, 6.5, 2, -6.5, -1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale =
    interpolate(cardSpring, [0, 1], [0.86, 1.04]) +
    interpolate(t, [0, totalSec], [0, 0.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    beat * 0.015;

  return (
    <AbsoluteFill style={{ backgroundColor: "#8DB4CC" }}>
      {/* Blurred full-bleed "the cure" album cover backdrop (ala Espresso iMessage scene) */}
      <AbsoluteFill>
        <Img
          src={staticFile(TRACK_CONFIG.coverArt)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.22 + Math.sin(t * 0.6) * 0.03})`,
            filter: "blur(40px) saturate(1.25) brightness(0.95)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(16,24,36,0.22) 100%)",
          }}
        />
      </AbsoluteFill>

      <Camera3D
        x={camX}
        y={camY}
        scale={camScale}
        rotateY={camRotateY}
        rotateX={interpolate(t, [0, 5.5], [4, -3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        drift={0.8}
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
              {/* Back chevron */}
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 5L8 12L15 19"
                  stroke={COLORS.imessageBlue}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Center Avatar + Contact Name */}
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

              {/* Right spacer for optical centering */}
              <div style={{ width: 36 }} />
            </div>

            {/* Live Message Thread */}
            <div
              style={{
                flex: 1,
                padding: "36px 40px",
                display: "flex",
                flexDirection: "column",
                gap: 28,
              }}
            >
              {/* Centered timestamp divider */}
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
                  config: { damping: 14, stiffness: 210, mass: 0.7 },
                });

                const reactionFrame =
                  enterFrame + Math.round((msg.reactionDelaySec ?? 0.45) * fps);
                const reactionSpring = spring({
                  frame: frame - reactionFrame,
                  fps,
                  config: SPRINGS.bouncy,
                });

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
                        maxWidth: "78%",
                        padding: "22px 30px",
                        borderRadius: 32,
                        borderBottomRightRadius: isSent ? 10 : 32,
                        borderBottomLeftRadius: isSent ? 32 : 10,
                        background: isSent
                          ? COLORS.imessageBlue
                          : "rgba(255, 255, 255, 0.84)",
                        color: isSent ? "#FFFFFF" : "#14181F",
                        fontSize: 34,
                        fontWeight: 600,
                        lineHeight: 1.25,
                        letterSpacing: "-0.015em",
                        boxShadow: isSent
                          ? "0 14px 32px rgba(10, 132, 255, 0.34)"
                          : "0 12px 28px rgba(15, 28, 42, 0.14)",
                        opacity: interpolate(bubbleSpring, [0, 1], [0, 1]),
                        transform: `translateY(${interpolate(bubbleSpring, [0, 1], [28, 0])}px) scale(${interpolate(bubbleSpring, [0, 1], [0.86, 1])})`,
                        transformOrigin: isSent ? "bottom right" : "bottom left",
                      }}
                    >
                      {msg.text}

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
                            background: "rgba(255,255,255,0.95)",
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
