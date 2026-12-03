import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

type Camera3DProps = {
  readonly children: React.ReactNode;
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly rotateX?: number;
  readonly rotateY?: number;
  readonly rotateZ?: number;
  readonly perspective?: number;
  /** Subtle organic camera breathe / drift amplitude (0 disables) */
  readonly drift?: number;
};

/**
 * 3D Perspective Camera Rig driven deterministically by Remotion's frame clock.
 * Emulates After Effects 3D camera pan/tilt/dolly + subtle organic wiggle.
 */
export const Camera3D: React.FC<Camera3DProps> = ({
  children,
  x = 0,
  y = 0,
  scale = 1,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  perspective = 1400,
  drift = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const driftX = drift * Math.sin(t * 1.15) * 6;
  const driftY = drift * Math.cos(t * 0.9) * 5;
  const driftRotZ = drift * Math.sin(t * 0.7) * 0.45;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `translate3d(${x + driftX}px, ${y + driftY}px, 0px) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ + driftRotZ}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </div>
    </div>
  );
};
