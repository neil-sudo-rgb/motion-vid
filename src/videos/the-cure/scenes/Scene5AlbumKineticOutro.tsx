import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { OUTRO_CONTENT } from "../config/lyrics";
import { COLORS, FONTS } from "../../../config/theme";
import { clamp01, expoOut, power4Out, springStep } from "../../../utils/springs";

/**
 * Scene 5 (0:30.7 - 0:36.7): Olivia Rodrigo "the cure" Album-Palette Kinetic Outro.
 * - Arrives via Hyperframes Inverse Zoom-Through (payoff / arrival beat).
 * - Palette pulled directly from "the cure" album cover: Sky-Blue + Blush-Pink + Warm Cream.
 * - Kinetic Typography: Waterfall Entry for "It'll never be", per-character masked kinetic rise
 *   for "the cure", smooth Blush-Pink kinetic accent line, clean "Olivia Rodrigo" subtitle.
 * - Strictly NO watermark / NO credit.
 */
export const Scene5AlbumKineticOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const beat = useBeatPulse();

  // Gentle deliberate camera pull-back (arrival settle — zero idle wobble)
  const camScale = interpolate(t, [0, totalSec], [1.04, 0.97], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Main climax title ("the cure") bursts right on vocal belt at local 1.65s (audio 52.35s)
  const titleChars = OUTRO_CONTENT.climaxTitle.split("");
  const titleStartSec = 1.62;

  // Blush-Pink kinetic editorial underline sweeps left -> right right as "the cure" locks in
  const ruleProgress = expoOut(clamp01((t - (titleStartSec + 0.35)) / 0.55));

  // Artist subtitle rises cleanly via mask reveal at local 2.85s
  const subP = springStep(t - 2.85, { stiffness: 180, damping: 25, mass: 1 });

  // Clean fade-out at the final 1.05s
  const outroFade = interpolate(
    t,
    [totalSec - 1.05, totalSec],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(175deg, #A9CADC 0%, ${COLORS.skyLight} 46%, ${COLORS.lightCanvas} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Dreamy blush-pink & sky-blue cloud washes extracted from the album cover */}
      <div
        style={{
          position: "absolute",
          top: -140,
          right: -120,
          width: 780,
          height: 780,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(243, 169, 188, 0.56) 0%, rgba(243, 169, 188, 0.12) 55%, transparent 74%)",
          filter: "blur(52px)",
          transform: `scale(${(1 + beat * 0.08).toFixed(4)})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -160,
          left: -140,
          width: 820,
          height: 820,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(92, 145, 184, 0.42) 0%, transparent 70%)",
          filter: "blur(56px)",
        }}
      />

      {/* Subtle tactile cream veil */}
      <AbsoluteFill
        style={{
          opacity: outroFade,
          transform: `scale(${camScale.toFixed(4)})`,
          justifyContent: "center",
          alignItems: "center",
          padding: "0 72px 130px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
          }}
        >
          {/* 1. Waterfall Entry Lead Phrase: "IT'LL NEVER BE" (local 0.30s = audio 51.00s) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            {OUTRO_CONTENT.leadWords.map((word, idx) => {
              let delay = 0.28;
              let step = 0.16;
              for (let i = 0; i < idx; i++) {
                delay += step;
                step *= 0.84;
              }
              const dt = t - delay;
              const p = power4Out(clamp01(dt / 0.22));
              const visible = dt >= 0;

              return (
                <span
                  key={idx}
                  style={{
                    display: "inline-block",
                    overflow: "hidden",
                    paddingBottom: 4,
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      fontFamily: FONTS.geist,
                      fontSize: 40,
                      fontWeight: 600,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#2C516E",
                      opacity: visible ? 1 : 0,
                      transform: `translateY(${((1 - p) * 52).toFixed(1)}px)`,
                    }}
                  >
                    {word}
                  </span>
                </span>
              );
            })}
          </div>

          {/* 2. Per-Character Kinetic Masked Rise: "the cure" (Instrument Serif Italic) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              aria-label={OUTRO_CONTENT.climaxTitle}
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "center",
                overflow: "hidden",
                padding: "8px 24px 20px 24px",
              }}
            >
              {titleChars.map((ch, cIdx) => {
                const charDelay = titleStartSec + cIdx * 0.036;
                const dt = t - charDelay;
                const p = springStep(dt, {
                  stiffness: 210,
                  damping: 22,
                  mass: 0.9,
                });
                const visible = dt >= -0.01;

                return (
                  <span
                    key={cIdx}
                    aria-hidden="true"
                    style={{
                      display: "inline-block",
                      fontFamily: FONTS.serifItalic,
                      fontSize: 204,
                      fontWeight: 400,
                      letterSpacing: "-0.025em",
                      lineHeight: 0.95,
                      color: "#1B3A52",
                      minWidth: ch === " " ? 44 : undefined,
                      opacity: visible ? clamp01(p * 1.4) : 0,
                      transform: `translateY(${((1 - p) * 145).toFixed(1)}px) rotate(${((1 - p) * 5).toFixed(2)}deg)`,
                      textShadow:
                        "0 14px 36px rgba(27, 58, 82, 0.16)",
                    }}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                );
              })}
            </div>

            {/* Blush-Pink Kinetic Editorial Rule drawing smoothly left -> right */}
            <div
              style={{
                width: 340,
                height: 6,
                borderRadius: 999,
                backgroundColor: COLORS.blushDeep,
                transform: `scaleX(${ruleProgress.toFixed(4)})`,
                transformOrigin: "left center",
                opacity: ruleProgress > 0.02 ? 0.92 : 0,
              }}
            />
          </div>

          {/* 3. Clean Artist Subtitle (NO watermark / NO credit) */}
          <div style={{ overflow: "hidden", marginTop: 14 }}>
            <div
              style={{
                fontFamily: FONTS.geist,
                fontSize: 30,
                fontWeight: 500,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "rgba(27, 58, 82, 0.72)",
                opacity: clamp01(subP * 1.3),
                transform: `translateY(${((1 - subP) * 34).toFixed(1)}px)`,
              }}
            >
              {OUTRO_CONTENT.subtitle}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
