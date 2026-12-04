import {
  clamp01,
  expoOut,
  power3In,
  power4In,
  power4Out,
  springStep,
  type SpringParams,
} from "../utils/springs";

export type MovementCategory =
  | "camera"
  | "transition"
  | "ui"
  | "text"
  | "fx";

export type MovementId =
  // Camera
  | "cam-3d-follow-tilt"
  | "cam-180-roll-z"
  | "cam-25d-parallax-depth"
  | "cam-rack-focus-dolly"
  // Transitions
  | "trans-3d-card-flip-y"
  | "trans-whip-pan-zoom"
  | "trans-beat-smash-cut"
  | "trans-anamorphic-flare-cut"
  // UI & Layout
  | "ui-slanted-banner-slide"
  | "ui-bento-pill-micro"
  | "ui-ios-notif-spring"
  | "ui-stepper-timeline-track"
  | "ui-filmstrip-collage-pop"
  // Text & Typography
  | "text-typewriter-reveal"
  | "text-karaoke-opacity-focus"
  | "text-3d-flip-x"
  | "text-handwriting-trim-path"
  | "text-per-char-pop-bounce"
  | "text-marquee-wall"
  | "text-wavy-underline-sparkle"
  | "text-sticker-pop-cut"
  | "text-number-counter"
  // Tempo, Depth & Optical FX
  | "fx-posterize-low-fps"
  | "fx-deep-glow-rgb-split"
  | "fx-gobo-shadow-bokeh";

export type MovementSpec = {
  readonly id: MovementId;
  readonly name: string;
  readonly category: MovementCategory;
  readonly references: readonly string[];
  readonly summary: string;
  readonly defaultDurationFrames: number;
};

/**
 * Complete catalog of all 25 audited movements from ref 1, ref 2, and ref 4.
 */
