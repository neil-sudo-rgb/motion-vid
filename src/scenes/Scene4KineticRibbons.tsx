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
import {
  KINETIC_WAVE_1,
  KINETIC_WAVE_2,
  KineticWordHit,
  TILTED_RIBBONS,
} from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

const renderHighlightedText = (
  text: string,
  highlight: string,
  accentColor: string
) => {
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlight.length);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span
        style={{
          color: accentColor,
          fontStyle: "italic",
          paddingRight: 10,
          textShadow: `0 0 26px ${accentColor}88`,
        }}
      >
        {match}
      </span>
      {after}
    </>
  );
};

const KineticWaveLayer: React.FC<{
  readonly words: readonly KineticWordHit[];
  readonly opacity: number;
  readonly translateY: number;
  readonly scale: number;
}> = ({ words, opacity, translateY, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (opacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      {words.map((word, idx) => {
        const enterFrame = Math.round(word.startSec * fps);
        if (frame < enterFrame) return null;

        const pop = spring({
          frame: frame - enterFrame,
          fps,
          config: { damping: 13, stiffness: 260, mass: 0.65 },
        });

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              transform: `translate(${word.xOffset}px, ${word.yOffset}px) rotate(${word.rotateDeg}deg) scale(${interpolate(pop, [0, 1], [1.42, 1])})`,
              opacity: interpolate(pop, [0, 1], [0, 1]),
              overflow: "hidden",
              padding: "6px 14px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: FONTS.display,
                fontSize: word.size,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 0.94,
                color: word.color,
                whiteSpace: "nowrap",
                transform: `translateY(${interpolate(pop, [0, 1], [80, 0])}px)`,
              }}
            >
              {word.text}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Scene4KineticRibbons: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const beat = useBeatPulse();

  // Wave 1 ("AND IT FEELS LIKE MEDICATION") -> Wave 2 ("AND IT'S GOOD FOR ME I'M SURE") at 3.35s
  const wave2Progress = interpolate(t, [3.25, 3.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.76, 0, 0.24, 1),
  });

  // Wave 2 -> Act 4B Tilted Ribbons ("But it don't matter how your love feels anymore") at 6.55s
  const ribbonMode = interpolate(t, [6.4, 6.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.76, 0, 0.24, 1),
  });

  // Camera kick on every kinetic smash word
  let hitKick = 0;
  for (const w of [...KINETIC_WAVE_1, ...KINETIC_WAVE_2]) {
    const dt = t - w.startSec;
    if (dt >= 0 && dt < 0.25) {
      hitKick += Math.exp(-dt * 18) * 0.055;
    }
  }

  const camScale =
    1 +
    hitKick +
    beat * 0.018 +
    interpolate(ribbonMode, [0, 0.5, 1], [0, 0.14, 0.05]);
  const camRotateZ = interpolate(
    t,
    [0, 3.3, 6.4, 6.8, totalSec],
    [-1.5, 1.8, -1.2, -3.5, 2.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const camRotateY = interpolate(
    t,
    [0, 3.3, 6.6, 9.2, totalSec],
    [0, -4.5, 4.5, -5.5, 3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paperCream }}>
      {/* Tactile editorial paper dot texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(20, 21, 24, 0.065) 1.5px, transparent 1.5px)",
          backgroundSize: "34px 34px",
          opacity: 0.75,
        }}
      />

      {/* Soft blush & sky watercolor washes */}
      <div
        style={{
          position: "absolute",
          top: 160,
          right: -120,
          width: 640,
          height: 640,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(243,169,188,0.3) 0%, transparent 70%)",
          filter: "blur(36px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 240,
          left: -140,
          width: 680,
          height: 680,
          borderRadius: 999,
          background:
            "radial-gradient(circle, rgba(105,156,192,0.26) 0%, transparent 70%)",
          filter: "blur(36px)",
        }}
      />

      <Camera3D
        scale={camScale}
        rotateZ={camRotateZ}
        rotateY={camRotateY}
        rotateX={interpolate(ribbonMode, [0, 1], [0, 5])}
        drift={0.75}
      >
        {/* ACT 4A Wave 1: "AND IT FEELS LIKE MEDICATION" */}
        <KineticWaveLayer
          words={KINETIC_WAVE_1}
          opacity={interpolate(wave2Progress, [0, 0.75], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          translateY={interpolate(wave2Progress, [0, 1], [0, -220])}
          scale={interpolate(wave2Progress, [0, 1], [1, 0.88])}
        />

        {/* ACT 4A Wave 2: "AND IT'S GOOD FOR ME I'M SURE" */}
        <KineticWaveLayer
          words={KINETIC_WAVE_2}
          opacity={
            interpolate(wave2Progress, [0.25, 0.9], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }) *
            interpolate(ribbonMode, [0, 0.7], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
          translateY={
            interpolate(wave2Progress, [0, 1], [180, 0]) +
            interpolate(ribbonMode, [0, 1], [0, -240])
          }
          scale={interpolate(ribbonMode, [0, 1], [1, 0.88])}
        />

        {/* ACT 4B: Diagonal Tilted Editorial Lyric Ribbons */}
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            gap: 48,
            paddingBottom: 110,
            opacity: interpolate(ribbonMode, [0.2, 0.9], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {TILTED_RIBBONS.map((ribbon, idx) => {
            const enterFrame = Math.round(ribbon.enterSec * fps);
            const enter = spring({
              frame: frame - enterFrame,
              fps,
              config: SPRINGS.snappy,
            });

            const fromLeft = idx % 2 === 0;
            const slideX = interpolate(
              enter,
              [0, 1],
              [fromLeft ? -1150 : 1150, 0]
            );
            const driftX =
              frame > enterFrame
                ? ((frame - enterFrame) / fps) * (fromLeft ? 20 : -20)
                : 0;

            return (
              <div
                key={idx}
                style={{
                  width: 1380,
                  padding: "32px 64px",
                  backgroundColor: ribbon.bgColor,
                  boxShadow: "0 24px 56px rgba(18, 20, 26, 0.22)",
                  transform: `translateX(${slideX + driftX}px) rotate(${ribbon.angleDeg}deg)`,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.ui,
                    fontSize: 64,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    color: ribbon.textColor,
                    whiteSpace: "nowrap",
                  }}
                >
                  {renderHighlightedText(
                    ribbon.text,
                    ribbon.highlightWord,
                    ribbon.accentColor
                  )}
                </span>
              </div>
            );
          })}
        </AbsoluteFill>
      </Camera3D>
    </AbsoluteFill>
  );
};
