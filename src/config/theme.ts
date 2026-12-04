import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlusJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";

const geist = loadGeist("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const jakarta = loadPlusJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const syne = loadSyne("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const instrumentSerifRegular = loadInstrumentSerif("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const instrumentSerifItalic = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONTS = {
  geist: geist.fontFamily,
  ui: jakarta.fontFamily,
  display: syne.fontFamily,
  appleSans: `"SF Pro Display", "SF Pro Text", -apple-system, ${inter.fontFamily}, sans-serif`,
  serifRegular: instrumentSerifRegular.fontFamily,
  serifItalic: instrumentSerifItalic.fontFamily,
} as const;

export const VIDEO_SPEC = {
  width: 1080,
  height: 1920,
  fps: 60,
  safe: {
    top: 140,
    bottom: 320,
    side: 84,
  },
} as const;

export const COLORS = {
  darkCanvas: "#0E0E12",
  darkSurface: "#1A1A1E",
  warmGrayCanvas: "#F2F0EC",
  lightCanvas: "#F7F4EF",
  paperCream: "#F4F0E8",
  inkDark: "#141518",
  inkMuted: "rgba(20, 21, 24, 0.45)",

  // Extracted directly from "the cure" album cover (sky blue + blush pink dress + warm cream)
  skyCardTop: "#5C91B8",
  skyCardBottom: "#3D6F96",
  skySoft: "#A9CADC",
  skyLight: "#D7E8F2",
  skyHighlight: "#EBF6FC",
  blushPink: "#F3A9BC",
  blushDeep: "#D86A89",

  // Extracted from Spotify Wrapped 2026 thermal/aurora cards
  auroraLavender: "#B7A6F6",
  auroraLime: "#C6EE74",
  auroraCoral: "#F38A78",
  spotifyGreen: "#1ED760",

  // Authentic iOS iMessage palette
  imessageBlue: "#0A84FF",
  imessageGlassLight: "rgba(255, 255, 255, 0.72)",
  imessageGlassDark: "rgba(32, 34, 40, 0.56)",
} as const;

export const SPRINGS = {
  snappy: { damping: 18, stiffness: 240, mass: 0.75 },
  smooth: { damping: 24, stiffness: 120, mass: 0.9 },
  bouncy: { damping: 14, stiffness: 200, mass: 0.7 },
  cinematic: { damping: 30, stiffness: 80, mass: 1.1 },
} as const;
