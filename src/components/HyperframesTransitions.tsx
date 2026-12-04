import React from "react";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import {
  clamp01,
  expoOut,
  power3In,
  power4In,
  power4Out,
} from "../utils/springs";

type ZoomThroughProps = {
  readonly direction: "push" | "pull";
  readonly peakBlur: number;
};

/**
 * Hyperframes `cut-the-curve` §1 (Zoom-Through) & §2 (Inverse Zoom-Through).
 * - Hard swap at peak blur (p = 0.5) so two scenes NEVER ghost-crossfade simultaneously.
 * - Preserves Z scale-velocity sign across the cut (push: 1->1.22 then 0.76->1; pull: 1->0.8 then 1.25->1).
 */
const ZoomThroughComponent: React.FC<
  TransitionPresentationComponentProps<ZoomThroughProps>
> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const { direction, peakBlur } = passedProps;
  const isExiting = presentationDirection === "exiting";
  const cut = 0.45; // 45% exit / 55% entry per Hyperframes arrival weighting

  if (isExiting) {
    if (presentationProgress >= cut) {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0,
            visibility: "hidden",
          }}
        >
          {children}
        </div>
      );
    }
    const u = clamp01(presentationProgress / cut);
    const eased = power3In(u);
    const scale =
      direction === "push" ? 1 + eased * 0.22 : 1 - eased * 0.2;
    const blur = eased * peakBlur;
    // Exit opacity is linear (separate from power3.in) per cut-the-curve §1
    const opacity = 1 - u * 0.85;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
          opacity,
        }}
      >
        {children}
      </div>
    );
  }

  // Entering side
  if (presentationProgress < cut) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          visibility: "hidden",
        }}
      >
        {children}
      </div>
    );
  }

  const v = clamp01((presentationProgress - cut) / (1 - cut));
  const eased = expoOut(v);
  const scale =
    direction === "push"
      ? 0.76 + eased * 0.24
      : 1.25 - eased * 0.25;
  const blur = (1 - eased) * peakBlur;
  const opacity = 0.15 + eased * 0.85;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
        opacity,
      }}
    >
      {children}
    </div>
  );
};

export const hyperZoomThrough = (
  props: ZoomThroughProps
): TransitionPresentation<ZoomThroughProps> => ({
  component: ZoomThroughComponent,
  props,
});

type CutTheCurveProps = {
  readonly direction: "left" | "up";
  readonly travelPx: number;
  readonly blurPx: number;
};

/**
 * Hyperframes `cut-the-curve` §3 (Default Velocity-Matched Scene Boundary).
 * - Partial travel (~12% frame = 230px) with mirrored power4.in / power4.out halves.
 * - Zero crossfade overlap: outgoing completes opacity right at cut; incoming ignites mid-flight at 0.35.
 */
const CutTheCurveComponent: React.FC<
  TransitionPresentationComponentProps<CutTheCurveProps>
> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const { direction, travelPx, blurPx } = passedProps;
  const isExiting = presentationDirection === "exiting";
  const cut = 0.44;

  if (isExiting) {
    if (presentationProgress >= cut) {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0,
            visibility: "hidden",
          }}
        >
          {children}
        </div>
      );
    }
    const u = clamp01(presentationProgress / cut);
    const eased = power4In(u);
    const dist = -eased * travelPx;
    const tx = direction === "left" ? dist : 0;
    const ty = direction === "up" ? dist : 0;
    const opacity = 1 - clamp01(u / 0.92);
    const blur = eased * blurPx;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${tx}px, ${ty}px, 0px)`,
          filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
          opacity,
        }}
      >
        {children}
      </div>
    );
  }

  // Entering side
  if (presentationProgress < cut) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          visibility: "hidden",
        }}
      >
        {children}
      </div>
    );
  }

  const v = clamp01((presentationProgress - cut) / (1 - cut));
  const eased = power4Out(v);
  const dist = (1 - eased) * travelPx;
  const tx = direction === "left" ? dist : 0;
  const ty = direction === "up" ? dist : 0;
  const opacity = 0.35 + clamp01(v / 0.55) * 0.65;
  const blur = (1 - eased) * blurPx;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${tx}px, ${ty}px, 0px)`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
        opacity,
      }}
    >
      {children}
    </div>
  );
};

export const hyperCutTheCurve = (
  props: CutTheCurveProps
): TransitionPresentation<CutTheCurveProps> => ({
  component: CutTheCurveComponent,
  props,
});
