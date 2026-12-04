import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS } from "../../../config/theme";
import {
  clamp01,
  critPressPulse,
  morphPolygonPoints,
  springChain,
  springStep,
} from "../../../utils/springs";

// Closed-form spring presets (zeta >= 0.86 — tiny overshoot at most, NEVER bouncy)
const MORPH_SPRING = { stiffness: 185, damping: 24.5, mass: 1 }; // zeta ~0.90
const CAM_SPRING = { stiffness: 140, damping: 22.5, mass: 1 };   // zeta ~0.95
const CURSOR_SPRING = { stiffness: 120, damping: 21.5, mass: 1 }; // zeta ~0.98
const PIECE_SPRING = { stiffness: 210, damping: 27, mass: 1 };   // zeta ~0.93
const ICON_SPRING = { stiffness: 320, damping: 32, mass: 1 };    // zeta ~0.89

// Play triangle split cleanly into TWO 4-vertex halves so it morphs continuously into TWO Pause bars
// ViewBox: 0 0 28 28
const PLAY_LEFT_HALF: readonly (readonly [number, number])[] = [
  [7.5, 4.5],
  [15.2, 9.25],
  [15.2, 18.75],
  [7.5, 23.5],
];
const PLAY_RIGHT_HALF: readonly (readonly [number, number])[] = [
  [15.0, 9.15],
  [23.0, 14.0],
  [23.0, 14.0],
  [15.0, 18.85],
];
const PAUSE_LEFT_BAR: readonly (readonly [number, number])[] = [
  [6.5, 5.0],
  [11.8, 5.0],
  [11.8, 23.0],
  [6.5, 23.0],
];
const PAUSE_RIGHT_BAR: readonly (readonly [number, number])[] = [
  [16.2, 5.0],
  [21.5, 5.0],
  [21.5, 23.0],
  [16.2, 23.0],
];

