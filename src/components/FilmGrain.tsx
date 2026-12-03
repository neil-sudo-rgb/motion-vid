import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

type FilmGrainProps = {
  readonly opacity?: number;
  readonly dark?: boolean;
};

// Lightweight pre-encoded 140x140 monochrome noise SVG tile — 5x faster than full-screen per-frame feTurbulence
const NOISE_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="140" height="140" filter="url(#n)"/></svg>`
);

/**
 * Deterministic animated analog film grain overlay (steps position every 2 frames at 60fps = 30fps grain cadence).
 */
export const FilmGrain: React.FC<FilmGrainProps> = ({
  opacity = 0.055,
  dark = true,
}) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const offsetX = (step * 53) % 140;
  const offsetY = (step * 89) % 140;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: dark ? "screen" : "multiply",
        backgroundImage: `url("data:image/svg+xml,${NOISE_SVG}")`,
        backgroundRepeat: "repeat",
        backgroundPosition: `${offsetX}px ${offsetY}px`,
      }}
    />
  );
};
