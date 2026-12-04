import type { SpringParams } from "../utils/springs";
import type { MovementId } from "./movementLibrary";

export type StyleId =
  | "apple-ui-kinetic-3d"
  | "trap-grunge-neon-kinetic"
  | "commercial-saas-mixed-media-25d";

export type MotionStylePreset = {
  readonly id: StyleId;
  readonly name: string;
  readonly referenceFile: string;
  readonly genre: string;
  readonly mood: string;
  readonly palette: Readonly<Record<string, string>>;
  readonly typography: {
    readonly primary: string;
    readonly display: string;
    readonly accent: string;
    readonly notes: string;
  };
  readonly camera: {
    readonly perspective: number;
    readonly defaultTiltDeg: number;
    readonly drift: number;
    readonly shallowDofBlurPx: number;
  };
  readonly motion: {
    readonly defaultSpring: SpringParams;
    readonly snappySpring: SpringParams;
    readonly posterizeFps?: number;
    readonly patternInterruptSec?: number;
  };
  readonly postFx: {
    readonly filmGrainOpacity: number;
    readonly vignetteOpacity: number;
    readonly deepGlow: boolean;
    readonly rgbSplitPx: number;
    readonly goboShadow: boolean;
  };
  readonly signatureMovements: readonly MovementId[];
};

