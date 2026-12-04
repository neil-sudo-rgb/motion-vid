import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { Camera3D } from "../../../components/Camera3D";
import { FONTS } from "../../../config/theme";
import {
  evalCardFlip3D,
  evalTypewriter,
} from "../../../library";
import { clamp01, expoOut, springStep } from "../../../utils/springs";
import { MOTION_2_PALETTE } from "../config";

/**
 * Scene 1 (0.00s - 6.75s, 405f) — Floating macOS Apple Notes -> 3D Card Flip -> Safari Search + iOS Notification.
 * Audio covered: 0.0-2.0s shoegaze pad swell + 2.0-5.8s "Do you think I have forgotten?" (1st time).
 * - Obeys `short-form-video`: Frame-0 hook is immediately composed and legible (zero fade-up from black).
 * - Obeys `motion-doctrine`: Camera with intent (`drift={0}`), continuous purposeful push into Seam 1->2.
 */
export const Scene1AppleNotesFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = useBeatPulse();
  const t = frame / fps;

  // 3D Y-axis card flip at 3.55s (213f) lasting 28 frames (~0.47s)
  const flipStartFrame = Math.round(3.55 * fps);
  const flipDuration = 28;
  const flip = evalCardFlip3D(frame, {
    startFrame: flipStartFrame,
    durationFrames: flipDuration,
    totalDeg: 180,
  });

  // Swap visible face cleanly at 90° midpoint so Safari reads upright
  const isSafariFace = flip.rotateY >= 90;
  const faceRotateY = isSafariFace ? flip.rotateY - 180 : flip.rotateY;

  // Frame-0 hook note typing (starts visible at frame 0, completes right on "Do you think I have forgotten")
  const notesHook = evalTypewriter(frame, fps, "Do you think I have forgotten", {
    startFrame: -14, // already shows "Do you" on frame 0 per short-form-video hook law
    charsPerSecond: 10.5,
  });

  // Safari search bar types query right as flip lands
  const safariQuery = evalTypewriter(frame, fps, "Do you think I have forgotten?", {
    startFrame: flipStartFrame + 10,
    charsPerSecond: 24,
  });

  // iOS Notification banner drops in at 5.05s (`ui-ios-notif-spring`)
  const notifEnter = springStep(t - 5.05, {
    damping: 14,
    stiffness: 210,
    mass: 0.72,
  });
  const notifY = interpolate(notifEnter, [0, 1], [-190, 0]);

  // Purposeful camera travel: wide angled establish -> slight push-in as vocal builds -> accelerate into Z-push seam
  const camProgress = expoOut(frame / (3.4 * fps));
  const lateZoom = clamp01((t - 5.5) / 1.25);
  const camScale = 0.96 + camProgress * 0.06 + lateZoom * 0.08 + beat * 0.012;
  const camRotY = interpolate(frame, [0, 210, 405], [-7, -2.5, 2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRotX = interpolate(frame, [0, 405], [4.5, 1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRotZ = interpolate(frame, [0, 405], [-3.2, -1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const mistShift = interpolate(frame, [0, 405], [-40, 50]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 34%, #1B2331 0%, ${MOTION_2_PALETTE.obsidian} 68%, ${MOTION_2_PALETTE.obsidianDeep} 100%)`,
      }}
    >
      {/* Subtle misty silver-blue atmospheric haze (intentional slow travel) */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          background:
            "radial-gradient(ellipse 68% 42% at 50% 42%, rgba(158, 176, 194, 0.16), transparent 72%)",
          transform: `translate3d(${mistShift}px, ${-mistShift * 0.3}px, 0)`,
        }}
      />

      {/* iOS Notification Banner (`ui-ios-notif-spring`) — inside top safe margin (>=120px) */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 90,
          right: 90,
          zIndex: 20,
          transform: `translateY(${notifY}px) scale(${0.92 + 0.08 * notifEnter})`,
          opacity: clamp01(notifEnter * 2.2),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "22px 28px",
            borderRadius: 30,
            backgroundColor: "rgba(30, 34, 44, 0.84)",
            border: `1px solid ${MOTION_2_PALETTE.frostedBorder}`,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "linear-gradient(145deg, #273245, #12161E)",
              border: "1px solid rgba(203,214,226,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.serifItalic,
              fontSize: 30,
              color: MOTION_2_PALETTE.silverHighlight,
            }}
          >
            19
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 4,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 23,
                  fontWeight: 600,
                  letterSpacing: "-0.012em",
                  color: MOTION_2_PALETTE.pureWhite,
                }}
              >
                Messages
              </span>
              <span
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 20,
                  color: MOTION_2_PALETTE.mistyBlue,
                }}
              >
                now
              </span>
            </div>
            <div
              style={{
                fontFamily: FONTS.serifItalic,
                fontSize: 32,
                color: MOTION_2_PALETTE.silverHighlight,
                lineHeight: 1.15,
              }}
            >
              About you?
            </div>
          </div>
        </div>
      </div>

      {/* Main 3D Stage (`drift={0}` per motion-doctrine no-idle-wobble law) */}
      <Camera3D
        perspective={1350}
        scale={camScale}
        rotateX={camRotX}
        rotateY={camRotY}
        rotateZ={camRotZ}
        drift={0}
      >
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "160px 90px 320px 90px",
          }}
        >
          {/* Flippable macOS Window Card */}
          <div
            style={{
              width: 880,
              minHeight: 620,
              borderRadius: 34,
              backgroundColor: isSafariFace
                ? "rgba(22, 26, 35, 0.92)"
                : MOTION_2_PALETTE.notesSurface,
              border: `1px solid ${MOTION_2_PALETTE.frostedBorder}`,
              boxShadow:
                "0 44px 120px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.08)",
              transform: `scale(${flip.scale}) rotateY(${faceRotateY}deg)`,
              filter: flip.blurPx > 0.2 ? `blur(${flip.blurPx.toFixed(1)}px)` : undefined,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* macOS Window Chrome Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "24px 32px",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
                backgroundColor: "rgba(255,255,255,0.025)",
              }}
            >
              <div style={{ display: "flex", gap: 12 }}>
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    backgroundColor: "#FF5F56",
                  }}
                />
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    backgroundColor: "#FFBD2E",
                  }}
                />
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    backgroundColor: "#27C93F",
                  }}
                />
              </div>
              <div
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 20,
                  fontWeight: 500,
                  letterSpacing: "-0.012em",
                  color: MOTION_2_PALETTE.mistyBlue,
                }}
              >
                {isSafariFace ? "safari — search" : "Notes — 2:47 AM"}
              </div>
              <div style={{ width: 64 }} />
            </div>

            {!isSafariFace ? (
              /* FACE A: Apple Notes Dark Mode */
              <div
                style={{
                  flex: 1,
                  padding: "56px 52px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.appleSans,
                      fontSize: 22,
                      fontWeight: 500,
                      letterSpacing: "0.02em",
                      color: MOTION_2_PALETTE.mistyBlue,
                      marginBottom: 28,
                      opacity: 0.72,
                    }}
                  >
                    Unsent Draft
                  </div>

                  <div
                    style={{
                      fontFamily: FONTS.appleSans,
                      fontSize: 66,
                      fontWeight: 700,
                      lineHeight: 1.12,
                      letterSpacing: "-0.024em",
                      color: MOTION_2_PALETTE.pureWhite,
                    }}
                  >
                    {notesHook.visibleText.replace("forgotten", "")}
                    {notesHook.visibleText.includes("forgotten") ? (
                      <span
                        style={{
                          fontFamily: FONTS.serifItalic,
                          fontWeight: 400,
                          fontSize: 80,
                          color: MOTION_2_PALETTE.silverHighlight,
                        }}
                      >
                        forgotten
                      </span>
                    ) : null}
                    <span
                      style={{
                        display: "inline-block",
                        width: 4,
                        height: 62,
                        marginLeft: 6,
                        verticalAlign: "middle",
                        backgroundColor: MOTION_2_PALETTE.imessageBlue,
                        opacity: notesHook.showCursor ? 1 : 0,
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: 28,
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    fontFamily: FONTS.appleSans,
                    fontSize: 20,
                    color: MOTION_2_PALETTE.mutedWhite,
                  }}
                >
                  <span>Aa</span>
                  <span>The 1975 — About You</span>
                </div>
              </div>
            ) : (
              /* FACE B: Safari / Search Bar Face after 3D Card Flip */
              <div
                style={{
                  flex: 1,
                  padding: "64px 48px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 38,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.serifRegular,
                    fontSize: 78,
                    letterSpacing: "-0.02em",
                    color: MOTION_2_PALETTE.silverHighlight,
                  }}
                >
                  Search
                </div>

                {/* Search Input Pill */}
                <div
                  style={{
                    width: "100%",
                    padding: "26px 32px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(203, 214, 226, 0.22)",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke={MOTION_2_PALETTE.mistyBlue}
                      strokeWidth="2.2"
                    />
                    <path
                      d="M16.5 16.5L21 21"
                      stroke={MOTION_2_PALETTE.mistyBlue}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div
                    style={{
                      fontFamily: FONTS.appleSans,
                      fontSize: 34,
                      fontWeight: 500,
                      letterSpacing: "-0.014em",
                      color: MOTION_2_PALETTE.pureWhite,
                    }}
                  >
                    {safariQuery.visibleText}
                    <span
                      style={{
                        color: MOTION_2_PALETTE.imessageBlue,
                        opacity: safariQuery.showCursor ? 1 : 0,
                      }}
                    >
                      |
                    </span>
                  </div>
                </div>

                {/* Suggested Result Line */}
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    opacity: clamp01((frame - (flipStartFrame + 24)) / 18),
                  }}
                >
                  <div
                    style={{
                      padding: "18px 28px",
                      borderRadius: 18,
                      backgroundColor: "rgba(255,255,255,0.04)",
                      fontFamily: FONTS.appleSans,
                      fontSize: 25,
                      color: MOTION_2_PALETTE.mistyBlue,
                    }}
                  >
                    Suggested:{" "}
                    <span
                      style={{
                        fontFamily: FONTS.serifItalic,
                        fontSize: 31,
                        color: MOTION_2_PALETTE.pureWhite,
                      }}
                    >
                      about you — memories that stay
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
