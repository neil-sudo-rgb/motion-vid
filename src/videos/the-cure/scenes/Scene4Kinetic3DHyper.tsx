import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useBeatPulse } from "../../../components/AudioPulse";
import { COLORS, FONTS } from "../../../config/theme";
import {
  clamp01,
  expoOut,
  power3In,
  power4In,
  power4Out,
  springChain,
} from "../../../utils/springs";

type BeatMode = "waterfall-entry" | "waterfall-cut" | "zoom-push";

type Kinetic3DBeat = {
  readonly id: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly entryMode: BeatMode;
  readonly exitMode: "waterfall-cut" | "zoom-push" | "hold";
  readonly topWords: readonly string[];
  readonly heroText: string;
  readonly heroSize: number;
  readonly heroFont: "display" | "serif";
  readonly accentColor: string;
  readonly depthColor: string;
  readonly camRotY: number;
  readonly camRotX: number;
  readonly camRotZ: number;
  readonly camScale: number;
};

/**
 * 5 tightly synced beats across Scene 4 (local 0.00s - 12.06s = audio 39.00s - 51.06s).
 * ZERO photo assets — pure 3D Perspective Kinetic Typography + Hyperframes transitions:
 * - Beat 1 -> Beat 2: Hyperframes Waterfall Cut (leftward, mirrored power4.in/out, decaying gaps x0.84)
 * - Beat 2 -> Beat 3 -> Beat 4 -> Beat 5: Hyperframes Z-Forward Zoom-Through (1->1.22 hard swap 0.75->1, 10px blur)
 */
const BEATS: readonly Kinetic3DBeat[] = [
  {
    id: "medication",
    startSec: 0.0,
    endSec: 3.15,
    entryMode: "waterfall-entry",
    exitMode: "waterfall-cut",
    topWords: ["AND", "IT", "FEELS", "LIKE"],
    heroText: "MEDICATION",
    heroSize: 100,
    heroFont: "display",
    accentColor: COLORS.skySoft,
    depthColor: "rgba(92, 145, 184, 0.34)",
    camRotY: -9,
    camRotX: 5,
    camRotZ: -1.8,
    camScale: 1.05,
  },
  {
    id: "imsure",
    startSec: 3.15,
    endSec: 6.18,
    entryMode: "waterfall-cut",
    exitMode: "zoom-push",
    topWords: ["AND", "IT'S", "GOOD", "FOR", "ME"],
    heroText: "I'M SURE",
    heroSize: 132,
    heroFont: "display",
    accentColor: COLORS.blushPink,
    depthColor: "rgba(216, 106, 137, 0.34)",
    camRotY: 9,
    camRotX: -4,
    camRotZ: 1.6,
    camScale: 1.08,
  },
  {
    id: "matter",
    startSec: 6.18,
    endSec: 8.05,
    entryMode: "zoom-push",
    exitMode: "zoom-push",
    topWords: ["BUT", "IT", "DON'T"],
    heroText: "MATTER",
    heroSize: 138,
    heroFont: "display",
    accentColor: "#FFFFFF",
    depthColor: "rgba(169, 202, 220, 0.32)",
    camRotY: -7.5,
    camRotX: 4,
    camRotZ: -1.4,
    camScale: 1.11,
  },
  {
    id: "lovefeels",
    startSec: 8.05,
    endSec: 9.75,
    entryMode: "zoom-push",
    exitMode: "zoom-push",
    topWords: ["HOW", "YOUR"],
    heroText: "love feels",
    heroSize: 184,
    heroFont: "serif",
    accentColor: COLORS.blushPink,
    depthColor: "rgba(169, 202, 220, 0.28)",
    camRotY: 7.5,
    camRotX: -3.5,
    camRotZ: 1.4,
    camScale: 1.13,
  },
  {
    id: "anymore",
    startSec: 9.75,
    endSec: 12.2,
    entryMode: "zoom-push",
    exitMode: "hold",
    topWords: [],
    heroText: "ANYMORE",
    heroSize: 126,
    heroFont: "display",
    accentColor: COLORS.skyHighlight,
    depthColor: "rgba(243, 169, 188, 0.35)",
    camRotY: 0,
    camRotX: 0,
    camRotZ: 0,
    camScale: 1.04,
  },
];

const CAM_SPRING = { stiffness: 120, damping: 22, mass: 1 };

