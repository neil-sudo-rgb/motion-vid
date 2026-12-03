import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../components/AudioPulse";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

type TrackingCardStop = {
  readonly id: string;
  readonly image: string;
  readonly tag: string;
  /** World 3D position of the Spotify Wrapped card */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY: number;
  readonly rotZ: number;
  /** Scene-local time (sec) when the 3D camera locks focus on this card */
  readonly focusSec: number;
  readonly accent: string;
};

type TrackingLyricCue = {
  readonly lead: string;
  readonly highlight: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly accent: string;
};

const WRAPPED_3D_CARDS: readonly TrackingCardStop[] = [
  {
    id: "01",
    image: "wrapped-minutes.jpg",
    tag: "5.365 MENIT",
    x: -115,
    y: -50,
    z: 0,
    rotY: 11,
    rotZ: -3,
    focusSec: 0.9,
    accent: COLORS.auroraLavender,
  },
  {
    id: "02",
    image: "wrapped-genres.jpg",
    tag: "BEDROOM POP",
    x: 185,
    y: 75,
    z: -1150,
    rotY: -12,
    rotZ: 3.2,
    focusSec: 3.1,
    accent: COLORS.auroraLime,
  },
  {
    id: "03",
    image: "wrapped-top-artists.jpg",
    tag: "TOP 5 ARTIS",
    x: -175,
    y: 95,
    z: -2300,
    rotY: 10,
    rotZ: -2.8,
    focusSec: 5.1,
    accent: COLORS.blushPink,
  },
  {
    id: "04",
    image: "wrapped-top-songs.jpg",
    tag: "#1 THE CURE",
    x: 175,
    y: -85,
    z: -3450,
    rotY: -11,
    rotZ: 2.6,
    focusSec: 7.1,
    accent: COLORS.auroraCoral,
  },
  {
    id: "05",
    image: "wrapped-recap.jpg",
    tag: "2026 RECAP",
    x: -135,
    y: -45,
    z: -4600,
    rotY: 9,
    rotZ: -2.2,
    focusSec: 9.0,
    accent: COLORS.skySoft,
  },
  {
    id: "06",
    image: "wrapped-summary.jpg",
    tag: "14× PEMUTARAN",
    x: 0,
    y: 0,
    z: -5750,
    rotY: 0,
    rotZ: 0,
    focusSec: 10.75,
    accent: COLORS.auroraLavender,
  },
];

/**
 * Real chorus lyrics locked to audio 39.00s -> 51.00s (Scene 4 local 0.00s -> 12.00s)
 */
const TRACKING_LYRICS: readonly TrackingLyricCue[] = [
  {
    lead: "And it feels like",
    highlight: "medication",
    startSec: 0.25,
    endSec: 3.35,
    accent: COLORS.auroraLime,
  },
  {
    lead: "And it's good for me",
    highlight: "I'm sure",
    startSec: 3.4,
    endSec: 6.55,
    accent: COLORS.blushPink,
  },
  {
    lead: "But it don't",
    highlight: "matter",
    startSec: 6.6,
    endSec: 8.15,
    accent: COLORS.auroraLime,
  },
  {
    lead: "how your",
    highlight: "love feels",
    startSec: 8.18,
    endSec: 9.8,
    accent: COLORS.blushPink,
  },
  {
    lead: "",
    highlight: "anymore",
    startSec: 9.82,
    endSec: 11.95,
    accent: COLORS.auroraLavender,
  },
];

const TrackingReticleCorners: React.FC<{
  readonly accent: string;
  readonly pulse: number;
}> = ({ accent, pulse }) => {
  const size = 34;
  const stroke = 3.5;
  const inset = 22 - pulse * 5;
  const cornerStyle: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    borderColor: accent,
    borderStyle: "solid",
    borderWidth: 0,
    opacity: 0.9,
    filter: `drop-shadow(0 0 10px ${accent})`,
  };
  return (
    <>
      <div
        style={{
          ...cornerStyle,
          top: inset,
          left: inset,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderTopLeftRadius: 10,
        }}
      />
      <div
        style={{
          ...cornerStyle,
          top: inset,
          right: inset,
          borderTopWidth: stroke,
          borderRightWidth: stroke,
          borderTopRightRadius: 10,
        }}
      />
      <div
        style={{
          ...cornerStyle,
          bottom: inset,
          left: inset,
          borderBottomWidth: stroke,
          borderLeftWidth: stroke,
          borderBottomLeftRadius: 10,
        }}
      />
      <div
        style={{
          ...cornerStyle,
          bottom: inset,
          right: inset,
          borderBottomWidth: stroke,
          borderRightWidth: stroke,
          borderBottomRightRadius: 10,
        }}
      />
    </>
  );
};

