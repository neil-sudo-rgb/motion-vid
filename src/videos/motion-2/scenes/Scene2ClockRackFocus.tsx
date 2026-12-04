import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { FONTS } from "../../../config/theme";
import {
  evalKaraokeFocus,
  evalNumberCounter,
  evalRackFocusDolly,
} from "../../../library";
import { clamp01, expoOut, springStep } from "../../../utils/springs";
import { MOTION_2_PALETTE } from "../config";

// Global Scene 2 start = 5.55s. Local offsets synced to exact measured vocal:
// 5.90s -> 9.90s ("Do you think I have forgotten?"), 11.40s -> 14.50s ("About you?")
const WORDS_LINE_2 = [
  { text: "Do", startSec: 0.35, serif: false }, // 5.90s
  { text: "you", startSec: 0.75, serif: false }, // 6.30s
  { text: "think", startSec: 1.2, serif: false }, // 6.75s
  { text: "I", startSec: 1.95, serif: false }, // 7.50s
  { text: "have", startSec: 2.35, serif: false }, // 7.90s
  { text: "forgotten", startSec: 2.9, serif: true }, // 8.45s
] as const;

/**
 * Scene 2 (Global 5.55s - 17.25s, 702f) — 3D Nightstand Digital Clock + Train Window Gobo Shadow + Rack Focus Dolly.
 * Audio covered:
 *   - 5.90-9.90s (local 0.35-4.35s): "Do you think I have forgotten?" (2nd)
 *   - 11.40-14.50s (local 5.85-8.95s): "About you?"
 *   - 14.50-17.25s (local 8.95-11.70s): Instrumental bridge swell into Carly Holt's light-mode entry
 */
