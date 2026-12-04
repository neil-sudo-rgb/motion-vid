import { STYLE_LIBRARY, type StyleId } from "../../library";

/**
 * Locked audio & timeline spec for "About You" — The 1975
 * Source clip: reference/The 1975 - About You (Official)_168_206.mp3
 * Measured exact MPEG duration: 38.060s -> 2284 frames @ 60fps.
 *
 * Verified Vocal Clock (measured via 5-second MPEG slices):
 *   0.9s -  4.9s : "Do you think I have forgotten?" (1st)
 *   5.9s -  9.9s : "Do you think I have forgotten?" (2nd)
 *  11.4s - 14.5s : "About you?"
 *  14.5s - 17.4s : Instrumental bridge build
 *  17.4s - 21.8s : "And there was something about you that now I can't remember"
 *  21.9s - 26.8s : "It's the same damn thing that made my heart surrender"
 *  26.9s - 32.0s : "And I'll miss you on a train, I'll miss you in the mornin'"
 *  32.1s - 35.4s : "I never know what to think about"
 *  35.6s - 38.06s: "I think about you (Don't let go)"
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
 * Laser-Synced 6-Scene Duration Ledger (60fps):
 * Sum of scenes = 2365f; Sum of seam overlaps = 81f; Total = 2284f (38.067s).
 */
export const MOTION_2_SCENES = {
  scene1AppleNotesFlip: 348, // Global  0.00s ->  5.80s (Seam 1->2 at  5.55s)
  scene2ClockRackFocus: 702, // Global  5.55s -> 17.25s (Seam 2->3 at 16.95s)
  scene3PaperSlantedBanners: 591, // Global 16.95s -> 26.80s (Seam 3->4 at 26.55s)
  scene4ImessageFilmstrip: 327, // Global 26.55s -> 32.00s (Seam 4->5 at 31.75s)
  scene5FlareMarqueeWall: 231, // Global 31.75s -> 35.60s (Seam 5->6 at 35.30s)
  scene6ParallaxRollOutro: 166, // Global 35.30s -> 38.07s
} as const;

export const MOTION_2_SEAMS = {
  s1ToS2ZoomPush: 15, // 0.25s Z-forward push
  s2ToS3CurveUp: 18, // 0.30s Upward light-mode elevation
  s3ToS4CurveLeft: 15, // 0.25s Film's dominant LEFT current
  s4ToS5CurveLeft: 15, // 0.25s Sustained LEFT current
  s5ToS6ZoomPull: 18, // 0.30s Inverse Zoom-Through ARRIVAL payoff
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

/** Scene 4 iMessage data model synced to Global 26.55s -> 32.00s */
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
    enterSec: 0.35, // Global 26.90s — exact vocal onset
    status: "Delivered",
  },
  {
    id: "m2",
    from: "them",
    text: "I'll miss you in the mornin'",
    emphasisWord: "mornin'",
    typingStartSec: 1.9, // Global 28.45s
    enterSec: 2.95, // Global 29.50s — exact vocal onset
  },
  {
    id: "m3",
    from: "me",
    text: "still awake at 2:47",
    enterSec: 4.35, // Global 30.90s
    status: "Read 2:47 AM",
  },
];
