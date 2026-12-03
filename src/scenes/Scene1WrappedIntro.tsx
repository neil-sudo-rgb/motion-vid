import React from "react";
import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBeatPulse } from "../components/AudioPulse";
import { Camera3D } from "../components/Camera3D";
import { TRACK_CONFIG } from "../config/lyrics";
import { COLORS, FONTS, SPRINGS } from "../config/theme";

export const Scene1WrappedIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const beat = useBeatPulse();

  // Top Wrapped stat pill entrance (at 0.55s)
  const topPillProgress = spring({
    frame: frame - Math.round(0.55 * fps),
    fps,
    config: SPRINGS.snappy,
  });

  // Bottom #1 song stat badge entrance (at 2.2s, right when "the cure" lands in the Wrapped video)
  const bottomBadgeProgress = spring({
    frame: frame - Math.round(2.2 * fps),
    fps,
    config: SPRINGS.bouncy,
  });

  // Dramatic 3D whip-zoom out of Scene 1 into Scene 2 (last 0.9s)
  const exitStart = durationInFrames - Math.round(0.95 * fps);
  const exitProgress = interpolate(
    frame,
    [exitStart, durationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.7, 0, 0.2, 1),
    }
  );

  // Subtle camera build + whip zoom into cover art
  const baseScale = interpolate(frame, [0, exitStart], [1.02, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale = baseScale + exitProgress * 0.45 + beat * 0.012;
  const camRotateZ = interpolate(exitProgress, [0, 1], [0, -5]);
  const camRotateX = interpolate(exitProgress, [0, 1], [0, 6]);
  const camY = interpolate(exitProgress, [0, 1], [0, 95]);

  // White/cream flash bloom right at the seam into light Scene 2
  const lightFlash = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [0, 0.35],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.darkCanvas }}>
      <Camera3D
        scale={camScale}
        rotateZ={camRotateZ}
        rotateX={camRotateX}
        y={camY}
        drift={0.7}
      >
        {/* Real Spotify Wrapped 2026 mosaic-to-top-song clip, sped slightly to fit 5s punchily */}
        <AbsoluteFill>
          <Video
            src={staticFile(TRACK_CONFIG.wrappedVideo)}
            playbackRate={1.45}
            muted
            objectFit="cover"
            style={{
              width: "100%",
              height: "100%",
            }}
          />
        </AbsoluteFill>

        {/* Subtle dark vignette for legibility of overlaid kinetic chips */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 45%, transparent 45%, rgba(10,10,14,0.58) 100%)",
          }}
        />

        {/* Top Safe-Area Kinetic Pill: 2026 WRAPPED • 5.365 MENIT */}
        <div
          style={{
            position: "absolute",
            top: 155,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: interpolate(topPillProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(topPillProgress, [0, 1], [-32, 0])}px) scale(${interpolate(topPillProgress, [0, 1], [0.9, 1])})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "16px 32px",
              borderRadius: 999,
              background: "rgba(18, 18, 22, 0.72)",
              backdropFilter: "blur(20px)",
              border: `1.5px solid rgba(183, 166, 246, 0.45)`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
              fontFamily: FONTS.ui,
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: COLORS.auroraLime,
                boxShadow: `0 0 14px ${COLORS.auroraLime}`,
              }}
            />
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: "0.09em",
                color: COLORS.auroraLavender,
              }}
            >
              {TRACK_CONFIG.stats.yearLabel}
            </span>
            <span
              style={{
                width: 1,
                height: 22,
                background: "rgba(255,255,255,0.22)",
              }}
            />
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.01em",
              }}
            >
              {TRACK_CONFIG.stats.minutesListened} MENIT
            </span>
          </div>
        </div>

        {/* Bottom Safe-Area Stat Chip: #1 LAGU TERATAS • 14 PEMUTARAN */}
        <div
          style={{
            position: "absolute",
            bottom: 350,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: interpolate(bottomBadgeProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(bottomBadgeProgress, [0, 1], [44, 0])}px) scale(${interpolate(bottomBadgeProgress, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "18px 34px",
              borderRadius: 24,
              background: "rgba(20, 20, 24, 0.78)",
              backdropFilter: "blur(22px)",
              border: `1.5px solid rgba(243, 138, 120, 0.5)`,
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
              fontFamily: FONTS.ui,
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.06em",
                padding: "6px 14px",
                borderRadius: 10,
                background: COLORS.auroraCoral,
                color: "#141518",
              }}
            >
              {TRACK_CONFIG.stats.rankLabel}
            </span>
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
              }}
            >
              {TRACK_CONFIG.stats.playCount}× PEMUTARAN
            </span>
          </div>
        </div>
      </Camera3D>

      {/* Light lift bloom leading into Clean Pastel Scene 2 */}
      <AbsoluteFill
        style={{
          backgroundColor: COLORS.lightCanvas,
          opacity: lightFlash,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