export const MOVEMENT_LIBRARY: Readonly<Record<MovementId, MovementSpec>> = {
  "cam-3d-follow-tilt": {
    id: "cam-3d-follow-tilt",
    name: "3D Camera Follow + Dutch Tilt",
    category: "camera",
    references: ["ref 1 (00:00-00:15)", "ref 2 (00:00-00:10)"],
    summary: "Smooth 3D camera tracking active words/UI on a tilted plane with organic drift.",
    defaultDurationFrames: 24,
  },
  "cam-180-roll-z": {
    id: "cam-180-roll-z",
    name: "180° Camera Roll (Z-Rotation)",
    category: "camera",
    references: ["ref 1 (00:29-00:34)"],
    summary: "180-degree Z-axis camera rotation paired with horizontal tracking over bold typography.",
    defaultDurationFrames: 36,
  },
  "cam-25d-parallax-depth": {
    id: "cam-25d-parallax-depth",
    name: "2.5D Z-Depth Parallax",
    category: "camera",
    references: ["ref 4 (00:00-00:01, 00:24-00:26)"],
    summary: "Multi-plane parallax (foreground, midground, background) moving at different depth multipliers with DOF blur.",
    defaultDurationFrames: 45,
  },
  "cam-rack-focus-dolly": {
    id: "cam-rack-focus-dolly",
    name: "Slow Dolly-In + Rack Focus",
    category: "camera",
    references: ["ref 4 (00:11-00:12)"],
    summary: "Gradual camera push-in while shifting focus blur between foreground props and background text.",
    defaultDurationFrames: 48,
  },
  "trans-3d-card-flip-y": {
    id: "trans-3d-card-flip-y",
    name: "3D Card Flip (Y-Axis Rotation)",
    category: "transition",
    references: ["ref 1 (00:01-00:02)"],
    summary: "Full 180-360° Y-rotation of a UI window with mid-transition scale dip and motion blur.",
    defaultDurationFrames: 24,
  },
  "trans-whip-pan-zoom": {
    id: "trans-whip-pan-zoom",
    name: "Whip Pan & Snappy Zoom",
    category: "transition",
    references: ["ref 1 (00:04, 00:11, 00:20)", "ref 4 (00:02, 00:06)"],
    summary: "High-velocity directional slide/zoom transition using mirrored expo/power4 speed curves.",
    defaultDurationFrames: 16,
  },
  "trans-beat-smash-cut": {
    id: "trans-beat-smash-cut",
    name: "Beat-Synced Smash Cut",
    category: "transition",
    references: ["ref 2 (00:03-00:06)"],
    summary: "Instant beat-locked hard cut paired with a 4-6 frame micro scale punch settle.",
    defaultDurationFrames: 6,
  },
  "trans-anamorphic-flare-cut": {
    id: "trans-anamorphic-flare-cut",
    name: "Anamorphic Optical Flare Cut",
    category: "transition",
    references: ["ref 4 (00:30)"],
    summary: "Horizontal anamorphic light streak flashing across the cut point between scenes.",
    defaultDurationFrames: 14,
  },
  "ui-slanted-banner-slide": {
    id: "ui-slanted-banner-slide",
    name: "Slanted Banner Strip Slide-In",
    category: "ui",
    references: ["ref 2 (00:11-00:15)"],
    summary: "Alternating tilted black text strips sliding in rapidly with snappy spring overshoot.",
    defaultDurationFrames: 18,
  },
  "ui-bento-pill-micro": {
    id: "ui-bento-pill-micro",
    name: "Bento Pill & Circle Micro-Motion",
    category: "ui",
    references: ["ref 4 (00:03-00:05)"],
    summary: "Structured neon pill/circle grid elements shifting, scaling, and glowing in sync with voiceover.",
    defaultDurationFrames: 20,
  },
  "ui-ios-notif-spring": {
    id: "ui-ios-notif-spring",
    name: "iOS Notification & Bubble Spring Pop",
    category: "ui",
    references: ["ref 1 (00:04-00:05)", "ref 4 (00:07-00:10)"],
    summary: "iOS notification drop-in and chat bubble pop with bouncy scale overshoot.",
    defaultDurationFrames: 22,
  },
  "ui-stepper-timeline-track": {
    id: "ui-stepper-timeline-track",
    name: "Vertical Stepper Timeline + Pan",
    category: "ui",
    references: ["ref 4 (00:15-00:20)"],
    summary: "Progressive vertical connector line activating glowing icons while camera tracks horizontally.",
    defaultDurationFrames: 36,
  },
  "ui-filmstrip-collage-pop": {
    id: "ui-filmstrip-collage-pop",
    name: "35mm Film-Strip Collage Pop",
    category: "ui",
    references: ["ref 4 (00:31-00:35)"],
    summary: "Mixed-media 35mm film strips popping into frame with slight random rotation at low FPS.",
    defaultDurationFrames: 18,
  },
  "text-typewriter-reveal": {
    id: "text-typewriter-reveal",
    name: "Typewriter & Blinking Cursor",
    category: "text",
    references: ["ref 1 (00:00, 00:03, 00:22)", "ref 4 (00:13-00:14, 00:27)"],
    summary: "Character-by-character typing reveal with 2Hz blinking cursor.",
    defaultDurationFrames: 30,
  },
  "text-karaoke-opacity-focus": {
    id: "text-karaoke-opacity-focus",
    name: "Karaoke Active-Word Highlight",
    category: "text",
    references: ["ref 1 (00:12-00:15, 00:30-00:34)", "ref 2 (00:00-00:03)"],
    summary: "Smooth opacity, blur, and scale transition highlighting the active spoken word.",
    defaultDurationFrames: 10,
  },
  "text-3d-flip-x": {
    id: "text-3d-flip-x",
    name: "3D X-Axis Plane Flip",
    category: "text",
    references: ["ref 1 (00:16-00:20)"],
    summary: "Typography flipping up from -90° to 0° on the X-axis on a 3D surface.",
    defaultDurationFrames: 20,
  },
  "text-handwriting-trim-path": {
    id: "text-handwriting-trim-path",
    name: "Handwriting / Stroke Trim Paths",
    category: "text",
    references: ["ref 1 (00:26-00:28)", "ref 4 (00:08-00:09)"],
    summary: "Progressive SVG stroke reveal for handwritten scripts and callout arrows.",
    defaultDurationFrames: 30,
  },
  "text-per-char-pop-bounce": {
    id: "text-per-char-pop-bounce",
    name: "Per-Character 3D Pop & Scatter",
    category: "text",
    references: ["ref 2 (00:16-00:18)"],
    summary: "Staggered per-character vertical bounce, scale pop, and micro rotation.",
    defaultDurationFrames: 24,
  },
  "text-marquee-wall": {
    id: "text-marquee-wall",
    name: "Infinite Kinetic Text Wall",
    category: "text",
    references: ["ref 4 (00:21-00:23)"],
    summary: "Alternating horizontal marquee rows scrolling in opposite directions with highlighted keywords.",
    defaultDurationFrames: 60,
  },
  "text-wavy-underline-sparkle": {
    id: "text-wavy-underline-sparkle",
    name: "Wavy Underline + Sparkle Pop",
    category: "text",
    references: ["ref 4 (00:20-00:21)"],
    summary: "Trim-path wavy underline drawn beneath a punchline word followed by popping sparkles.",
    defaultDurationFrames: 22,
  },
  "text-sticker-pop-cut": {
    id: "text-sticker-pop-cut",
    name: "Hard-Cut Pop-Up Sticker Text",
    category: "text",
    references: ["ref 4 (00:25)"],
    summary: "Bold stroked sticker typography popping abruptly over a blurred background.",
    defaultDurationFrames: 10,
  },
  "text-number-counter": {
    id: "text-number-counter",
    name: "Digital Clock / Number Counter",
    category: "text",
    references: ["ref 4 (00:11-00:12)"],
    summary: "Eased numeric interpolation for digital clocks and metrics.",
    defaultDurationFrames: 40,
  },
  "fx-posterize-low-fps": {
    id: "fx-posterize-low-fps",
    name: "Posterize Time (Stop-Motion Jitter)",
    category: "fx",
    references: ["ref 2 (00:04-00:05)", "ref 4 (00:31-00:35)"],
    summary: "Quantizes frame evaluation to 8-12 fps for hand-crafted collage/doodle motion.",
    defaultDurationFrames: 60,
  },
  "fx-deep-glow-rgb-split": {
    id: "fx-deep-glow-rgb-split",
    name: "Deep Glow + Chromatic Aberration",
    category: "fx",
    references: ["ref 2 (00:16-00:19)", "ref 4 (00:03-00:05)"],
    summary: "Multi-layer neon text/box bloom paired with beat-reactive RGB channel offset.",
    defaultDurationFrames: 16,
  },
  "fx-gobo-shadow-bokeh": {
    id: "fx-gobo-shadow-bokeh",
    name: "Gobo Window Shadow & Bokeh Drift",
    category: "fx",
    references: ["ref 4 (00:07-00:12)"],
    summary: "Slow organic drift for sunlit window gobo shadows and warm bokeh overlays.",
    defaultDurationFrames: 90,
  },
} as const;

