import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { Camera3D } from "../../../components/Camera3D";
import { FONTS } from "../../../config/theme";
import {
  buildNeonRgbTextShadow,
  evalCameraRoll180,
  evalCharPopBounce,
  evalParallax25D,
  evalTrimPathProgress,
} from "../../../library";
import { clamp01, expoOut } from "../../../utils/springs";
import { MOTION_2_PALETTE } from "../config";

const CLIMAX_CHARS = Array.from("I think about you");

/**
 * Scene 6 (33.90s - 38.07s, 250f) — Climax 2.5D Z-Depth Parallax + 180° Camera Roll + Handwriting Outro.
 * Audio covered:
 *   - 0.00-2.40s (global 33.90-36.30s): "I think about you" (Matty Healy) + "(Don't let go)"
 *   - 2.40-4.17s (global 36.30-38.07s): "About you (Don't let go)" handwritten SVG stroke outro
 *
 * Sign discipline (`cut-the-curve` Inverse Zoom-Through):
 *   Arrives composed at scale >= 1 during Seam 5->6 (first 27 frames) — zero grow-from-small fighting!
 * Strictly ZERO watermark or credit.
 */
export const Scene6ParallaxRollOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = useBeatPulse();
  const t = frame / fps;

  // Continuous intentional 2.5D camera glide driving 3 depth planes (`evalParallax25D`)
  const camX = interpolate(frame, [0, 145, 250], [36, -24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camY = interpolate(frame, [0, 145, 250], [-22, 18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bgPlane = evalParallax25D(camX, camY, "background");
  const midPlane = evalParallax25D(camX, camY, "midground");
  const fgPlane = evalParallax25D(camX, camY, "foreground");

  // 180° Camera Roll (`evalCameraRoll180`) pivots smoothly between "I think about you" and final "About you" outro
  const rollStart = Math.round(2.15 * fps); // ~129f (global ~36.05s)
  const rollDeg = evalCameraRoll180(frame, {
    startFrame: rollStart,
    durationFrames: 34,
    fromDeg: 0,
    toDeg: 180,
  });

  const showOutro = rollDeg >= 90;
  const climaxOpacity = clamp01(1 - (rollDeg - 55) / 35);
  const outroOpacity = clamp01((rollDeg - 90) / 35);

  // Handwritten SVG stroke draw-on (`evalTrimPathProgress`) for "About you"
  const handwriteProgress = evalTrimPathProgress(frame, rollStart + 16, 48);

  // Backing whisper "(Don't let go)" reveal
  const whisperProgress = expoOut((t - 1.05) / 0.55);
  const outroWhisperProgress = expoOut((t - 2.9) / 0.5);

  // Gentle fade-out at very end of clip (last 0.45s)
  const endFade = clamp01(1 - (t - 3.72) / 0.45);

  // Subtle misty silver-blue bloom (`buildNeonRgbTextShadow`)
  const mistyGlow = buildNeonRgbTextShadow("rgba(158, 176, 194, 0.55)", 2);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, #1B2433 0%, ${MOTION_2_PALETTE.obsidian} 66%, ${MOTION_2_PALETTE.obsidianDeep} 100%)`,
        overflow: "hidden",
      }}
    >
      <Camera3D
        perspective={1400}
        scale={1 + beat * 0.015}
        rotateZ={rollDeg}
        drift={0}
      >
        {/* BACKGROUND PLANE (0.45x Parallax + Soft Blur): Echoing "(Don't let go)" */}
        <AbsoluteFill
          style={{
            justifyContent: "space-between",
            alignItems: "center",
            padding: "210px 60px 360px 60px",
            transform: `translate3d(${bgPlane.x}px, ${bgPlane.y}px, -220px)`,
            filter: `blur(${bgPlane.blurPx}px)`,
            opacity: 0.22 * endFade,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.serifItalic,
              fontSize: 92,
              color: MOTION_2_PALETTE.mistyBlue,
              letterSpacing: "0.04em",
            }}
          >
            (Don&apos;t let go)
          </div>
          <div
            style={{
              fontFamily: FONTS.serifItalic,
              fontSize: 92,
              color: MOTION_2_PALETTE.mistyBlue,
              letterSpacing: "0.04em",
              transform: "rotate(180deg)",
            }}
          >
            (Don&apos;t let go)
          </div>
        </AbsoluteFill>

        {/* MIDGROUND PLANE (1.0x Sharp Focus) */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "160px 90px 320px 90px",
            transform: `translate3d(${midPlane.x}px, ${midPlane.y}px, 0px)`,
            opacity: endFade,
          }}
        >
          {/* PHASE 1 (0° Upright): "I think about you" with Per-Character Pop (`evalCharPopBounce`) */}
          {!showOutro ? (
            <div
              style={{
                width: 880,
                textAlign: "center",
                opacity: climaxOpacity,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 26,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                  color: MOTION_2_PALETTE.mistyBlue,
                }}
              >
                THE 1975 — ABOUT YOU
              </div>

              <div
                aria-label="I think about you"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  alignItems: "baseline",
                }}
              >
                {CLIMAX_CHARS.map((ch, idx) => {
                  // Wait cleanly past the first 10 frames of Inverse Zoom arrival,
                  // keeping letters composed at scale>=1 initially so Z-sign never fights!
                  const bounce = evalCharPopBounce(frame, fps, idx, {
                    startFrame: 22,
                    staggerFrames: 2,
                    bouncePx: 22,
                  });
                  const isAboutYou = idx >= 8;
                  const settledScale = frame < 22 ? 1 : 0.85 + 0.15 * bounce.scale;
                  const settledY = frame < 22 ? 0 : bounce.translateY * 0.65;

                  return (
                    <span
                      key={`${ch}-${idx}`}
                      aria-hidden="true"
                      style={{
                        display: "inline-block",
                        whiteSpace: "pre",
                        fontFamily: isAboutYou
                          ? FONTS.serifItalic
                          : FONTS.appleSans,
                        fontSize: isAboutYou ? 124 : 88,
                        fontWeight: isAboutYou ? 400 : 800,
                        letterSpacing: isAboutYou ? "-0.01em" : "-0.026em",
                        lineHeight: 1.04,
                        color: MOTION_2_PALETTE.pureWhite,
                        textShadow: mistyGlow,
                        transform: `translateY(${settledY}px) scale(${settledScale}) rotate(${bounce.rotateZ * 0.4}deg)`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>

              <div
                style={{
                  fontFamily: FONTS.serifItalic,
                  fontSize: 54,
                  color: MOTION_2_PALETTE.silverHighlight,
                  opacity: whisperProgress * 0.9,
                  transform: `translateY(${(1 - whisperProgress) * 18}px)`,
                }}
              >
                (Don&apos;t let go)
              </div>
            </div>
          ) : (
            /* PHASE 2 (Counter-Rotated 180° so it lands upright after Camera Roll): Handwritten Outro */
            <div
              style={{
                transform: "rotate(180deg)",
                width: 860,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 28,
                opacity: outroOpacity,
              }}
            >
              {/* Main Upright Editorial Title */}
              <div
                style={{
                  fontFamily: FONTS.serifItalic,
                  fontSize: 164,
                  fontWeight: 400,
                  lineHeight: 0.95,
                  color: MOTION_2_PALETTE.pureWhite,
                  textShadow: mistyGlow,
                }}
              >
                About you
              </div>

              {/* Calligraphic Handwritten Stroke Flourish (`evalTrimPathProgress`) */}
              <svg
                width="540"
                height="64"
                viewBox="0 0 540 64"
                style={{ overflow: "visible", marginTop: -8 }}
              >
                <path
                  d="M 28 38 C 110 12, 185 56, 270 32 C 355 8, 435 46, 512 24"
                  fill="none"
                  stroke={MOTION_2_PALETTE.silverHighlight}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={560}
                  strokeDashoffset={560 * (1 - handwriteProgress)}
                  style={{
                    filter: "drop-shadow(0 0 10px rgba(203,214,226,0.7))",
                  }}
                />
              </svg>

              <div
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 32,
                  fontWeight: 500,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: MOTION_2_PALETTE.mistyBlue,
                  opacity: outroWhisperProgress * 0.85,
                  transform: `translateY(${(1 - outroWhisperProgress) * 14}px)`,
                }}
              >
                DON&apos;T LET GO
              </div>
            </div>
          )}
        </AbsoluteFill>

        {/* FOREGROUND PLANE (1.85x Parallax + Shallow DOF Blur): Atmospheric Silver Light Bars */}
        <AbsoluteFill
          style={{
            transform: `translate3d(${fgPlane.x}px, ${fgPlane.y}px, 180px)`,
            filter: `blur(${fgPlane.blurPx + 4}px)`,
            pointerEvents: "none",
            opacity: 0.26 * endFade,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 120,
              left: -120,
              width: 520,
              height: 16,
              borderRadius: 99,
              background:
                "linear-gradient(90deg, transparent, rgba(203,214,226,0.75), transparent)",
              transform: "rotate(-16deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 240,
              right: -110,
              width: 560,
              height: 18,
              borderRadius: 99,
              background:
                "linear-gradient(90deg, transparent, rgba(158,176,194,0.75), transparent)",
              transform: "rotate(-16deg)",
            }}
          />
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
