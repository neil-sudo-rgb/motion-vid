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

export const HYPER_SEAM_FRAMES = {
  s1ToS2ZoomPush: 22,
  s2ToS3CurveUp: 20,
  s3ToS4CurveLeft: 20,
  s4ToS5ZoomPull: 22,
} as const;

export const SCENE_DURATIONS_FRAMES = {
  scene1DynamicIsland: 310,  // starts 0.00s  (audio 20.00s) -> Scene 2 starts at frame 288 (4.80s / audio 24.80s)
  scene2SpotifyLyrics: 476,  // starts 4.80s  (audio 24.80s) -> Scene 3 starts at frame 744 (12.40s / audio 32.40s)
  scene3FrostedMessage: 416, // starts 12.40s (audio 32.40s) -> Scene 4 starts at frame 1140 (19.00s / audio 39.00s)
  scene4Kinetic3D: 724,      // starts 19.00s (audio 39.00s) -> Scene 5 starts at frame 1842 (30.70s / audio 50.70s)
  scene5AlbumOutro: 360,     // starts 30.70s (audio 50.70s) -> Ends at frame 2202 (36.70s / audio 56.70s)
} as const;

export const TOTAL_DURATION_FRAMES =
  SCENE_DURATIONS_FRAMES.scene1DynamicIsland +
  SCENE_DURATIONS_FRAMES.scene2SpotifyLyrics +
  SCENE_DURATIONS_FRAMES.scene3FrostedMessage +
  SCENE_DURATIONS_FRAMES.scene4Kinetic3D +
  SCENE_DURATIONS_FRAMES.scene5AlbumOutro -
  (HYPER_SEAM_FRAMES.s1ToS2ZoomPush +
    HYPER_SEAM_FRAMES.s2ToS3CurveUp +
    HYPER_SEAM_FRAMES.s3ToS4CurveLeft +
    HYPER_SEAM_FRAMES.s4ToS5ZoomPull); // Exact 2202 frames = 36.70s @ 60fps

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
 * Scene 5 — Olivia Rodrigo Album-Palette Kinetic Outro (local 0.00s = audio 50.70s)
 * "It'll never be the cure" — CLEAN, NO WATERMARK/CREDIT
 */
export const OUTRO_CONTENT = {
  leadWords: ["It'll", "never", "be"] as readonly string[],
  climaxTitle: "the cure",
  subtitle: "Olivia Rodrigo",
} as const;
