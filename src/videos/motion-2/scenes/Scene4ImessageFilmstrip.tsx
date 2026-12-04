import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera3D } from "../../../components/Camera3D";
import { FONTS } from "../../../config/theme";
import { evalPosterizeFrame } from "../../../library";
import { clamp01, springChain, springStep } from "../../../utils/springs";
import { MOTION_2_PALETTE, SCENE_4_MESSAGES } from "../config";

/** Authentic 3-dot iMessage typing indicator (purely frame-driven, zero CSS timers). */
const TypingBubble: React.FC<{ readonly frame: number }> = ({ frame }) => {
  const dotOpacity = (idx: number) =>
    0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 7 - idx * 0.95));

  return (
    <div
      style={{
        alignSelf: "flex-start",
        backgroundColor: MOTION_2_PALETTE.imessageGray,
        borderRadius: 22,
        borderBottomLeftRadius: 6,
        padding: "18px 24px",
        display: "flex",
        gap: 9,
      }}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: "#D2D5DC",
            opacity: dotOpacity(i),
          }}
        />
      ))}
    </div>
  );
};

/** Nostalgic monochrome 35mm Film-Strip Collage frame (`ui-filmstrip-collage-pop`). */
const FilmStripCard: React.FC<{
  readonly code: string;
  readonly caption: string;
  readonly variant: "train" | "morning";
  readonly steppedFrame: number;
  readonly enterFrame: number;
  readonly fps: number;
  readonly baseRotateDeg: number;
}> = ({ code, caption, variant, steppedFrame, enterFrame, fps, baseRotateDeg }) => {
  const s = springStep((steppedFrame - enterFrame) / fps, {
    damping: 16,
    stiffness: 230,
    mass: 0.75,
  });
  const jitter = Math.sin(steppedFrame * 0.35 + baseRotateDeg) * 1.1;

  return (
    <div
      style={{
        width: 310,
        padding: "14px 12px",
        backgroundColor: "#0D0E12",
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 6,
        boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
        transform: `translateY(${(1 - s) * 90}px) scale(${0.86 + 0.14 * s}) rotate(${baseRotateDeg + jitter}deg)`,
        opacity: clamp01(s * 2.2),
      }}
    >
      {/* Sprocket Holes Top */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          padding: "0 4px",
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((h) => (
          <span
            key={h}
            style={{
              width: 18,
              height: 10,
              borderRadius: 2,
              backgroundColor: "rgba(255,255,255,0.18)",
            }}
          />
        ))}
      </div>

      {/* Monochrome Stylized Frame */}
      <div
        style={{
          height: 162,
          borderRadius: 3,
          position: "relative",
          overflow: "hidden",
          background:
            variant === "train"
              ? "linear-gradient(180deg, #2B313C 0%, #161A21 58%, #0B0C10 100%)"
              : "linear-gradient(180deg, #8B95A3 0%, #3E4652 55%, #171A20 100%)",
          display: "flex",
          alignItems: "flex-end",
          padding: 12,
        }}
      >
        {/* Stylized Window / Horizon Silhouette */}
        {variant === "train" ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 22,
                left: 24,
                right: 24,
                height: 76,
                borderRadius: 12,
                border: "2px solid rgba(255,255,255,0.22)",
                background:
                  "linear-gradient(125deg, rgba(203,214,226,0.24) 0%, transparent 65%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 52,
                left: 44,
                width: 96,
                height: 2,
                backgroundColor: "rgba(255,255,255,0.45)",
                filter: "blur(1px)",
              }}
            />
          </>
        ) : (
          <div
            style={{
              position: "absolute",
              top: 26,
              left: 34,
              width: 68,
              height: 68,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,255,255,0.65) 0%, transparent 72%)",
              filter: "blur(6px)",
            }}
          />
        )}

        <span
          style={{
            position: "relative",
            fontFamily: FONTS.serifItalic,
            fontSize: 24,
            color: "rgba(255,255,255,0.9)",
          }}
        >
          {caption}
        </span>
      </div>

      {/* Film Edge Code + Sprockets Bottom */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 8,
          fontFamily: FONTS.appleSans,
          fontSize: 13,
          letterSpacing: "0.14em",
          color: "rgba(233, 199, 158, 0.72)",
        }}
      >
        <span>{code}</span>
        <span>400TX</span>
      </div>
    </div>
  );
};

/**
 * Scene 4 (24.65s - 30.65s, 360f) — Dark iMessage Thread + 10fps Monochrome 35mm Film-Strip Collage.
 * Audio covered: "And I'll miss you on a train, I'll miss you in the mornin'"
 * Obeys `text-message-animation` (real dark iOS chrome, staggered bubble drip, typing indicator before reply)
 * and `fx-posterize-low-fps` (`evalPosterizeFrame` at 10 fps for the collage layer).
 */