export const STYLE_LIBRARY = {
  appleUiKinetic3d: {
    id: "apple-ui-kinetic-3d",
    name: "Apple UI 3D Kinetic Typography",
    referenceFile: "reference/ref 1.mp4",
    genre: "UI-Driven Kinetic Typography / 3D Lyric Edit",
    mood: "Smooth, melancholic, cinematic, lyric-driven flow",
    palette: {
      canvasDark: "#0B0B0F",
      canvasCrimsonTop: "#2A0B0E",
      canvasCrimsonBottom: "#0D0507",
      surfaceNotes: "#1C1C1E",
      surfacePaper: "#F5F2EB",
      accentBlue: "#0A84FF",
      accentCrimson: "#B81D24",
      textPrimary: "#FFFFFF",
      textMuted: "rgba(255, 255, 255, 0.32)",
    },
    typography: {
      primary: "Geist, SF Pro Display, sans-serif",
      display: "Syne, Bebas Neue, sans-serif",
      accent: "Instrument Serif, Caveat, cursive",
      notes: "System UI sans for mockups + bold condensed for paper/finale + handwriting for YouTube player.",
    },
    camera: {
      perspective: 1400,
      defaultTiltDeg: -6,
      drift: 1.0,
      shallowDofBlurPx: 6,
    },
    motion: {
      defaultSpring: { damping: 26, stiffness: 110, mass: 1.0 },
      snappySpring: { damping: 20, stiffness: 210, mass: 0.8 },
    },
    postFx: {
      filmGrainOpacity: 0.08,
      vignetteOpacity: 0.35,
      deepGlow: false,
      rgbSplitPx: 0,
      goboShadow: false,
    },
    signatureMovements: [
      "cam-3d-follow-tilt",
      "trans-3d-card-flip-y",
      "trans-whip-pan-zoom",
      "text-3d-flip-x",
      "cam-180-roll-z",
      "text-typewriter-reveal",
      "text-karaoke-opacity-focus",
      "text-handwriting-trim-path",
      "ui-ios-notif-spring",
    ],
  },

  trapGrungeNeonKinetic: {
    id: "trap-grunge-neon-kinetic",
    name: "Trap / Hip-Hop Grunge & Neon Kinetic Edit",
    referenceFile: "reference/ref 2.mp4",
    genre: "Hip-Hop Kinetic Typography + Mixed-Media Grunge & Neon",
    mood: "Aggressive, fast, edgy, beat-synced",
    palette: {
      canvasBlack: "#090909",
      paperWhite: "#F1F1EE",
      accentAcidLime: "#C8FF00",
      neonMagenta: "#FF3BF5",
      neonCyan: "#00E5FF",
      neonYellow: "#FFE600",
      stripBlack: "#0D0D0F",
      textWhite: "#FFFFFF",
    },
    typography: {
      primary: "Plus Jakarta Sans, sans-serif",
      display: "Syne, sans-serif",
      accent: "Instrument Serif, serif",
      notes: "High font-mixing contrast: heavy sans + italic serif + hand-drawn outline strokes.",
    },
    camera: {
      perspective: 1150,
      defaultTiltDeg: -10,
      drift: 1.4,
      shallowDofBlurPx: 4,
    },
    motion: {
      defaultSpring: { damping: 14, stiffness: 280, mass: 0.65 },
      snappySpring: { damping: 11, stiffness: 320, mass: 0.6 },
      posterizeFps: 10,
    },
    postFx: {
      filmGrainOpacity: 0.22,
      vignetteOpacity: 0.4,
      deepGlow: true,
      rgbSplitPx: 4,
      goboShadow: false,
    },
    signatureMovements: [
      "cam-3d-follow-tilt",
      "trans-beat-smash-cut",
      "fx-posterize-low-fps",
      "ui-slanted-banner-slide",
      "text-per-char-pop-bounce",
      "text-karaoke-opacity-focus",
      "fx-deep-glow-rgb-split",
    ],
  },

  commercialSaasMixedMedia25d: {
    id: "commercial-saas-mixed-media-25d",
    name: "High-Retention Commercial SaaS & Mixed-Media 2.5D",
    referenceFile: "reference/ref 4.mp4",
    genre: "High-Retention Commercial Motion Graphics / Pattern-Interrupt Hybrid",
    mood: "Dynamic, premium, sharp, persuasive (Dark <-> Light switching)",
    palette: {
      darkVoid: "#0A0B0E",
      posterOrange: "#D94E1F",
      cautionYellow: "#F5C400",
      neonGreen: "#7CFF00",
      neonRed: "#FF2E2E",
      cleanLightBg: "#F6F7F9",
      saasBlue: "#007AFF",
      brandForestGreen: "#0F5C2E",
      warmWood: "#D7A370",
      inkDark: "#141518",
    },
    typography: {
      primary: "Plus Jakarta Sans, Geist, sans-serif",
      display: "Syne, Impact, sans-serif",
      accent: "JetBrains Mono, monospace",
      notes: "Bold poster display + clean Apple/SaaS UI sans + technical mono + handwritten callouts.",
    },
    camera: {
      perspective: 1300,
      defaultTiltDeg: -4,
      drift: 0.85,
      shallowDofBlurPx: 8,
    },
    motion: {
      defaultSpring: { damping: 16, stiffness: 220, mass: 0.8 },
      snappySpring: { damping: 13, stiffness: 300, mass: 0.7 },
      posterizeFps: 12,
      patternInterruptSec: 3.5,
    },
    postFx: {
      filmGrainOpacity: 0.1,
      vignetteOpacity: 0.28,
      deepGlow: true,
      rgbSplitPx: 1.5,
      goboShadow: true,
    },
    signatureMovements: [
      "cam-25d-parallax-depth",
      "ui-bento-pill-micro",
      "cam-rack-focus-dolly",
      "ui-ios-notif-spring",
      "ui-stepper-timeline-track",
      "text-marquee-wall",
      "text-wavy-underline-sparkle",
      "text-sticker-pop-cut",
      "text-number-counter",
      "trans-anamorphic-flare-cut",
      "ui-filmstrip-collage-pop",
      "fx-gobo-shadow-bokeh",
    ],
  },
} as const satisfies Record<string, MotionStylePreset>;

export const STYLE_LIST: readonly MotionStylePreset[] =
  Object.values(STYLE_LIBRARY);

export const getStyleById = (id: StyleId): MotionStylePreset => {
  const found = STYLE_LIST.find((s) => s.id === id);
  if (!found) {
    throw new Error(`Unknown style id: ${id}`);
  }
  return found;
};