// ---------------------------------------------------------------------------
// Pure Deterministic Movement Evaluators (Zero state between frames)
// ---------------------------------------------------------------------------

/** `fx-posterize-low-fps`: Quantize a 60fps frame clock down to targetFps (e.g. 8-12 fps). */
export const evalPosterizeFrame = (
  frame: number,
  fps: number,
  targetFps = 10
): number => {
  const step = Math.max(1, Math.round(fps / Math.max(1, targetFps)));
  return Math.floor(frame / step) * step;
};

/** `trans-3d-card-flip-y`: 3D Y-axis card flip with mid-spin scale dip and blur. */
export const evalCardFlip3D = (
  frame: number,
  options: {
    readonly startFrame: number;
    readonly durationFrames?: number;
    readonly totalDeg?: number;
  }
): { readonly rotateY: number; readonly scale: number; readonly blurPx: number } => {
  const dur = options.durationFrames ?? 24;
  const totalDeg = options.totalDeg ?? 360;
  const p = clamp01((frame - options.startFrame) / dur);
  const eased = p < 0.5 ? 0.5 * power4In(p * 2) : 0.5 + 0.5 * power4Out((p - 0.5) * 2);
  const bell = Math.sin(p * Math.PI);
  return {
    rotateY: eased * totalDeg,
    scale: 1 - bell * 0.14,
    blurPx: bell * 10,
  };
};

