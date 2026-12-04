import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera3D } from "../../../components/Camera3D";
import { FONTS } from "../../../config/theme";
import {
  evalSlantedBannerSlide,
  evalTextFlipX,
} from "../../../library";
import { clamp01, expoOut } from "../../../utils/springs";
import { MOTION_2_PALETTE } from "../config";

// Global Scene 3 start = 16.95s. Synced to Carly Holt's exact vocal onset at 17.40s!
const FLIP_LINES = [
  { text: "And there was", serif: false, startSec: 0.45 }, // Global 17.40s
  { text: "something about you", serif: true, startSec: 1.25 }, // Global 18.20s
  { text: "that now", serif: false, startSec: 2.55 }, // Global 19.50s
  { text: "I can't remember", serif: true, startSec: 3.15 }, // Global 20.10s
] as const;

const SLANTED_STRIPS = [
  {
    prefix: "It's the",
    highlight: "same damn thing",
    startSec: 4.95, // Global 21.90s
    direction: "left" as const,
    tiltDeg: -4.2,
  },
  {
    prefix: "that made my",
    highlight: "heart",
    startSec: 7.35, // Global 24.30s
    direction: "right" as const,
    tiltDeg: 3.2,
  },
  {
    prefix: "",
    highlight: "surrender",
    startSec: 8.35, // Global 25.30s
    direction: "left" as const,
    tiltDeg: -2.4,
  },
] as const;

/**
 * Scene 3 (Global 16.95s - 26.80s, 591f) — Light Pattern Interrupt: Warm Lined Notebook Paper
 *   Part A (local 0.45-4.7s / global 17.4-21.7s): 3D X-Axis Plane Flip (`evalTextFlipX`)
 *   Part B (local 4.95-9.85s / global 21.9-26.8s): Stacked Slanted Black Banner Strips (`evalSlantedBannerSlide`)
 */
export const Scene3PaperSlantedBanners: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Smooth handoff between Part A (3D Flip) and Part B (Slanted Black Strips) at local 4.65s (global 21.60s)
  const partSwitch = expoOut((t - 4.65) / 0.45);
  const partAExitY = -partSwitch * 210;
  const partAOpacity = clamp01(1 - partSwitch * 1.45);

  // Subtle camera pan & angle evolution across the notebook surface (`drift={0}`)
  const camRotZ = interpolate(frame, [0, 290, 591], [-4.5, -1.5, 2.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale = interpolate(frame, [0, 300, 591], [1.0, 1.05, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: MOTION_2_PALETTE.warmPaper,
        overflow: "hidden",
      }}
    >
      {/* Lined Notebook Paper Surface */}
      <Camera3D
        perspective={1300}
        scale={camScale}
        rotateX={5}
        rotateZ={camRotZ}
        drift={0}
      >
        {/* Horizontal Ruled Notebook Lines */}
        <div
          style={{
            position: "absolute",
            inset: -240,
            backgroundImage: `repeating-linear-gradient(
              180deg,
              transparent 0px,
              transparent 74px,
              ${MOTION_2_PALETTE.paperLine} 74px,
              ${MOTION_2_PALETTE.paperLine} 76px
            )`,
          }}
        />

        {/* Classic Vertical Notebook Margin Line */}
        <div
          style={{
            position: "absolute",
            top: -240,
            bottom: -240,
            left: 146,
            width: 2,
            backgroundColor: MOTION_2_PALETTE.paperMargin,
          }}
        />

        {/* Subtle Sunlight Paper Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 42%, transparent 45%, rgba(20, 21, 24, 0.14) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* PART A: 3D X-Axis Plane Flip (`evalTextFlipX`) */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "160px 100px 340px 100px",
            opacity: partAOpacity,
            transform: `translateY(${partAExitY}px)`,
            perspective: 1100,
          }}
        >
          <div
            style={{
              width: 860,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 18,
              transformStyle: "preserve-3d",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.appleSans,
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: MOTION_2_PALETTE.mutedInk,
                marginBottom: 8,
              }}
            >
              MEMORY LOG — BRIDGE
            </div>

            {FLIP_LINES.map((line) => {
              const flip = evalTextFlipX(
                frame,
                fps,
                Math.round(line.startSec * fps),
                { damping: 18, stiffness: 165, mass: 0.9 }
              );
              return (
                <div
                  key={line.text}
                  style={{
                    transformOrigin: "50% 100%",
                    transform: `rotateX(${flip.rotateX}deg)`,
                    opacity: flip.opacity,
                    fontFamily: line.serif ? FONTS.serifItalic : FONTS.appleSans,
                    fontSize: line.serif ? 106 : 72,
                    fontWeight: line.serif ? 400 : 700,
                    letterSpacing: line.serif ? "-0.01em" : "-0.024em",
                    lineHeight: 1.04,
                    color: line.serif
                      ? "#1F2A3A"
                      : MOTION_2_PALETTE.charcoalInk,
                  }}
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>

        {/* PART B: Stacked Slanted Black Banner Strips (`evalSlantedBannerSlide`) */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "160px 90px 340px 90px",
            opacity: clamp01(partSwitch * 1.4),
          }}
        >
          <div
            style={{
              width: 890,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 28,
            }}
          >
            {SLANTED_STRIPS.map((strip) => {
              const slide = evalSlantedBannerSlide(frame, fps, {
                startFrame: Math.round(strip.startSec * fps),
                direction: strip.direction,
                distancePx: 520,
                tiltDeg: strip.tiltDeg,
                spring: { damping: 15, stiffness: 240, mass: 0.72 },
              });
              return (
                <div
                  key={strip.highlight}
                  style={{
                    backgroundColor: MOTION_2_PALETTE.charcoalInk,
                    padding: "24px 44px",
                    borderRadius: 10,
                    boxShadow: "0 22px 54px rgba(20, 21, 24, 0.28)",
                    transform: `translateX(${slide.translateX}px) rotate(${slide.rotateZ}deg)`,
                    opacity: slide.opacity,
                    display: "flex",
                    alignItems: "baseline",
                    gap: 18,
                    maxWidth: 880,
                  }}
                >
                  {strip.prefix ? (
                    <span
                      style={{
                        fontFamily: FONTS.appleSans,
                        fontSize: 52,
                        fontWeight: 600,
                        letterSpacing: "-0.02em",
                        color: MOTION_2_PALETTE.pureWhite,
                      }}
                    >
                      {strip.prefix}
                    </span>
                  ) : null}
                  <span
                    style={{
                      fontFamily: FONTS.serifItalic,
                      fontSize: strip.prefix ? 74 : 112,
                      fontWeight: 400,
                      lineHeight: 0.98,
                      color: MOTION_2_PALETTE.warmPaper,
                    }}
                  >
                    {strip.highlight}
                  </span>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
