export type LyricWord = {
  readonly text: string;
  /** Offset in seconds from the start of Scene 2 */
  readonly startSec: number;
  readonly endSec: number;
};

export type SpotifyLyricLine = {
  readonly words: readonly LyricWord[];
  readonly camX: number;
  readonly camY: number;
  readonly camRotateY: number;
  readonly camScale: number;
};

export type ChatBubbleData = {
  readonly from: "me" | "them";
  readonly text: string;
  /** Offset in seconds from start of Scene 3 */
  readonly enterSec: number;
  readonly typingSec?: number;
  readonly reaction?: string;
  readonly reactionDelaySec?: number;
  readonly timeLabel?: string;
};

export type KineticWordHit = {
  readonly text: string;
  readonly startSec: number;
  readonly color: string;
  readonly size: number;
  readonly rotateDeg: number;
  readonly xOffset: number;
  readonly yOffset: number;
};

export type RibbonLine = {
  readonly text: string;
  readonly highlightWord: string;
  readonly enterSec: number;
  readonly angleDeg: number;
  readonly bgColor: string;
  readonly textColor: string;
  readonly accentColor: string;
};

/**
 * Locked audio & metadata for "the cure" — Olivia Rodrigo.
 * Audio clip `the-cure.mp3` (60s) starts at 20.0s ("It's not enough" swell)
 * and hits the exact 25.0s chorus explosion through 56.7s ("It'll never be the cure").
 */
export const TRACK_CONFIG = {
  title: "the cure",
  artist: "Olivia Rodrigo",
  album: "you seem pretty sad for a girl so i...",
  coverArt: "the-cure-cover.jpg",
  wrappedVideo: "wrapped-intro.mp4",
  stats: {
    minutesListened: "5.365",
    playCount: "14",
    rankLabel: "#1 LAGU TERATAS",
    yearLabel: "2026 WRAPPED",
  },
  audioSrc: "the-cure.mp3" as string | null,
  audioTrimStartSec: 20.0,
  fallbackBpm: 112,
} as const;

export const TRANSITION_FRAMES = 18; // 0.30s @ 60fps

export const SCENE_DURATIONS_FRAMES = {
  scene1WrappedIntro: 306,   // 5.10s (audio 20.00s -> 25.10s)
  scene2SpotifyLyrics: 474,  // 7.90s (audio 24.80s -> 32.70s)
  scene3FrostedMessage: 414, // 6.90s (audio 32.40s -> 39.30s)
  scene4KineticRibbons: 720, // 12.00s (audio 39.00s -> 51.00s)
  scene5ChromaticOutro: 360, // 6.00s (audio 50.70s -> 56.70s)
} as const;

export const TOTAL_DURATION_FRAMES =
  SCENE_DURATIONS_FRAMES.scene1WrappedIntro +
  SCENE_DURATIONS_FRAMES.scene2SpotifyLyrics +
  SCENE_DURATIONS_FRAMES.scene3FrostedMessage +
  SCENE_DURATIONS_FRAMES.scene4KineticRibbons +
  SCENE_DURATIONS_FRAMES.scene5ChromaticOutro -
  TRANSITION_FRAMES * 4; // 2202 frames = 36.70s @ 60fps

/**
 * Scene 2 — Spotify Live Lyrics Card 3D
 * Local 0.00s = Audio 24.80s (chorus drop at local 0.20s = audio 25.00s)
 */
export const SPOTIFY_LYRICS_LINES: readonly SpotifyLyricLine[] = [
  {
    camX: 28,
    camY: 42,
    camRotateY: -7,
    camScale: 1.07,
    words: [
      { text: "Oh", startSec: 0.2, endSec: 0.52 },
      { text: "because", startSec: 0.52, endSec: 1.08 },
      { text: "my", startSec: 1.08, endSec: 1.4 },
      { text: "head", startSec: 1.4, endSec: 2.0 },
    ],
  },
  {
    camX: -28,
    camY: 8,
    camRotateY: 6.5,
    camScale: 1.11,
    words: [
      { text: "is", startSec: 2.02, endSec: 2.34 },
      { text: "full", startSec: 2.34, endSec: 2.7 },
      { text: "of", startSec: 2.7, endSec: 3.02 },
      { text: "poison", startSec: 3.02, endSec: 3.9 },
    ],
  },
  {
    camX: 24,
    camY: -34,
    camRotateY: -5.5,
    camScale: 1.09,
    words: [
      { text: "And", startSec: 4.02, endSec: 4.35 },
      { text: "my", startSec: 4.35, endSec: 4.72 },
      { text: "heart", startSec: 4.72, endSec: 5.32 },
      { text: "is", startSec: 5.32, endSec: 5.66 },
    ],
  },
  {
    camX: 0,
    camY: -64,
    camRotateY: 3.5,
    camScale: 1.05,
    words: [
      { text: "full", startSec: 5.68, endSec: 6.04 },
      { text: "of", startSec: 6.04, endSec: 6.38 },
      { text: "doubt", startSec: 6.38, endSec: 7.4 },
    ],
  },
];

