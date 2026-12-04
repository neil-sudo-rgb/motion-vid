import { STYLE_LIBRARY, type StyleId } from "../../library";

/**
 * Locked audio & timeline spec for "About You" — The 1975
 * Source clip: reference/The 1975 - About You (Official)_168_206.mp3
 * Measured exact MPEG duration: 38.060s -> 2284 frames @ 60fps.
 */
export const MOTION_2_TRACK = {
  title: "About You",
  artist: "The 1975",
  album: "Being Funny in a Foreign Language",
  audioSrc: "about-you.mp3" as string | null,
  audioTrimStartSec: 0,
  fallbackBpm: 96,
} as const;

export const MOTION_2_STYLE_ID: StyleId = "apple-ui-kinetic-3d";
export const MOTION_2_STYLE = STYLE_LIBRARY.appleUiKinetic3d;

/**
 * Hybrid Misty Midnight & Warm Paper Palette (locked from design tree):
 * - Dark scenes: Deep Obsidian, Misty Slate/Silver-Blue, Frosted Apple Glass, iMessage Blue
 * - Light Pattern-Interrupt: Warm Cream Paper + Charcoal Ink
 */
export const MOTION_2_PALETTE = {
  obsidian: "#0B0C10",
  obsidianDeep: "#07080B",
  midnightSlate: "#161B24",
  mistyBlue: "#9EB0C2",
  silverHighlight: "#CBD6E2",
  frostedGlass: "rgba(24, 28, 36, 0.68)",
  frostedBorder: "rgba(203, 214, 226, 0.16)",
  imessageBlue: "#0A84FF",
  imessageGray: "#3B3B3D",
  notesSurface: "#1C1C1E",
  warmPaper: "#F3F0EA",
  paperLine: "rgba(130, 146, 165, 0.24)",
  paperMargin: "rgba(184, 72, 72, 0.28)",
  charcoalInk: "#141518",
  mutedInk: "rgba(20, 21, 24, 0.38)",
  pureWhite: "#FFFFFF",
  mutedWhite: "rgba(255, 255, 255, 0.34)",
  warmBokeh: "#E9C79E",
} as const;

/**
 * 6-Scene Duration Ledger (60fps) synced to exact vocal timestamps:
 * Sum of scenes = 2383f; Sum of seam overlaps = 99f; Total = 2284f (38.067s).
 */
export const MOTION_2_SCENES = {
  scene1AppleNotesFlip: 405, // 0.00s -> 6.75s (Seam 1->2 at 6.45s)
  scene2ClockRackFocus: 510, // 6.45s -> 14.95s (Seam 2->3 at 14.65s)
  scene3PaperSlantedBanners: 618, // 14.65s -> 24.95s (Seam 3->4 at 24.65s)
  scene4ImessageFilmstrip: 360, // 24.65s -> 30.65s (Seam 4->5 at 30.35s)
  scene5FlareMarqueeWall: 240, // 30.35s -> 34.35s (Seam 5->6 at 33.90s)
  scene6ParallaxRollOutro: 250, // 33.90s -> 38.07s
} as const;

export const MOTION_2_SEAMS = {
  s1ToS2ZoomPush: 18, // 0.30s Z-forward push
  s2ToS3CurveUp: 18, // 0.30s Upward light-mode elevation
  s3ToS4CurveLeft: 18, // 0.30s Film's dominant LEFT current
  s4ToS5CurveLeft: 18, // 0.30s Sustained LEFT current
  s5ToS6ZoomPull: 27, // 0.45s Inverse Zoom-Through ARRIVAL payoff
} as const;

export const MOTION_2_DURATION_FRAMES =
  MOTION_2_SCENES.scene1AppleNotesFlip +
  MOTION_2_SCENES.scene2ClockRackFocus +
  MOTION_2_SCENES.scene3PaperSlantedBanners +
  MOTION_2_SCENES.scene4ImessageFilmstrip +
  MOTION_2_SCENES.scene5FlareMarqueeWall +
  MOTION_2_SCENES.scene6ParallaxRollOutro -
  (MOTION_2_SEAMS.s1ToS2ZoomPush +
    MOTION_2_SEAMS.s2ToS3CurveUp +
    MOTION_2_SEAMS.s3ToS4CurveLeft +
    MOTION_2_SEAMS.s4ToS5CurveLeft +
    MOTION_2_SEAMS.s5ToS6ZoomPull);

/** Scene 4 iMessage data model (`text-message-animation` contract) */
export type AboutYouChatMessage = {
  readonly id: string;
  readonly from: "me" | "them";
  readonly text: string;
  readonly emphasisWord?: string;
  readonly enterSec: number;
  readonly typingStartSec?: number;
  readonly status?: string;
};

export const SCENE_4_MESSAGES: readonly AboutYouChatMessage[] = [
  {
    id: "m1",
    from: "me",
    text: "And I'll miss you on a train",
    emphasisWord: "train",
    enterSec: 0.45,
    status: "Delivered",
  },
  {
    id: "m2",
    from: "them",
    text: "I'll miss you in the mornin'",
    emphasisWord: "mornin'",
    typingStartSec: 1.85,
    enterSec: 2.75,
  },
  {
    id: "m3",
    from: "me",
    text: "still awake at 2:47",
    enterSec: 4.35,
    status: "Read 2:47 AM",
  },
];
