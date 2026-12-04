import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../../config/theme";
import {
  evalAnamorphicFlareCut,
  evalMarqueeOffset,
  evalTrimPathProgress,
} from "../../../library";
import { clamp01, expoOut, springStep } from "../../../utils/springs";
import { MOTION_2_PALETTE } from "../config";

const MARQUEE_ROWS = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * Scene 5 (30.35s - 34.35s, 240f) — Infinite Kinetic Marquee Wall -> Stillness-Before-Climax -> Anamorphic Flare Cut.
 * Audio covered:
 *   - 0.00-2.85s (global 30.35-33.20s): "I never know what to think about..."
 *   - 2.85-3.45s (global 33.20-33.80s): 0.55s Stillness-Before-Climax (`motion-doctrine` dramatic comma)
 *   - 3.45-4.00s (global 33.80-34.35s): Horizontal Anamorphic Optical Flare (`evalAnamorphicFlareCut`) launching Scene 6 climax
 */
export const Scene5FlareMarqueeWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Stillness-before-climax window: smoothly dims marquee & holds quiet tension from 2.85s -> 3.45s
  const stillnessDim = clamp01((t - 2.75) / 0.35);
  const effectiveMarqueeFrame = Math.min(frame, Math.round(2.95 * fps));

  // Center punchline card entrance + progressive wavy underline (`evalTrimPathProgress`)
  const cardEnter = springStep((frame - 6) / fps, {
    damping: 18,
    stiffness: 200,
    mass: 0.85,
  });
  const underlineProgress = evalTrimPathProgress(frame, Math.round(1.15 * fps), 30);

  // Horizontal Anamorphic Optical Flare peaking at 3.68s (frame 221) right into Seam 5->6
  const flarePeakFrame = Math.round(3.68 * fps);
  const flare = evalAnamorphicFlareCut(frame, flarePeakFrame, 16);

  // Subtle quiet spotlight text during stillness comma ("...")
  const silenceHoldOpacity =
    clamp01((t - 2.9) / 0.18) * clamp01(1 - (t - 3.52) / 0.16);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: MOTION_2_PALETTE.obsidian,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Infinite Alternating Kinetic Marquee Wall (`evalMarqueeOffset`) */}
      <AbsoluteFill
        style={{
          justifyContent: "space-between",
          padding: "130px 0 260px 0",
          opacity: (1 - stillnessDim * 0.88) * 0.24,
        }}
      >
        {MARQUEE_ROWS.map((row) => {
          const offsetX = evalMarqueeOffset(
            effectiveMarqueeFrame,
            fps,
            row,
            195,
            1100
          );
          const isCenterRow = row === 3;
          return (
            <div
              key={row}
              style={{
                whiteSpace: "nowrap",
                fontFamily: isCenterRow ? FONTS.serifItalic : FONTS.appleSans,
                fontSize: isCenterRow ? 104 : 74,
                fontWeight: isCenterRow ? 400 : 800,
                letterSpacing: isCenterRow ? "-0.01em" : "-0.028em",
                color: isCenterRow
                  ? MOTION_2_PALETTE.silverHighlight
                  : MOTION_2_PALETTE.mistyBlue,
                transform: `translateX(${offsetX}px)`,
              }}
            >
              I NEVER KNOW WHAT TO THINK ABOUT • I NEVER KNOW WHAT TO THINK ABOUT •
              I NEVER KNOW WHAT TO THINK ABOUT •
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Center Frosted Highlight Card */}
      <div
        style={{
          position: "relative",
          zIndex: 8,
          width: 860,
          padding: "56px 52px 48px 52px",
          borderRadius: 34,
          backgroundColor: "rgba(18, 22, 30, 0.86)",
          border: `1px solid ${MOTION_2_PALETTE.frostedBorder}`,
          boxShadow: "0 36px 100px rgba(0, 0, 0, 0.72)",
          textAlign: "center",
          transform: `translateY(${(1 - cardEnter) * 36}px) scale(${0.92 + 0.08 * cardEnter - stillnessDim * 0.04})`,
          opacity: clamp01(cardEnter * 2.2) * (1 - stillnessDim * 0.85),
        }}
      >
        <div
          style={{
            fontFamily: FONTS.appleSans,
            fontSize: 56,
            fontWeight: 700,
            letterSpacing: "-0.024em",
            lineHeight: 1.15,
            color: MOTION_2_PALETTE.pureWhite,
          }}
        >
          I never know what to
        </div>

        <div
          style={{
            marginTop: 8,
            fontFamily: FONTS.serifItalic,
            fontSize: 124,
            fontWeight: 400,
            lineHeight: 0.96,
            color: MOTION_2_PALETTE.silverHighlight,
          }}
        >
          think about
        </div>

        {/* Progressive Wavy Trim-Path Underline (`evalTrimPathProgress`) */}
        <svg
          width="480"
          height="30"
          viewBox="0 0 480 30"
          style={{ marginTop: 12, overflow: "visible" }}
        >
          <path
            d="M 10 16 Q 68 2, 126 16 T 242 16 T 358 16 T 470 16"
            fill="none"
            stroke={MOTION_2_PALETTE.silverHighlight}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={500}
            strokeDashoffset={500 * (1 - underlineProgress)}
          />
        </svg>
      </div>

      {/* Stillness-Before-Climax Dramatic Breath (0.55s quiet focal dot) */}
      <div
        style={{
          position: "absolute",
          zIndex: 12,
          opacity: silenceHoldOpacity,
          fontFamily: FONTS.serifItalic,
          fontSize: 44,
          letterSpacing: "0.08em",
          color: MOTION_2_PALETTE.mistyBlue,
          transform: `scale(${0.96 + 0.04 * expoOut((t - 2.9) / 0.4)})`,
        }}
      >
        ...
      </div>

      {/* Anamorphic Optical Flare Cut (`evalAnamorphicFlareCut`) */}
      <AbsoluteFill
        style={{
          zIndex: 30,
          justifyContent: "center",
          alignItems: "center",
          pointerEvents: "none",
          opacity: flare.opacity,
        }}
      >
        {/* Full-screen brief bloom wash */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 50%, rgba(226, 238, 255, 0.48), rgba(158, 176, 194, 0.1) 58%, transparent 80%)",
          }}
        />
        {/* Crisp Horizontal Anamorphic Streak */}
        <div
          style={{
            width: 1080,
            height: 22,
            borderRadius: 999,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(158, 176, 194, 0.8) 18%, #FFFFFF 50%, rgba(158, 176, 194, 0.8) 82%, transparent 100%)",
            boxShadow:
              "0 0 36px 14px rgba(203, 214, 226, 0.85), 0 0 90px 28px rgba(10, 132, 255, 0.35)",
            transform: `scaleX(${flare.scaleX}) scaleY(${flare.scaleY})`,
          }}
        />
        {/* Core Hot Point */}
        <div
          style={{
            position: "absolute",
            width: 140,
            height: 140,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, #FFFFFF 0%, rgba(203, 214, 226, 0.65) 42%, transparent 72%)",
            transform: `scale(${interpolate(flare.opacity, [0, 1], [0.4, 1.5])})`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