const formatElapsed = (totalSeconds: number): string => {
  const s = Math.floor(Math.max(0, totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const BlurPiece: React.FC<{
  readonly progress: number;
  readonly children: React.ReactNode;
}> = ({ progress, children }) => {
  const p = clamp01(progress);
  const visible = p > 0.015;
  const blurPx = (1 - p) * 7;
  const shiftY = (1 - p) * 10;

  return (
    <div
      style={{
        opacity: p,
        visibility: visible ? "visible" : "hidden",
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none",
        transform: `translateY(${shiftY.toFixed(1)}px)`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Scene 1 (0:00 - 0:05.1): Dribbble-level Dynamic Island UI Motion.
 * - Pure function of time `t` via closed-form spring step responses.
 * - One container morphs continuously (width, height, radius, shadow) with zero cuts.
 * - Oversized cursor glides physically from off-screen, clicks pill -> expands card -> clicks Play -> polygon morph to Pause.
 * - No gradients on UI chrome, no glows, no bounce, no will-change on camera-scaled DOM.
 */
export const Scene1DynamicIsland: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Timeline event timestamps (seconds)
  const T_CURSOR_IN = 0.35;
  const T_PILL_CLICK = 1.12;
  const T_EXPAND = 1.24;
  const T_CURSOR_TO_PLAY = 2.25;
  const T_PLAY_CLICK = 3.12;
  const T_PLAY_START = 3.20;
  const T_CURSOR_DRIFT = 3.55;

  // 1. Single-shape morph progress (0 = Dynamic Island Pill, 1 = Expanded Music Player Card)
  const expandP = springStep(t - T_EXPAND, MORPH_SPRING);

  // Critically damped press feedback on pill click
  const pillPress = critPressPulse(t, T_PILL_CLICK, 0.11);
  // Critically damped press feedback on Play button click
  const playPress = critPressPulse(t, T_PLAY_CLICK, 0.11);

  // Card dimensions & radius interpolated smoothly by closed-form spring
  const cardWidth = 316 + (790 - 316) * expandP;
  const cardHeight = 86 + (424 - 86) * expandP;
  const cardRadius = 43 + (48 - 43) * expandP;
  const shadowY = 14 + (38 - 14) * expandP;
  const shadowBlur = 32 + (78 - 32) * expandP;
  const shadowAlpha = 0.16 + (0.24 - 0.16) * expandP;

  // Container press scale (subtle physical depression on pill click)
  const containerScale = 1 - pillPress * 0.055;

  // 2. Camera starts close on the pill (1.28) and pulls back cleanly as card grows (1.00)
  const cameraScale = springChain(t, 1.28, [
    { at: T_EXPAND, to: 1.0, params: CAM_SPRING },
  ]);

  // 3. Pill content blur-out vs Card content staggered blur-in (strictly separated with visibility: hidden)
  const pillHideP = springStep(t - (T_EXPAND - 0.02), {
    stiffness: 380,
    damping: 39,
  });
  const pillOpacity = clamp01(1 - pillHideP * 1.18);
  const pillBlur = clamp01(pillHideP) * 8;

  const pCover = springStep(t - (T_EXPAND + 0.22), PIECE_SPRING);
  const pTitle = springStep(t - (T_EXPAND + 0.34), PIECE_SPRING);
  const pArtist = springStep(t - (T_EXPAND + 0.44), PIECE_SPRING);
  const pProgress = springStep(t - (T_EXPAND + 0.54), PIECE_SPRING);
  const pControls = springStep(t - (T_EXPAND + 0.64), PIECE_SPRING);

  // 4. Play -> Pause continuous polygon morph & real progress bar advance
  const playMorphP = springStep(t - T_PLAY_START, ICON_SPRING);
  const leftPoly = morphPolygonPoints(playMorphP, PLAY_LEFT_HALF, PAUSE_LEFT_BAR);
  const rightPoly = morphPolygonPoints(
    playMorphP,
    PLAY_RIGHT_HALF,
    PAUSE_RIGHT_BAR
  );

  // Progress bar starts filling right on Play click (0:20 -> 0:22 on a 3:12 track)
  const playElapsedDelta = Math.max(0, t - T_PLAY_START);
  const baseTrackSec = 20;
  const totalTrackSec = 192; // 3:12
  const currentTrackSec = baseTrackSec + playElapsedDelta;
  const progressRatio = clamp01(
    (baseTrackSec + playElapsedDelta * 14) / totalTrackSec
  );

  // 5. Oversized macOS cursor position (pure multi-target spring chain from off-screen bottom)
  // Coordinates relative to stage center (540, 960)
  const cursorX = springChain(t, 110, [
    { at: T_CURSOR_IN, to: 12, params: CURSOR_SPRING },
    { at: T_CURSOR_TO_PLAY, to: 0, params: CURSOR_SPRING },
    { at: T_CURSOR_DRIFT, to: 235, params: CURSOR_SPRING },
  ]);
  const cursorY = springChain(t, 1180, [
    { at: T_CURSOR_IN, to: 6, params: CURSOR_SPRING },
    { at: T_CURSOR_TO_PLAY, to: 136, params: CURSOR_SPRING },
    { at: T_CURSOR_DRIFT, to: 195, params: CURSOR_SPRING },
  ]);
  const cursorPress = Math.max(pillPress, playPress);
  const cursorScale = 1 - cursorPress * 0.16;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.warmGrayCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONTS.geist,
      }}
    >
      {/* Camera wrapper — intentionally NO will-change so scaled text stays razor sharp */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${cameraScale.toFixed(4)})`,
          transformOrigin: "50% 50%",
        }}
      >
        {/* ONE MORPHING SHAPE — Dynamic Island Pill -> Music Player Card */}
        <div
          style={{
            position: "relative",
            width: cardWidth,
            height: cardHeight,
            borderRadius: cardRadius,
            backgroundColor: "#111113",
            boxShadow: `0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(17, 17, 19, ${shadowAlpha.toFixed(3)})`,
            transform: `scale(${containerScale.toFixed(4)})`,
            overflow: "hidden",
          }}
        >
          {/* STATE A: PILL CONTENT (blurs out & hides with visibility: hidden) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              padding: "0 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: pillOpacity,
              visibility: pillOpacity > 0.015 ? "visible" : "hidden",
              filter: pillBlur > 0.2 ? `blur(${pillBlur.toFixed(1)}px)` : "none",
              pointerEvents: "none",
            }}
          >
            {/* Round mini cover art */}
            <Img
              src={staticFile(TRACK_CONFIG.coverArt)}
              style={{
                width: 52,
                height: 52,
                borderRadius: 999,
                objectFit: "cover",
              }}
            />

            {/* Minimal clean track pill label */}
            <span
              style={{
                fontSize: 22,
                fontWeight: 500,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
              }}
            >
              {TRACK_CONFIG.title}
            </span>

            {/* 3 crisp static bars (white, uniform width/radius) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                paddingRight: 6,
              }}
            >
              <div
                style={{
                  width: 4,
                  height: 16,
                  borderRadius: 2,
                  backgroundColor: "#FFFFFF",
                }}
              />
              <div
                style={{
                  width: 4,
                  height: 26,
                  borderRadius: 2,
                  backgroundColor: "#FFFFFF",
                }}
              />
              <div
                style={{
                  width: 4,
                  height: 12,
                  borderRadius: 2,
                  backgroundColor: "#FFFFFF",
                }}
              />
            </div>
          </div>

          {/* STATE B: EXPANDED MUSIC PLAYER CARD CONTENT (blurs in piece-by-piece) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              padding: "42px 46px 38px 46px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              visibility: pCover > 0.01 ? "visible" : "hidden",
            }}
          >
            {/* Top row: Cover Art + Title + Artist */}
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <BlurPiece progress={pCover}>
                <Img
                  src={staticFile(TRACK_CONFIG.coverArt)}
                  style={{
                    width: 128,
                    height: 128,
                    borderRadius: 22,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </BlurPiece>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  flex: 1,
                }}
              >
                <BlurPiece progress={pTitle}>
                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: 600,
                      color: "#FFFFFF",
                      letterSpacing: "-0.03em",
                      lineHeight: 1.08,
                    }}
                  >
                    {TRACK_CONFIG.title}
                  </div>
                </BlurPiece>

                <BlurPiece progress={pArtist}>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 400,
                      color: "rgba(255, 255, 255, 0.56)",
                      letterSpacing: "-0.015em",
                      lineHeight: 1.2,
                    }}
                  >
                    {TRACK_CONFIG.artist}
                  </div>
                </BlurPiece>
              </div>
            </div>

            {/* Middle row: Progress Bar (single Sky-Blue accent #5C91B8) + Elapsed/Total Times */}
            <BlurPiece progress={pProgress}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginTop: 8,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.16)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(progressRatio * 100).toFixed(2)}%`,
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: COLORS.skyCardTop,
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 20,
                    fontWeight: 500,
                    color: "rgba(255, 255, 255, 0.48)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <span>{formatElapsed(currentTrackSec)}</span>
                  <span>3:12</span>
                </div>
              </div>
            </BlurPiece>

            {/* Bottom row: Matched-stroke Previous / Play-Pause Morph / Next Controls */}
            <BlurPiece progress={pControls}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 64,
                }}
              >
                {/* Previous Icon */}
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="4"
                    y="5"
                    width="2.4"
                    height="14"
                    rx="1.2"
                    fill="rgba(255,255,255,0.72)"
                  />
                  <path
                    d="M19 6.2L9.4 12L19 17.8V6.2Z"
                    fill="rgba(255,255,255,0.72)"
                    stroke="rgba(255,255,255,0.72)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Play -> Pause Morph Button (critically damped press scale) */}
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${(1 - playPress * 0.12).toFixed(4)})`,
                  }}
                >
                  <svg width="34" height="34" viewBox="0 0 28 28" fill="none">
                    <polygon
                      points={leftPoly}
                      fill="#111113"
                      stroke="#111113"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={rightPoly}
                      fill="#111113"
                      stroke="#111113"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Next Icon */}
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="17.6"
                    y="5"
                    width="2.4"
                    height="14"
                    rx="1.2"
                    fill="rgba(255,255,255,0.72)"
                  />
                  <path
                    d="M5 6.2L14.6 12L5 17.8V6.2Z"
                    fill="rgba(255,255,255,0.72)"
                    stroke="rgba(255,255,255,0.72)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </BlurPiece>
          </div>
        </div>

        {/* Oversized macOS Pointer Cursor (enters physically from off-screen, tip-targeted at 21% 14%) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 76,
            height: 76,
            marginLeft: -16,
            marginTop: -11,
            transform: `translate3d(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px, 0px) scale(${cursorScale.toFixed(4)})`,
            transformOrigin: "21% 14%",
            filter: "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.28))",
            pointerEvents: "none",
            zIndex: 20,
          }}
        >
          <svg width="76" height="76" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 3.2L5 19.6L9.4 15.6L12.5 21.4L15.1 20.1L12.1 14.3L18.1 14.3L5 3.2Z"
              fill="#111113"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