/**
 * Scene 3 — Frosted-Glass iMessage Chat
 * Local 0.00s = Audio 32.40s
 * 32.80s ("I got toxins in my bloodstream") -> 36.10s ("You tried so hard to suck out")
 */
export const CHAT_MESSAGES: readonly ChatBubbleData[] = [
  {
    from: "me",
    text: "I got toxins in my bloodstream",
    enterSec: 0.42,
    reaction: "🥀",
    reactionDelaySec: 0.85,
    timeLabel: "11:42 PM",
  },
  {
    from: "them",
    text: "You tried so hard to suck out",
    typingSec: 1.05,
    enterSec: 3.68,
    reaction: "🩹",
    reactionDelaySec: 0.7,
    timeLabel: "11:42 PM",
  },
];

/**
 * Scene 4 — Act 4A Wave 1 (local 0.0s - 3.45s = audio 39.0s - 42.45s)
 * "And it feels like medication"
 */
export const KINETIC_WAVE_1: readonly KineticWordHit[] = [
  {
    text: "AND IT",
    startSec: 0.25,
    color: "#141518",
    size: 94,
    rotateDeg: -4,
    xOffset: -145,
    yOffset: -235,
  },
  {
    text: "FEELS",
    startSec: 0.85,
    color: "#5C91B8",
    size: 122,
    rotateDeg: 3,
    xOffset: 95,
    yOffset: -105,
  },
  {
    text: "LIKE",
    startSec: 1.35,
    color: "#D86A89",
    size: 116,
    rotateDeg: -3,
    xOffset: -155,
    yOffset: 45,
  },
  {
    text: "MEDICATION",
    startSec: 1.85,
    color: "#141518",
    size: 88,
    rotateDeg: 2,
    xOffset: 0,
    yOffset: 205,
  },
];

/**
 * Scene 4 — Act 4A Wave 2 (local 3.45s - 6.65s = audio 42.45s - 45.65s)
 * "And it's good for me I'm sure"
 */
export const KINETIC_WAVE_2: readonly KineticWordHit[] = [
  {
    text: "AND IT'S",
    startSec: 3.55,
    color: "#5C91B8",
    size: 88,
    rotateDeg: 3,
    xOffset: 105,
    yOffset: -240,
  },
  {
    text: "GOOD",
    startSec: 4.15,
    color: "#141518",
    size: 132,
    rotateDeg: -4,
    xOffset: -85,
    yOffset: -105,
  },
  {
    text: "FOR ME",
    startSec: 4.75,
    color: "#D86A89",
    size: 102,
    rotateDeg: 2.5,
    xOffset: 85,
    yOffset: 55,
  },
  {
    text: "I'M SURE",
    startSec: 5.35,
    color: "#141518",
    size: 108,
    rotateDeg: -2,
    xOffset: 0,
    yOffset: 215,
  },
];

/**
 * Scene 4 — Act 4B Diagonal Tilted Editorial Ribbons (local 6.65s - 12.0s = audio 45.65s - 51.0s)
 * "But it don't matter how your love feels anymore"
 */
export const TILTED_RIBBONS: readonly RibbonLine[] = [
  {
    text: "But it don't matter",
    highlightWord: "matter",
    enterSec: 6.75,
    angleDeg: -5.2,
    bgColor: "#141518",
    textColor: "#F7F4EF",
    accentColor: "#C6EE74",
  },
  {
    text: "how your love feels",
    highlightWord: "love feels",
    enterSec: 8.2,
    angleDeg: 3.6,
    bgColor: "#4E83A8",
    textColor: "#FFFFFF",
    accentColor: "#F3A9BC",
  },
  {
    text: "anymore",
    highlightWord: "anymore",
    enterSec: 9.85,
    angleDeg: -3.2,
    bgColor: "#141518",
    textColor: "#F7F4EF",
    accentColor: "#B7A6F6",
  },
];

/**
 * Scene 5 — Dark Chromatic Glow Outro (local 0.00s = audio 50.70s)
 * "It'll never be the cure" — CLEAN, NO WATERMARK/CREDIT
 */
export const OUTRO_CONTENT = {
  leadLine: "It'll never be",
  climaxTitle: "the cure",
  subtitle: "Olivia Rodrigo",
} as const;