export const Scene2ClockRackFocus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = useBeatPulse();
  const t = frame / fps;

  // Digital clock ticks rapidly from 00:09 (9 mins) -> 02:47 (167 mins)
  const totalMins = evalNumberCounter(frame, {
    startFrame: 6,
    durationFrames: 120,
    from: 9,
    to: 167,
  });
  const hh = String(Math.floor(totalMins / 60)).padStart(2, "0");
  const mm = String(totalMins % 60).padStart(2, "0");

  // Rack Focus + Slow Dolly-In (`evalRackFocusDolly`) shifts focus from nightstand clock to background lyrics
  const rack = evalRackFocusDolly(frame, {
    startFrame: Math.round(0.35 * fps),
    durationFrames: Math.round(1.6 * fps),
    maxBlurPx: 9,
  });

  // Secondary phase at local 5.80s (global 11.35s): "About you?" lands DEAD-ON vocal 11.40s
  const aboutYouStart = Math.round(5.8 * fps);
  const aboutYouSpring = springStep((frame - aboutYouStart) / fps, {
    damping: 22,
    stiffness: 120,
    mass: 1.0,
  });
  const line2FadeOut = clamp01(1 - (frame - (aboutYouStart - 22)) / 20);

  // Moving train window gobo shadow (`fx-gobo-shadow-bokeh`) sweeping steadily left across the 11.7s room
  const goboX = interpolate(frame, [0, 702], [280, -420]);
  const bokehDriftY = interpolate(frame, [0, 702], [36, -64]);

  // Steady dolly push + subtle swell boost during 14.5s-17.25s instrumental bridge lift
  const extraDolly = interpolate(frame, [0, 540, 702], [0, 0.06, 0.12]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #0D1017 0%, #151822 52%, #1C191A 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Dolly Stage */}
      <AbsoluteFill
        style={{
          transform: `scale(${rack.scale + extraDolly + beat * 0.008})`,
          transformOrigin: "50% 48%",
        }}
      >
        {/* Warm Ambient Bokeh Particles (`fx-gobo-shadow-bokeh`) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateY(${bokehDriftY}px)`,
            pointerEvents: "none",
          }}
        >
          {[
            { left: 160, top: 320, size: 170, op: 0.14 },
            { left: 760, top: 440, size: 220, op: 0.11 },
            { left: 260, top: 880, size: 140, op: 0.09 },
            { left: 680, top: 1080, size: 190, op: 0.12 },
          ].map((b, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${MOTION_2_PALETTE.warmBokeh} 0%, transparent 70%)`,
                opacity: b.op,
                filter: "blur(18px)",
              }}
            />
          ))}
        </div>

        {/* MIDGROUND SUBJECT (Behind Nightstand): Editorial Lyrics Revealed by Rack Focus */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "180px 96px 560px 96px",
            filter:
              rack.subjectBlurPx > 0.2
                ? `blur(${rack.subjectBlurPx.toFixed(1)}px)`
                : undefined,
          }}
        >
          {/* Phase 1: "Do you think I have forgotten" with Karaoke Word Focus */}
          <div
            style={{
              position: "absolute",
              width: 880,
              textAlign: "center",
              opacity: line2FadeOut,
              transform: `translateY(${(1 - line2FadeOut) * -28}px)`,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              gap: "12px 20px",
            }}
          >
            {WORDS_LINE_2.map((w) => {
              const focus = evalKaraokeFocus(frame, Math.round(w.startSec * fps), 12);
              return (
                <span
                  key={w.text}
                  style={{
                    fontFamily: w.serif ? FONTS.serifItalic : FONTS.appleSans,
                    fontSize: w.serif ? 114 : 78,
                    fontWeight: w.serif ? 400 : 700,
                    letterSpacing: w.serif ? "-0.01em" : "-0.024em",
                    lineHeight: 1.08,
                    color: w.serif
                      ? MOTION_2_PALETTE.silverHighlight
                      : MOTION_2_PALETTE.pureWhite,
                    opacity: focus.opacity,
                    transform: `scale(${focus.scale})`,
                    filter:
                      focus.blurPx > 0.1
                        ? `blur(${focus.blurPx.toFixed(1)}px)`
                        : undefined,
                    display: "inline-block",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>

          {/* Phase 2: "About you?" Hero Reveal */}
          <div
            style={{
              position: "absolute",
              textAlign: "center",
              opacity: clamp01(aboutYouSpring * 1.8),
              transform: `translateY(${(1 - aboutYouSpring) * 44}px) scale(${0.92 + 0.08 * aboutYouSpring})`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.appleSans,
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: MOTION_2_PALETTE.mistyBlue,
                marginBottom: 18,
                opacity: 0.78,
              }}
            >
              02:47 AM — STILL ON MY MIND
            </div>
            <div
              style={{
                fontFamily: FONTS.serifItalic,
                fontSize: 162,
                fontWeight: 400,
                lineHeight: 0.96,
                color: MOTION_2_PALETTE.pureWhite,
                textShadow:
                  "0 0 36px rgba(203, 214, 226, 0.35), 0 12px 48px rgba(0, 0, 0, 0.65)",
              }}
            >
              About you?
            </div>
          </div>
        </AbsoluteFill>

        {/* FOREGROUND DEPTH PLANE: Nightstand Desk + Stacked Books + Digital Clock (Blurs out as Rack Focus shifts) */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 610,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            filter:
              rack.foregroundBlurPx > 0.2
                ? `blur(${rack.foregroundBlurPx.toFixed(1)}px)`
                : undefined,
          }}
        >
          {/* Books + Digital Clock Assembly */}
          <div
            style={{
              position: "relative",
              width: 720,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: -4,
            }}
          >
            {/* Digital Nightstand Clock */}
            <div
              style={{
                position: "relative",
                zIndex: 4,
                width: 340,
                height: 132,
                borderRadius: 28,
                background: "linear-gradient(180deg, #1B1C22 0%, #0D0E12 100%)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "0 24px 50px rgba(0,0,0,0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateX(-95px) translateY(22px)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.appleSans,
                  fontSize: 64,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#FF7B4A",
                  textShadow:
                    "0 0 18px rgba(255, 123, 74, 0.8), 0 0 42px rgba(255, 123, 74, 0.35)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {hh}:{mm}
              </span>
            </div>

            {/* Book 1 (Top) */}
            <div
              style={{
                width: 540,
                height: 64,
                borderRadius: 10,
                background: "linear-gradient(90deg, #272E3D 0%, #1C212C 100%)",
                borderTop: "2px solid rgba(203,214,226,0.16)",
                boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.serifRegular,
                fontSize: 24,
                letterSpacing: "0.14em",
                color: "rgba(203,214,226,0.5)",
              }}
            >
              BEING FUNNY IN A FOREIGN LANGUAGE
            </div>

            {/* Book 2 (Bottom) */}
            <div
              style={{
                width: 600,
                height: 76,
                borderRadius: 10,
                background: "linear-gradient(90deg, #1B1D24 0%, #111318 100%)",
                borderTop: "2px solid rgba(233,199,158,0.16)",
                boxShadow: "0 16px 38px rgba(0,0,0,0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.appleSans,
                fontSize: 20,
                letterSpacing: "0.24em",
                color: "rgba(255,255,255,0.28)",
              }}
            >
              THE 1975 — TRACK IX
            </div>
          </div>

          {/* Warm Nightstand Table Surface */}
          <div
            style={{
              width: "100%",
              height: 330,
              background:
                "linear-gradient(180deg, #2E251F 0%, #171312 40%, #0B0A0C 100%)",
              borderTop: "2px solid rgba(233, 199, 158, 0.28)",
            }}
          />
        </div>

        {/* Gobo Train Window Shadow Overlay (`fx-gobo-shadow-bokeh`) */}
        <div
          style={{
            position: "absolute",
            inset: -200,
            pointerEvents: "none",
            transform: `translateX(${goboX}px) rotate(-14deg)`,
            opacity: 0.32 * expoOut(t / 1.2),
            background:
              "repeating-linear-gradient(90deg, rgba(233,199,158,0.14) 0px, rgba(233,199,158,0.14) 170px, rgba(6,7,10,0.82) 170px, rgba(6,7,10,0.82) 340px)",
            filter: "blur(26px)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
