import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../components/AudioPulse";
import { Camera3D } from "../components/Camera3D";
import { OUTRO_CONTENT } from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

/**
 * Scene 5 — Dark Chromatic Glow Outro (CLEAN, NO WATERMARK/CREDIT).
 * Closes the Hybrid Contrast Arc (Dark -> Light -> Dark).
 */
export const Scene5ChromaticOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const beat = useBeatPulse();

  // Lead line ("It'll never be") soft focus-pull entrance at 0.35s (audio 51.05s)
  const leadProgress = interpolate(t, [0.3, 1.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Main climax title ("the cure") bursts right on vocal hit at 1.75s (audio 52.45s)
  const titleSpring = spring({
    frame: frame - Math.round(1.7 * fps),
    fps,
    config: SPRINGS.cinematic,
  });

  // Chromatic aberration RGB split starts wide on impact, settles to subtle iridescent shimmer
  const chromaSplit =
    interpolate(t, [1.7, 2.55], [18, 3.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }) +
    beat * 3.8;

  // Subtitle fade-in cleanly after title lands
  const subProgress = interpolate(t, [3.0, 3.85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Clean fade-out at the very end (last 1.0s)
  const outroFade = interpolate(
    frame,
    [durationInFrames - Math.round(1.0 * fps), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const slowZoom = interpolate(frame, [0, durationInFrames], [0.96, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C0C0F" }}>
      {/* Soft breathing iridescent aurora halo behind center climax text */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 920,
          height: 920,
          borderRadius: 999,
          transform: `translate(-50%, -54%) scale(${0.92 + beat * 0.14})`,
          background:
            "radial-gradient(circle, rgba(169,202,220,0.26) 0%, rgba(243,169,188,0.18) 38%, rgba(183,166,246,0.12) 62%, transparent 78%)",
          filter: "blur(56px)",
          opacity: outroFade,
        }}
      />

      <Camera3D scale={slowZoom} drift={0.55}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 120,
            opacity: outroFade,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            {/* Lead lyric line */}
            <div
              style={{
                fontFamily: FONTS.ui,
                fontSize: 40,
                fontWeight: 500,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(255, 255, 255, 0.72)",
                opacity: leadProgress,
                transform: `translateY(${interpolate(leadProgress, [0, 1], [24, 0])}px)`,
                filter: `blur(${interpolate(leadProgress, [0, 1], [8, 0])}px)`,
              }}
            >
              {OUTRO_CONTENT.leadLine}
            </div>

            {/* 3-Layer RGB Chromatic Aberration + Neon Bloom Climax Title */}
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                transform: `scale(${interpolate(titleSpring, [0, 1], [0.84, 1])}) translateY(${interpolate(titleSpring, [0, 1], [28, 0])}px)`,
                opacity: interpolate(titleSpring, [0, 1], [0, 1]),
              }}
            >
              {/* Cyan left channel */}
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  fontFamily: FONTS.serifItalic,
                  fontSize: 188,
                  fontWeight: 400,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                  color: "#6EE7F9",
                  opacity: 0.62,
                  transform: `translateX(${-chromaSplit}px)`,
                  filter: "blur(2.5px)",
                  mixBlendMode: "screen",
                  whiteSpace: "nowrap",
                }}
              >
                {OUTRO_CONTENT.climaxTitle}
              </span>

              {/* Blush / Magenta right channel */}
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  fontFamily: FONTS.serifItalic,
                  fontSize: 188,
                  fontWeight: 400,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                  color: COLORS.blushPink,
                  opacity: 0.68,
                  transform: `translateX(${chromaSplit}px)`,
                  filter: "blur(2.5px)",
                  mixBlendMode: "screen",
                  whiteSpace: "nowrap",
                }}
              >
                {OUTRO_CONTENT.climaxTitle}
              </span>

              {/* Pure Luminous White Core */}
              <span
                style={{
                  position: "relative",
                  fontFamily: FONTS.serifItalic,
                  fontSize: 188,
                  fontWeight: 400,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                  color: "#FFFFFF",
                  textShadow: `0 0 ${28 + beat * 24}px rgba(169,202,220,0.85), 0 0 ${64 + beat * 30}px rgba(243,169,188,0.55)`,
                  whiteSpace: "nowrap",
                }}
              >
                {OUTRO_CONTENT.climaxTitle}
              </span>
            </div>

            {/* Clean artist subtitle — NO watermark / NO credit */}
            <div
              style={{
                marginTop: 18,
                fontFamily: FONTS.ui,
                fontSize: 30,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "rgba(255,255,255,0.56)",
                opacity: subProgress,
                transform: `translateY(${interpolate(subProgress, [0, 1], [16, 0])}px)`,
              }}
            >
              {OUTRO_CONTENT.subtitle}
            </div>
          </div>
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