export const Scene4ImessageFilmstrip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Low-FPS quantized frame clock (10 fps) for the 35mm film-strip collage contrast
  const steppedFrame = evalPosterizeFrame(frame, fps, 10);

  // Camera tracks gently down & tilts as messages arrive (`cam-3d-follow-tilt`, `drift={0}`)
  const camY = springChain(t, 40, [
    { at: 0.45, to: 10, params: { stiffness: 110, damping: 22, mass: 1 } },
    { at: 2.75, to: -28, params: { stiffness: 110, damping: 22, mass: 1 } },
    { at: 4.35, to: -62, params: { stiffness: 110, damping: 22, mass: 1 } },
  ]);
  const camScale = interpolate(frame, [0, 360], [0.98, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRotY = interpolate(frame, [0, 180, 360], [5.5, 2.0, -3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #171D29 0%, ${MOTION_2_PALETTE.obsidian} 70%)`,
        overflow: "hidden",
      }}
    >
      {/* Low-FPS 35mm Monochrome Film-Strip Collage (Top-Right & Bottom-Left framing the iMessage card) */}
      <div
        style={{
          position: "absolute",
          top: 155,
          right: 76,
          zIndex: 4,
        }}
      >
        <FilmStripCard
          code="FRAME 19A"
          caption="on a train"
          variant="train"
          steppedFrame={steppedFrame}
          enterFrame={Math.round(0.85 * fps)}
          fps={fps}
          baseRotateDeg={6.5}
        />
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 345,
          left: 72,
          zIndex: 4,
        }}
      >
        <FilmStripCard
          code="FRAME 24B"
          caption="in the mornin'"
          variant="morning"
          steppedFrame={steppedFrame}
          enterFrame={Math.round(2.95 * fps)}
          fps={fps}
          baseRotateDeg={-5.8}
        />
      </div>

      {/* Main 3D Tilted iMessage Window (`drift={0}`) */}
      <Camera3D
        perspective={1350}
        y={camY}
        scale={camScale}
        rotateX={3}
        rotateY={camRotY}
        rotateZ={-2.2}
        drift={0}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "200px 92px 350px 92px",
            zIndex: 10,
          }}
        >
          <div
            style={{
              width: 856,
              borderRadius: 42,
              backgroundColor: "rgba(18, 20, 26, 0.88)",
              border: `1px solid ${MOTION_2_PALETTE.frostedBorder}`,
              boxShadow: "0 44px 120px rgba(0, 0, 0, 0.78)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Authentic iOS Dark Mode iMessage Header */}
            <div
              style={{
                padding: "22px 34px 20px 34px",
                backgroundColor: "rgba(28, 30, 38, 0.92)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: FONTS.appleSans,
                  fontSize: 18,
                  fontWeight: 600,
                  color: MOTION_2_PALETTE.pureWhite,
                  opacity: 0.78,
                }}
              >
                <span>02:47</span>
                <span>5G</span>
              </div>

              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "linear-gradient(145deg, #2D3748, #14171F)",
                  border: "1px solid rgba(203,214,226,0.24)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONTS.serifItalic,
                  fontSize: 28,
                  color: MOTION_2_PALETTE.silverHighlight,
                }}
              >
                Y
              </div>
              <div
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 23,
                  fontWeight: 600,
                  letterSpacing: "-0.012em",
                  color: MOTION_2_PALETTE.pureWhite,
                }}
              >
                You
              </div>
            </div>

            {/* Message Thread Area */}
            <div
              style={{
                padding: "36px 34px 44px 34px",
                minHeight: 520,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  fontFamily: FONTS.appleSans,
                  fontSize: 18,
                  color: MOTION_2_PALETTE.mutedWhite,
                  marginBottom: 8,
                }}
              >
                Today 2:47 AM
              </div>

              {SCENE_4_MESSAGES.map((msg) => {
                const enterFrame = Math.round(msg.enterSec * fps);
                const typingStart =
                  msg.typingStartSec !== undefined
                    ? Math.round(msg.typingStartSec * fps)
                    : null;

                // Show 3-dot typing indicator strictly BEFORE received bubble lands
                if (
                  msg.from === "them" &&
                  typingStart !== null &&
                  frame >= typingStart &&
                  frame < enterFrame
                ) {
                  return <TypingBubble key={`${msg.id}-typing`} frame={frame} />;
                }

                if (frame < enterFrame) {
                  return null;
                }

                const pop = springStep((frame - enterFrame) / fps, {
                  damping: 14,
                  stiffness: 220,
                  mass: 0.7,
                });
                const isSent = msg.from === "me";

                const parts = msg.emphasisWord
                  ? msg.text.split(msg.emphasisWord)
                  : [msg.text];

                return (
                  <div
                    key={msg.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: isSent ? "flex-end" : "flex-start",
                      transform: `translateY(${(1 - pop) * 26}px) scale(${0.86 + 0.14 * pop})`,
                      opacity: clamp01(pop * 2.5),
                      transformOrigin: isSent ? "bottom right" : "bottom left",
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "78%",
                        padding: "18px 26px",
                        borderRadius: 24,
                        borderBottomRightRadius: isSent ? 6 : 24,
                        borderBottomLeftRadius: isSent ? 24 : 6,
                        backgroundColor: isSent
                          ? MOTION_2_PALETTE.imessageBlue
                          : MOTION_2_PALETTE.imessageGray,
                        color: MOTION_2_PALETTE.pureWhite,
                        fontFamily: FONTS.appleSans,
                        fontSize: 36,
                        fontWeight: 500,
                        lineHeight: 1.24,
                        letterSpacing: "-0.014em",
                        boxShadow: "0 10px 26px rgba(0,0,0,0.35)",
                      }}
                    >
                      {msg.emphasisWord && parts.length === 2 ? (
                        <>
                          {parts[0]}
                          <span
                            style={{
                              fontFamily: FONTS.serifItalic,
                              fontSize: 44,
                              fontWeight: 400,
                            }}
                          >
                            {msg.emphasisWord}
                          </span>
                          {parts[1]}
                        </>
                      ) : (
                        msg.text
                      )}
                    </div>

                    {msg.status ? (
                      <span
                        style={{
                          marginTop: 7,
                          marginRight: 8,
                          fontFamily: FONTS.appleSans,
                          fontSize: 17,
                          fontWeight: 500,
                          color: MOTION_2_PALETTE.mistyBlue,
                          opacity: 0.72,
                        }}
                      >
                        {msg.status}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