export const Scene4WrappedTracking3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const beat = useBeatPulse();

  // Build smooth 3D camera path keyframes that track each Wrapped card then push deeper into Z-space
  const timeKeys = [
    0,
    ...WRAPPED_3D_CARDS.map((c) => c.focusSec),
    totalSec,
  ];

  // Camera Z pushes forward continuously from -340 -> 0 -> 1150 -> ... -> 5750 -> 6380 (final dive into card 06)
  const camZ = interpolate(
    t,
    timeKeys,
    [-340, ...WRAPPED_3D_CARDS.map((c) => -c.z), 6420],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Camera X & Y actively track each card's 3D coordinates
  const camX = interpolate(
    t,
    timeKeys,
    [0, ...WRAPPED_3D_CARDS.map((c) => c.x), 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const camY = interpolate(
    t,
    timeKeys,
    [40, ...WRAPPED_3D_CARDS.map((c) => c.y), 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Subtle counter-rotation so each tracked card feels physically framed by a 3D gimbal camera
  const camRotY = interpolate(
    t,
    timeKeys,
    [0, ...WRAPPED_3D_CARDS.map((c) => -c.rotY * 0.45), 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const camRotZ = interpolate(
    t,
    timeKeys,
    [0, ...WRAPPED_3D_CARDS.map((c) => -c.rotZ * 0.5), 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Organic handheld gimbal micro-drift
  const driftX = Math.sin(t * 1.4) * 10;
  const driftY = Math.cos(t * 1.1) * 8;
  const driftRotX = Math.sin(t * 0.9) * 1.8;

  // Determine active card closest to focal plane for HUD tracker readout
  let activeCard = WRAPPED_3D_CARDS[0];
  let bestDist = Infinity;
  for (const card of WRAPPED_3D_CARDS) {
    const d = Math.abs(card.z + camZ);
    if (d < bestDist) {
      bestDist = d;
      activeCard = card;
    }
  }

  // Final fade-into-dark-void at the last 0.45s so Scene 5 Dark Chromatic Outro lands seamlessly
  const exitDarken = interpolate(t, [totalSec - 0.45, totalSec], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Active lyric cue
  const activeLyric = TRACKING_LYRICS.find(
    (l) => t >= l.startSec && t <= l.endSec
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0F", overflow: "hidden" }}>
      {/* Ambient Deep-Space Iridescent Aurora Orbs shifting smoothly with camera tracking */}
      <div
        style={{
          position: "absolute",
          top: -160,
          left: -140,
          width: 820,
          height: 820,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(183,166,246,0.28) 0%, rgba(105,156,192,0.14) 45%, transparent 72%)",
          filter: "blur(48px)",
          transform: `translate(${-camX * 0.18}px, ${-camY * 0.18}px) scale(${1 + beat * 0.12})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -180,
          right: -140,
          width: 820,
          height: 820,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(243,169,188,0.26) 0%, rgba(198,238,116,0.12) 45%, transparent 72%)",
          filter: "blur(48px)",
          transform: `translate(${camX * 0.14}px, ${camY * 0.14}px) scale(${1 + beat * 0.1})`,
        }}
      />

      {/* Subtle 3D Spatial Depth Perspective Grid (moves with Z speed) */}
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          backgroundPosition: `${-camX * 0.35}px ${(camZ * 0.25) % 90}px`,
          maskImage:
            "radial-gradient(circle at 50% 50%, black 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 50%, black 20%, transparent 78%)",
        }}
      />

      {/* TRUE 3D Z-SPACE STAGE */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1100,
          perspectiveOrigin: "50% 48%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${driftRotX}deg) rotateY(${camRotY}deg) rotateZ(${camRotZ}deg) translate3d(${-camX + driftX}px, ${-camY + driftY}px, ${camZ + beat * 38}px)`,
          }}
        >
          {WRAPPED_3D_CARDS.map((card) => {
            // Distance from camera focal plane (0 = locked dead-center in focus, >0 = approaching camera lens, <0 = deep ahead)
            const relZ = card.z + camZ;

            // Cull cards far behind camera or very deep ahead
            if (relZ > 760 || relZ < -3200) return null;

            // Smooth optical fade-in from distance and whoosh-out past lens
            const opacity =
              relZ > 0
                ? interpolate(relZ, [120, 680], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : interpolate(relZ, [-2900, -1350, -300], [0, 0.55, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });

            const isFocused = Math.abs(relZ) < 340;
            const focusStrength = interpolate(
              Math.abs(relZ),
              [0, 380],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            return (
              <div
                key={card.id}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "47%",
                  width: 640,
                  height: 1138,
                  marginLeft: -320,
                  marginTop: -569,
                  transformStyle: "preserve-3d",
                  transform: `translate3d(${card.x}px, ${card.y}px, ${card.z}px) rotateY(${card.rotY}deg) rotateZ(${card.rotZ}deg) scale(${1 + focusStrength * beat * 0.025})`,
                  opacity,
                }}
              >
                {/* 3D Card Frame with Aurora Rim Glow */}
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    borderRadius: 44,
                    overflow: "hidden",
                    border: `2.5px solid ${isFocused ? card.accent : "rgba(255,255,255,0.22)"}`,
                    boxShadow: isFocused
                      ? `0 40px 100px rgba(0,0,0,0.75), 0 0 48px ${card.accent}55`
                      : "0 30px 80px rgba(0,0,0,0.65)",
                    backgroundColor: "#141418",
                  }}
                >
                  <Img
                    src={staticFile(card.image)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />

                  {/* Subtle specular glass reflection sweep across card */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, transparent 40%, rgba(0,0,0,0.22) 100%)",
                      pointerEvents: "none",
                    }}
                  />

                  {/* 3D Camera Tracking Corner Reticles when locked in focus */}
                  {focusStrength > 0.15 && (
                    <div style={{ opacity: focusStrength }}>
                      <TrackingReticleCorners
                        accent={card.accent}
                        pulse={beat}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal Top 3D Camera Tracking HUD Pill (inside 9:16 safe area) */}
      <div
        style={{
          position: "absolute",
          top: 145,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 26px",
            borderRadius: 999,
            background: "rgba(14, 14, 18, 0.72)",
            backdropFilter: "blur(16px)",
            border: `1.5px solid ${activeCard.accent}77`,
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            fontFamily: FONTS.ui,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              background: activeCard.accent,
              boxShadow: `0 0 12px ${activeCard.accent}`,
            }}
          />
          <span
            style={{
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: activeCard.accent,
            }}
          >
            {activeCard.id} / 06
          </span>
          <span
            style={{
              width: 1,
              height: 18,
              background: "rgba(255,255,255,0.22)",
            }}
          />
          <span
            style={{
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: "#FFFFFF",
            }}
          >
            {activeCard.tag}
          </span>
        </div>
      </div>

      {/* Foreground Synchronized Kinetic Lyric Overlay (inside 9:16 safe box, above bottom 320px rail) */}
      {activeLyric && (() => {
        const enterFrame = Math.round(activeLyric.startSec * fps);
        const pop = spring({
          frame: frame - enterFrame,
          fps,
          config: SPRINGS.snappy,
        });
        const fadeOut = interpolate(
          t,
          [activeLyric.endSec - 0.16, activeLyric.endSec],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.4, 0, 1, 1),
          }
        );

        return (
          <div
            style={{
              position: "absolute",
              bottom: 335,
              left: 64,
              right: 64,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: interpolate(pop, [0, 1], [0, 1]) * fadeOut,
              transform: `translateY(${interpolate(pop, [0, 1], [36, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1]) + beat * 0.02})`,
            }}
          >
            <div
              style={{
                padding: "24px 40px",
                borderRadius: 30,
                background: "rgba(12, 12, 16, 0.78)",
                backdropFilter: "blur(20px)",
                border: `1.5px solid ${activeLyric.accent}66`,
                boxShadow: `0 24px 60px rgba(0,0,0,0.65), 0 0 36px ${activeLyric.accent}28`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                maxWidth: 920,
              }}
            >
              {activeLyric.lead && (
                <span
                  style={{
                    fontFamily: FONTS.ui,
                    fontSize: 40,
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    color: "rgba(255,255,255,0.88)",
                    textAlign: "center",
                    lineHeight: 1.15,
                  }}
                >
                  {activeLyric.lead}
                </span>
              )}
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: activeLyric.lead ? 64 : 84,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  color: activeLyric.accent,
                  textTransform: "uppercase",
                  textAlign: "center",
                  lineHeight: 1.05,
                  textShadow: `0 0 28px ${activeLyric.accent}88`,
                }}
              >
                {activeLyric.highlight}
              </span>
            </div>
          </div>
        );
      })()}

      {/* Smooth dive-to-dark veil bridging into Scene 5 Dark Chromatic Outro */}
      <AbsoluteFill
        style={{
          backgroundColor: "#0C0C0F",
          opacity: exitDarken,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