/** `cam-180-roll-z`: 180° camera Z-axis roll + horizontal tracking. */
export const evalCameraRoll180 = (
  frame: number,
  options: {
    readonly startFrame: number;
    readonly durationFrames?: number;
    readonly fromDeg?: number;
    readonly toDeg?: number;
  }
): number => {
  const dur = options.durationFrames ?? 36;
  const fromDeg = options.fromDeg ?? 0;
  const toDeg = options.toDeg ?? 180;
  const p = expoOut((frame - options.startFrame) / dur);
  return fromDeg + (toDeg - fromDeg) * p;
};

/** `cam-25d-parallax-depth`: Depth-scaled XY offset + blur for 2.5D parallax layers. */
export const evalParallax25D = (
  cameraX: number,
  cameraY: number,
  plane: "foreground" | "midground" | "background"
): { readonly x: number; readonly y: number; readonly blurPx: number } => {
  if (plane === "foreground") {
    return { x: cameraX * 1.85, y: cameraY * 1.85, blurPx: 8 };
  }
  if (plane === "background") {
    return { x: cameraX * 0.45, y: cameraY * 0.45, blurPx: 4 };
  }
  return { x: cameraX, y: cameraY, blurPx: 0 };
};

/** `cam-rack-focus-dolly`: Slow dolly push-in + crossfade blur between foreground & subject. */
export const evalRackFocusDolly = (
  frame: number,
  options: {
    readonly startFrame: number;
    readonly durationFrames?: number;
    readonly maxBlurPx?: number;
  }
): {
  readonly scale: number;
  readonly foregroundBlurPx: number;
  readonly subjectBlurPx: number;
} => {
  const dur = options.durationFrames ?? 48;
  const maxBlur = options.maxBlurPx ?? 8;
  const p = clamp01((frame - options.startFrame) / dur);
  const focusShift = expoOut(p);
  return {
    scale: 1 + p * 0.12,
    foregroundBlurPx: focusShift * maxBlur,
    subjectBlurPx: (1 - focusShift) * maxBlur,
  };
};

/** `trans-beat-smash-cut`: Micro scale punch settle right after a beat-synced hard cut. */
export const evalBeatSmashPunch = (
  frame: number,
  cutFrame: number,
  punchScale = 1.09,
  settleFrames = 6
): number => {
  const local = frame - cutFrame;
  if (local < 0) return 1;
  const p = power4Out(local / settleFrames);
  return punchScale + (1 - punchScale) * p;
};

/** `trans-anamorphic-flare-cut`: Horizontal optical flare intensity and stretch. */
export const evalAnamorphicFlareCut = (
  frame: number,
  peakFrame: number,
  halfWidthFrames = 7
): { readonly opacity: number; readonly scaleX: number; readonly scaleY: number } => {
  const dist = Math.abs(frame - peakFrame);
  if (dist >= halfWidthFrames) {
    return { opacity: 0, scaleX: 0.2, scaleY: 0.5 };
  }
  const norm = 1 - dist / halfWidthFrames;
  const intensity = power3In(norm);
  return {
    opacity: intensity,
    scaleX: 0.35 + intensity * 1.45,
    scaleY: 0.6 + intensity * 0.8,
  };
};

/** `ui-slanted-banner-slide`: Tilted banner strip slide-in with overshoot. */
export const evalSlantedBannerSlide = (
  frame: number,
  fps: number,
  options: {
    readonly startFrame: number;
    readonly direction?: "left" | "right";
    readonly distancePx?: number;
    readonly tiltDeg?: number;
    readonly spring?: SpringParams;
  }
): { readonly translateX: number; readonly rotateZ: number; readonly opacity: number } => {
  const dt = (frame - options.startFrame) / fps;
  const spring = options.spring ?? { damping: 14, stiffness: 260, mass: 0.7 };
  const s = springStep(dt, spring);
  const dir = options.direction === "right" ? 1 : -1;
  const dist = options.distancePx ?? 420;
  return {
    translateX: dir * dist * (1 - s),
    rotateZ: options.tiltDeg ?? -4,
    opacity: clamp01(s * 2.5),
  };
};

/** `text-3d-flip-x`: 3D X-axis plane flip (-90° -> 0°). */
export const evalTextFlipX = (
  frame: number,
  fps: number,
  startFrame: number,
  spring: SpringParams = { damping: 20, stiffness: 170, mass: 0.9 }
): { readonly rotateX: number; readonly opacity: number } => {
  const s = springStep((frame - startFrame) / fps, spring);
  return {
    rotateX: -90 * (1 - s),
    opacity: clamp01(s * 2.2),
  };
};