export const Scene4Kinetic3DHyper: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beatPulse = useBeatPulse();

  // Intentional 3D camera rig moving across beats (zero idle wobble per motion-doctrine)
  const camRotY = springChain(
    t,
    BEATS[0].camRotY,
    BEATS.slice(1).map((b) => ({
      at: b.startSec,
      to: b.camRotY,
      params: CAM_SPRING,
    }))
  );
  const camRotX = springChain(
    t,
    BEATS[0].camRotX,
    BEATS.slice(1).map((b) => ({
      at: b.startSec,
      to: b.camRotX,
      params: CAM_SPRING,
    }))
  );
  const camRotZ = springChain(
    t,
    BEATS[0].camRotZ,
    BEATS.slice(1).map((b) => ({
      at: b.startSec,
      to: b.camRotZ,
      params: CAM_SPRING,
    }))
  );
  const camScale =
    springChain(
      t,
      BEATS[0].camScale,
      BEATS.slice(1).map((b) => ({
        at: b.startSec,
        to: b.camScale,
        params: CAM_SPRING,
      }))
    ) +
    beatPulse * 0.018;

  // Determine the single active beat (strict zero-overlap cut per motion-doctrine & cut-the-curve)
  const activeBeat =
    BEATS.find((b) => t >= b.startSec && t < b.endSec) ??
    BEATS[BEATS.length - 1];

  const localT = t - activeBeat.startSec;
  const beatDur = activeBeat.endSec - activeBeat.startSec;
  const timeLeft = activeBeat.endSec - t;

  // --- WRAPPER-LEVEL HYPERFRAMES Z-AXIS ZOOM-THROUGH ---
  // Entry Zoom-Through (0.75 -> 1, blur 10px -> 0, opacity 0.15 -> 1, expo.out over 0.45s)
  let wrapperScale = 1;
  let wrapperBlur = 0;
  let wrapperOpacity = 1;

  if (activeBeat.entryMode === "zoom-push") {
    const u = clamp01(localT / 0.46);
    const e = expoOut(u);
    wrapperScale = 0.75 + e * 0.25;
    wrapperBlur = (1 - e) * 10; // text-scale peak blur = 10px per cut-the-curve
    wrapperOpacity = 0.15 + e * 0.85;
  }

  // Exit Zoom-Through (1 -> 1.22, blur 0 -> 10px, linear opacity 1 -> 0.15 over last 0.22s)
  const exitZoomDur = 0.22;
  if (activeBeat.exitMode === "zoom-push" && timeLeft < exitZoomDur) {
    const u = clamp01(1 - timeLeft / exitZoomDur);
    const e = power3In(u);
    wrapperScale = 1 + e * 0.22;
    wrapperBlur = Math.max(wrapperBlur, e * 10);
    wrapperOpacity = Math.min(wrapperOpacity, 1 - u * 0.85);
  }

  // Hero word timing (enters after top words cascade so each beat keeps performing)
  const heroEnterAt =
    activeBeat.topWords.length > 0
      ? Math.min(0.65, activeBeat.topWords.length * 0.13 + 0.06)
      : 0.0;

  // Waterfall Cut exit calculation (last 0.34s, leftward -230px, power4.in, stagger +0.022s)
  const wfExitDur = 0.34;
  const wfExitStart = beatDur - wfExitDur;

  const getWordTransform = (
    wordIndex: number,
    isHero: boolean
  ): { x: number; y: number; opacity: number } => {
    let x = 0;
    let y = 0;
    let opacity = 1;

    // 1. Entry
    if (activeBeat.entryMode === "waterfall-entry") {
      // §6 Waterfall Entry: upward from below, shrinking gaps (x0.84), binary opacity snap
      let delay = 0;
      let step = 0.095;
      for (let i = 0; i < wordIndex; i++) {
        delay += step;
        step *= 0.84;
      }
      if (isHero) delay = heroEnterAt;
      const dur = isHero ? 0.22 : 0.16;
      const offset = isHero ? 84 : 48;
      const dt = localT - delay;
      if (dt < 0) {
        return { x: 0, y: offset, opacity: 0 };
      }
      const e = power4Out(clamp01(dt / dur));
      y = (1 - e) * offset;
      opacity = 1; // binary 0 -> 1 snap per cut-the-curve §6
    } else if (activeBeat.entryMode === "waterfall-cut") {
      // §4 Waterfall Cut Entry: leftward (+230 -> 0), power4.out 0.30s, gaps 0.05s * 0.84^i, ignite opacity 0.35
      let delay = 0;
      let step = 0.055;
      for (let i = 0; i < wordIndex; i++) {
        delay += step;
        step *= 0.84;
      }
      if (isHero) delay = Math.max(delay, 0.24);
      const dt = localT - delay;
      if (dt < 0) {
        return { x: 230, y: 0, opacity: 0 };
      }
      const p = clamp01(dt / 0.32);
      const e = power4Out(p);
      x = (1 - e) * 230;
      opacity = 0.35 + clamp01(p / 0.5) * 0.65;
    } else if (activeBeat.entryMode === "zoom-push") {
      // Under a Z-seam handoff, hold the opening frame composed — subtle hero lock settle
      if (isHero && activeBeat.topWords.length > 0) {
        const dt = localT - 0.14;
        const e = expoOut(clamp01(dt / 0.32));
        y = (1 - e) * 34;
        opacity = clamp01(0.25 + e * 0.75);
      }
    }

    // 2. Exit (Waterfall Cut leftward — §4)
    if (activeBeat.exitMode === "waterfall-cut") {
      const stagger = wordIndex * 0.022;
      const exitDt = localT - (wfExitStart + stagger);
      if (exitDt > 0) {
        const p = clamp01(exitDt / wfExitDur);
        x -= power4In(p) * 230;
        // Fade finishes in 0.18s (~25-30% of travel) per cut-the-curve §4
        opacity *= 1 - clamp01(exitDt / 0.18);
      }
    }

    return { x, y, opacity };
  };

  const heroTr = getWordTransform(activeBeat.topWords.length, true);

  // Subtle architectural Z-space parallax depth lines (zero photo assets!)
  const depthGridShiftX = -camRotY * 14;
  const depthGridShiftY = camRotX * 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.darkCanvas,
        overflow: "hidden",
      }}
    >
      {/* Subtle dark atmospheric radial depth glow (non-distracting, shifts with beat color) */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 980,
          height: 980,
          borderRadius: 999,
          transform: `translate(-50%, -50%) scale(${(0.95 + beatPulse * 0.1).toFixed(4)})`,
          background: `radial-gradient(circle, ${activeBeat.depthColor} 0%, transparent 66%)`,
          filter: "blur(64px)",
        }}
      />

      {/* 3D Perspective Stage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1200,
          perspectiveOrigin: "50% 48%",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `scale(${camScale.toFixed(4)}) rotateX(${camRotX.toFixed(2)}deg) rotateY(${camRotY.toFixed(2)}deg) rotateZ(${camRotZ.toFixed(2)}deg)`,
          }}
        >
          {/* Background 3D Architectural Plane (Z = -180px) for genuine 3D parallax depth */}
          <div
            style={{
              position: "absolute",
              inset: 80,
              transform: `translate3d(${depthGridShiftX.toFixed(1)}px, ${depthGridShiftY.toFixed(1)}px, -180px)`,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: 48,
              pointerEvents: "none",
            }}
          >
            {/* Thin architectural horizontal crosshairs */}
            <div
              style={{
                position: "absolute",
                top: "24%",
                left: 40,
                right: 40,
                height: 1,
                backgroundColor: "rgba(255, 255, 255, 0.07)",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: "24%",
                left: 40,
                right: 40,
                height: 1,
                backgroundColor: "rgba(255, 255, 255, 0.07)",
              }}
            />
          </div>

          {/* Foreground Kinetic Typography Plane with Wrapper-Level Zoom-Through */}
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              padding: "0 76px 120px 76px",
              transformStyle: "preserve-3d",
              transform: `scale(${wrapperScale.toFixed(4)})`,
              filter:
                wrapperBlur > 0.2
                  ? `blur(${wrapperBlur.toFixed(1)}px)`
                  : "none",
              opacity: wrapperOpacity,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 28,
                transformStyle: "preserve-3d",
              }}
            >
              {/* Top Staggered Kinetic Phrase */}
              {activeBeat.topWords.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    columnGap: 20,
                    rowGap: 10,
                    maxWidth: 900,
                    transform: "translateZ(20px)",
                  }}
                >
                  {activeBeat.topWords.map((word, wIdx) => {
                    const tr = getWordTransform(wIdx, false);
                    return (
                      <span
                        key={`${activeBeat.id}-top-${wIdx}`}
                        style={{
                          display: "inline-block",
                          overflow:
                            activeBeat.entryMode === "waterfall-entry"
                              ? "hidden"
                              : "visible",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            fontFamily: FONTS.ui,
                            fontSize: 52,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            color: "rgba(255, 255, 255, 0.78)",
                            opacity: tr.opacity,
                            transform: `translate3d(${tr.x.toFixed(1)}px, ${tr.y.toFixed(1)}px, 0px)`,
                          }}
                        >
                          {word}
                        </span>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* 3D Layered Hero Word (back Z-extrusion plane + crisp front plane) */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  transformStyle: "preserve-3d",
                  opacity: heroTr.opacity,
                  transform: `translate3d(${heroTr.x.toFixed(1)}px, ${heroTr.y.toFixed(1)}px, 48px)`,
                }}
              >
                {/* 3D Depth Echo Layer behind hero word (Z = -44px) */}
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    fontFamily:
                      activeBeat.heroFont === "serif"
                        ? FONTS.serifItalic
                        : FONTS.display,
                    fontSize: activeBeat.heroSize,
                    fontWeight: activeBeat.heroFont === "serif" ? 400 : 800,
                    letterSpacing:
                      activeBeat.heroFont === "serif" ? "-0.02em" : "-0.04em",
                    lineHeight: 0.96,
                    color: "transparent",
                    WebkitTextStroke: `2px ${activeBeat.depthColor}`,
                    transform: "translate3d(0px, 12px, -44px)",
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                  }}
                >
                  {activeBeat.heroText}
                </span>

                {/* Main Razor-Sharp Front Hero Word */}
                <span
                  style={{
                    position: "relative",
                    fontFamily:
                      activeBeat.heroFont === "serif"
                        ? FONTS.serifItalic
                        : FONTS.display,
                    fontSize: activeBeat.heroSize,
                    fontWeight: activeBeat.heroFont === "serif" ? 400 : 800,
                    letterSpacing:
                      activeBeat.heroFont === "serif" ? "-0.02em" : "-0.04em",
                    lineHeight: 0.96,
                    color: activeBeat.accentColor,
                    whiteSpace: "nowrap",
                  }}
                >
                  {activeBeat.heroText}
                </span>
              </div>
            </div>
          </AbsoluteFill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