/** `text-per-char-pop-bounce`: Per-character staggered pop/bounce transform. */
export const evalCharPopBounce = (
  frame: number,
  fps: number,
  charIndex: number,
  options: {
    readonly startFrame: number;
    readonly staggerFrames?: number;
    readonly bouncePx?: number;
  }
): {
  readonly translateY: number;
  readonly scale: number;
  readonly rotateZ: number;
  readonly opacity: number;
} => {
  const stagger = options.staggerFrames ?? 2;
  const dt = (frame - (options.startFrame + charIndex * stagger)) / fps;
  const s = springStep(dt, { damping: 11, stiffness: 260, mass: 0.65 });
  const bouncePx = options.bouncePx ?? 36;
  const jitterSign = charIndex % 2 === 0 ? 1 : -1;
  return {
    translateY: bouncePx * (1 - s),
    scale: 0.4 + 0.6 * s,
    rotateZ: jitterSign * 10 * (1 - s),
    opacity: clamp01(s * 3),
  };
};

/** `text-typewriter-reveal`: Returns visible substring and cursor blink state. */
export const evalTypewriter = (
  frame: number,
  fps: number,
  text: string,
  options: {
    readonly startFrame: number;
    readonly charsPerSecond?: number;
  }
): { readonly visibleText: string; readonly showCursor: boolean } => {
  const cps = options.charsPerSecond ?? 22;
  const elapsedSec = Math.max(0, (frame - options.startFrame) / fps);
  const count = Math.min(text.length, Math.floor(elapsedSec * cps));
  const blink = Math.floor(elapsedSec * 2.2) % 2 === 0;
  return {
    visibleText: text.slice(0, count),
    showCursor: blink,
  };
};

/** `text-karaoke-opacity-focus`: Active word opacity/scale/blur highlight. */
export const evalKaraokeFocus = (
  frame: number,
  activeStartFrame: number,
  transitionFrames = 8
): { readonly opacity: number; readonly scale: number; readonly blurPx: number } => {
  const p = expoOut((frame - activeStartFrame) / transitionFrames);
  return {
    opacity: 0.3 + 0.7 * p,
    scale: 0.98 + 0.04 * p,
    blurPx: (1 - p) * 1.5,
  };
};

/** `text-marquee-wall`: Continuous horizontal offset for alternating marquee rows. */
export const evalMarqueeOffset = (
  frame: number,
  fps: number,
  rowIndex: number,
  speedPxPerSec = 140,
  loopWidthPx = 1200
): number => {
  const dir = rowIndex % 2 === 0 ? -1 : 1;
  const raw = ((frame / fps) * speedPxPerSec) % loopWidthPx;
  return dir * raw;
};

/** `text-handwriting-trim-path` / `ui-stepper-timeline-track`: 0 -> 1 stroke reveal. */
export const evalTrimPathProgress = (
  frame: number,
  startFrame: number,
  durationFrames = 24
): number => {
  return expoOut((frame - startFrame) / durationFrames);
};

/** `text-number-counter`: Eased numeric counter (e.g., digital clock minutes). */
export const evalNumberCounter = (
  frame: number,
  options: {
    readonly startFrame: number;
    readonly durationFrames?: number;
    readonly from: number;
    readonly to: number;
  }
): number => {
  const dur = options.durationFrames ?? 40;
  const p = power4Out((frame - options.startFrame) / dur);
  return Math.round(options.from + (options.to - options.from) * p);
};

/** `fx-deep-glow-rgb-split`: CSS textShadow string for layered neon glow + RGB split. */
export const buildNeonRgbTextShadow = (
  glowColor: string,
  rgbSplitPx = 3
): string => {
  const layers = [
    `0 0 8px ${glowColor}`,
    `0 0 22px ${glowColor}`,
    `0 0 44px ${glowColor}`,
  ];
  if (rgbSplitPx > 0) {
    layers.push(`${rgbSplitPx}px 0 0 rgba(0, 229, 255, 0.75)`);
    layers.push(`${-rgbSplitPx}px 0 0 rgba(255, 59, 245, 0.75)`);
  }
  return layers.join(", ");
};
