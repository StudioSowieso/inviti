import type { InvitationTheme, ThemeColors, ThemePalette } from "./types";

/** Slug van de originele kleuren van een thema. */
export const DEFAULT_PALETTE = "standaard";

type PaletteDef = { slug: string; title: string; colors: Partial<ThemeColors> };

/**
 * Handgekozen kleuropties per thema. De eerste optie ("Standaard") zijn altijd de kleuren van het
 * thema zelf (uit Sanity); de andere twee overschrijven alleen de kleuren die hier staan.
 * Elk palet is een complete set: achtergrond, vlakken, tekst, accent, knop, afsluiting en envelop
 * horen bij elkaar, zodat een kleurkeuze het hele thema meeneemt.
 */
const EXTRA_PALETTES: Record<string, PaletteDef[]> = {
  "jullie-reis": [
    {
      slug: "bordeaux",
      title: "Bordeaux",
      colors: {
        background: "#f3ede4",
        surface: "#faf6ef",
        surfaceAlt: "#eaded2",
        text: "#3d141c",
        muted: "#755a5e",
        line: "#d8c8bd",
        accent: "#b23a4a",
        buttonBackground: "#7a2b3a",
        buttonText: "#f6eee6",
        footerBackground: "#4a1620",
        footerText: "#f3e9df",
        envelope: "#5a1c28",
        envelopeCard: "#faf6ef",
      },
    },
    {
      slug: "woud",
      title: "Donkergroen",
      colors: {
        background: "#f0eee2",
        surface: "#f8f6ec",
        surfaceAlt: "#e2e1d0",
        text: "#16302a",
        muted: "#586b64",
        line: "#cdccb8",
        accent: "#b0522f",
        buttonBackground: "#2f5348",
        buttonText: "#f3f1e5",
        footerBackground: "#132f28",
        footerText: "#ecebdb",
        envelope: "#1c3d34",
        envelopeCard: "#f8f6ec",
      },
    },
  ],
  terra: [
    {
      slug: "klei",
      title: "Klei",
      colors: {
        background: "#f4ece6",
        surface: "#faf5f1",
        surfaceAlt: "#e8d3c6",
        text: "#2c1f1b",
        muted: "#775f55",
        line: "#dcc6b9",
        accent: "#9a4a36",
        buttonBackground: "#9a4a36",
        buttonText: "#faf5f1",
        footerBackground: "#86402f",
        footerText: "#f6e8df",
        envelope: "#b66a52",
        envelopeCard: "#faf5f1",
      },
    },
    {
      slug: "salie",
      title: "Salie",
      colors: {
        background: "#f3f5f3",
        surface: "#fafbfa",
        surfaceAlt: "#dfe7e3",
        text: "#232b2a",
        muted: "#667472",
        line: "#d1dcd8",
        accent: "#5f7f78",
        buttonBackground: "#5b7a74",
        buttonText: "#f6f9f8",
        footerBackground: "#4e6a65",
        footerText: "#eef3f1",
        envelope: "#8aa8a2",
        envelopeCard: "#fafbfa",
      },
    },
  ],
  winter: [
    {
      slug: "sneeuw",
      title: "Sneeuw",
      colors: {
        background: "#f1f4f5",
        surface: "#fafbfb",
        surfaceAlt: "#dfe6e8",
        text: "#26343a",
        muted: "#5f7078",
        line: "#ccd6da",
        accent: "#38564f",
        buttonBackground: "#2e4a52",
        buttonText: "#f1f4f5",
        footerBackground: "#2a4048",
        footerText: "#eef3f4",
        envelope: "#c9d3d6",
        envelopeCard: "#fafbfb",
      },
    },
    {
      slug: "bes",
      title: "Bes",
      colors: {
        background: "#f4eee6",
        surface: "#faf6f0",
        surfaceAlt: "#e8dccd",
        text: "#33261f",
        muted: "#76645a",
        line: "#dccdbc",
        accent: "#7a2e32",
        buttonBackground: "#6a272b",
        buttonText: "#f4eee6",
        footerBackground: "#4a2226",
        footerText: "#f6efe6",
        envelope: "#d2bfa8",
        envelopeCard: "#faf6f0",
      },
    },
  ],
  klaproos: [
    {
      slug: "goud",
      title: "Goud",
      colors: {
        background: "#f7f1e6",
        surface: "#fcf9f2",
        surfaceAlt: "#ece1cf",
        text: "#4a3b28",
        muted: "#7a6a52",
        line: "#ddd0b8",
        accent: "#9a7a48",
        buttonBackground: "#5a4630",
        buttonText: "#f7f1e6",
        footerBackground: "#4a3b28",
        footerText: "#f7f1e6",
        envelope: "#efe4d0",
        envelopeCard: "#fcf9f2",
      },
    },
    {
      slug: "salie",
      title: "Salie",
      colors: {
        background: "#f4f3ea",
        surface: "#faf9f3",
        surfaceAlt: "#e4e6d6",
        text: "#3c4631",
        muted: "#6d7660",
        line: "#d3d6c2",
        accent: "#7d8a5e",
        buttonBackground: "#4b573c",
        buttonText: "#f4f3ea",
        footerBackground: "#3c4631",
        footerText: "#f4f3ea",
        envelope: "#e9ebdb",
        envelopeCard: "#faf9f3",
      },
    },
  ],
  groots: [
    {
      slug: "marine",
      title: "Marine",
      colors: {
        background: "#eceff2",
        surface: "#f6f8fa",
        surfaceAlt: "#dde2e8",
        text: "#142848",
        muted: "#4b5d7a",
        line: "#ccd3dc",
        accent: "#142848",
        buttonBackground: "#142848",
        buttonText: "#eceff2",
        footerBackground: "#10213c",
        footerText: "#eceff2",
        envelope: "#142848",
        envelopeCard: "#eceff2",
      },
    },
    {
      slug: "bos",
      title: "Bos",
      colors: {
        background: "#f0eee6",
        surface: "#f8f7f1",
        surfaceAlt: "#e3e0d3",
        text: "#1f3d33",
        muted: "#55695f",
        line: "#d3d1c0",
        accent: "#1f3d33",
        buttonBackground: "#1f3d33",
        buttonText: "#f0eee6",
        footerBackground: "#183128",
        footerText: "#f0eee6",
        envelope: "#1f3d33",
        envelopeCard: "#f0eee6",
      },
    },
  ],
  illustrated: [
    {
      slug: "tomaat",
      title: "Tomaat",
      colors: {
        background: "#f7f0d2",
        surface: "#fcf8e6",
        surfaceAlt: "#ece3bb",
        text: "#aa2412",
        muted: "#9a4030",
        line: "#dccfa6",
        accent: "#f6cabc",
        buttonBackground: "#aa2412",
        buttonText: "#f7f0d2",
        footerBackground: "#a1220f",
        footerText: "#f7f0d2",
        envelope: "#aa2412",
        envelopeCard: "#f7f0d2",
      },
    },
    {
      slug: "bos",
      title: "Bos",
      colors: {
        background: "#f2f1d4",
        surface: "#f9f8e6",
        surfaceAlt: "#e3e1bd",
        text: "#1d5a3c",
        muted: "#3f6e55",
        line: "#cfd0a9",
        accent: "#b6d4b6",
        buttonBackground: "#1d5a3c",
        buttonText: "#f2f1d4",
        footerBackground: "#1d5a3c",
        footerText: "#f2f1d4",
        envelope: "#1d5a3c",
        envelopeCard: "#f2f1d4",
      },
    },
  ],
  lago: [
    {
      slug: "marine",
      title: "Marine",
      colors: {
        background: "#f4f1e8",
        surface: "#fbf9f2",
        surfaceAlt: "#e2e0d2",
        text: "#26405c",
        muted: "#62768b",
        line: "#d3d6d3",
        accent: "#2f4d6e",
        buttonBackground: "#26405c",
        buttonText: "#f4f1e8",
        footerBackground: "#22384f",
        footerText: "#e8eef3",
        envelope: "#26405c",
        envelopeCard: "#f4f1e8",
      },
    },
    {
      slug: "terracotta",
      title: "Terracotta",
      colors: {
        background: "#f8efe4",
        surface: "#fffaf3",
        surfaceAlt: "#eddcc8",
        text: "#7a3f2c",
        muted: "#9a7664",
        line: "#e2cdb9",
        accent: "#8f4b36",
        buttonBackground: "#7a3f2c",
        buttonText: "#f8efe4",
        footerBackground: "#6a3524",
        footerText: "#f6e8da",
        envelope: "#7a3f2c",
        envelopeCard: "#f8efe4",
      },
    },
  ],
  landgoed: [
    {
      slug: "salie",
      title: "Salie",
      colors: {
        background: "#8b9b80",
        surface: "#f3f0e6",
        surfaceAlt: "#e1e4d3",
        text: "#46573e",
        muted: "#76806a",
        line: "#d3d8c4",
        accent: "#6a7c5c",
        buttonBackground: "#52633f",
        buttonText: "#f3f0e6",
        footerBackground: "#52633f",
        footerText: "#eef0e2",
        envelope: "#eeeadb",
        envelopeCard: "#f3f0e6",
      },
    },
    {
      slug: "bordeaux",
      title: "Bordeaux",
      colors: {
        background: "#6b2a35",
        surface: "#f3e9e4",
        surfaceAlt: "#e6d3cd",
        text: "#5a2330",
        muted: "#8a5f66",
        line: "#dcc3bd",
        accent: "#8a4452",
        buttonBackground: "#5a2330",
        buttonText: "#f3e9e4",
        footerBackground: "#4f1d29",
        footerText: "#f1e2dc",
        envelope: "#efe3dc",
        envelopeCard: "#f3e9e4",
      },
    },
  ],
  burgundy: [
    {
      slug: "blush",
      title: "Blush",
      colors: {
        background: "#f1d3d4",
        surface: "#fbf4f0",
        surfaceAlt: "#e8bcc0",
        text: "#6b1424",
        muted: "#8a4452",
        line: "#e3bcbd",
        accent: "#6b1424",
        buttonBackground: "#6b1424",
        buttonText: "#fbf4f0",
        footerBackground: "#5e1120",
        footerText: "#f8e6e4",
        envelope: "#6b1424",
        envelopeCard: "#f8e6e4",
      },
    },
    {
      slug: "salie",
      title: "Salie",
      colors: {
        background: "#cfdcc9",
        surface: "#f5f2ea",
        surfaceAlt: "#b8cab0",
        text: "#33472f",
        muted: "#55694f",
        line: "#b9c9b2",
        accent: "#33472f",
        buttonBackground: "#33472f",
        buttonText: "#f5f2ea",
        footerBackground: "#2b3d28",
        footerText: "#e6eee0",
        envelope: "#33472f",
        envelopeCard: "#e6eee0",
      },
    },
  ],
  bourgondisch: [
    {
      slug: "bordeaux",
      title: "Bordeaux",
      colors: {
        background: "#eadfdc",
        surface: "#fffaf8",
        surfaceAlt: "#e3d2cf",
        text: "#6b2a35",
        muted: "#94676f",
        line: "#d9c1bf",
        accent: "#8a3a48",
        buttonBackground: "#7b2f3d",
        buttonText: "#fffaf8",
        footerBackground: "#7b2f3d",
        footerText: "#f7e9e6",
        envelope: "#ebe0dc",
        envelopeCard: "#fffaf8",
      },
    },
    {
      slug: "champagne",
      title: "Champagne",
      colors: {
        background: "#f0e8d6",
        surface: "#fffdf6",
        surfaceAlt: "#e8dcc0",
        text: "#6b5a2e",
        muted: "#9a8a62",
        line: "#ddd0b0",
        accent: "#a58a3c",
        buttonBackground: "#8f7633",
        buttonText: "#fffdf6",
        footerBackground: "#8f7633",
        footerText: "#faf3dc",
        envelope: "#f1eadb",
        envelopeCard: "#fffdf6",
      },
    },
  ],
  sunset: [
    {
      slug: "roze",
      title: "Roze",
      colors: {
        background: "#f2a9b8",
        surface: "#fde3dc",
        surfaceAlt: "#fbd0a5",
        text: "#b32a3a",
        muted: "#b9707a",
        line: "#f0c0c3",
        accent: "#c8283c",
        buttonBackground: "#c8283c",
        buttonText: "#fff3ee",
        footerBackground: "#c8283c",
        footerText: "#ffe8e4",
        envelope: "#ee8aa0",
        envelopeCard: "#fde3dc",
      },
    },
    {
      slug: "terracotta",
      title: "Terracotta",
      colors: {
        background: "#c9653d",
        surface: "#f2d8c6",
        surfaceAlt: "#e8b49a",
        text: "#8d3a22",
        muted: "#a86a52",
        line: "#dcb69c",
        accent: "#9e3b22",
        buttonBackground: "#8d3a22",
        buttonText: "#f8e9de",
        footerBackground: "#8d3a22",
        footerText: "#f4e1d4",
        envelope: "#b4562f",
        envelopeCard: "#f2d8c6",
      },
    },
  ],
  flowers: [
    {
      slug: "boterbloem",
      title: "Boterbloem",
      colors: {
        background: "#f8f2de",
        surface: "#fcf9ee",
        surfaceAlt: "#f0e6c6",
        text: "#5e5a30",
        muted: "#8f8a5c",
        line: "#e8dcb4",
        accent: "#d4a52c",
        buttonBackground: "#7a7234",
        buttonText: "#fcf9ee",
        footerBackground: "#efe4c2",
        footerText: "#5e5a30",
        envelope: "#b2aa6c",
        envelopeCard: "#fcf9ee",
      },
    },
    {
      slug: "eucalyptus",
      title: "Eucalyptus",
      colors: {
        background: "#f3f4ea",
        surface: "#f9faf3",
        surfaceAlt: "#e2e8d6",
        text: "#46503d",
        muted: "#76806a",
        line: "#d7ddc8",
        accent: "#6f9a82",
        buttonBackground: "#51684f",
        buttonText: "#f9faf3",
        footerBackground: "#dfe6d2",
        footerText: "#46503d",
        envelope: "#9db592",
        envelopeCard: "#f9faf3",
      },
    },
  ],
  "creme-taupe": [
    {
      slug: "salie",
      title: "Salie",
      colors: {
        background: "#f1f2ea",
        surface: "#f8f9f3",
        surfaceAlt: "#dfe4d6",
        text: "#262b24",
        muted: "#727a6c",
        line: "#d3d9c8",
        accent: "#8f9c78",
        buttonBackground: "#3d4a38",
        buttonText: "#f1f2ea",
        footerBackground: "#3d4a38",
        footerText: "#f1f2ea",
        envelope: "#d9dfcb",
        envelopeCard: "#f8f9f3",
      },
    },
    {
      slug: "terracotta",
      title: "Terracotta",
      colors: {
        background: "#f6eee8",
        surface: "#fbf6f1",
        surfaceAlt: "#ecd8cb",
        text: "#33261f",
        muted: "#85705f",
        line: "#e2cfc2",
        accent: "#b9694a",
        buttonBackground: "#6b3a28",
        buttonText: "#f6eee8",
        footerBackground: "#6b3a28",
        footerText: "#f6eee8",
        envelope: "#e8cdbc",
        envelopeCard: "#fbf6f1",
      },
    },
  ],
  sweet: [
    {
      slug: "roze",
      title: "Roze",
      colors: {
        background: "#f0dcdc",
        surface: "#ffffff",
        surfaceAlt: "#f5e4e4",
        text: "#5a3b40",
        muted: "#97787d",
        line: "#ecd8d8",
        accent: "#b2616e",
        buttonBackground: "#a45866",
        buttonText: "#ffffff",
        footerBackground: "#a45866",
        footerText: "#fbeeee",
        envelope: "#f0d3d5",
        envelopeCard: "#ffffff",
      },
    },
    {
      slug: "boter",
      title: "Boter",
      colors: {
        background: "#f1e8c9",
        surface: "#ffffff",
        surfaceAlt: "#f5eed6",
        text: "#55492b",
        muted: "#8e8362",
        line: "#e9e0c1",
        accent: "#a78d2c",
        buttonBackground: "#8d7a2c",
        buttonText: "#ffffff",
        footerBackground: "#8d7a2c",
        footerText: "#fbf6e3",
        envelope: "#ebdfb3",
        envelopeCard: "#ffffff",
      },
    },
  ],
  lemon: [
    {
      slug: "sorbet",
      title: "Sorbet",
      colors: {
        background: "#e8f0d2",
        surface: "#fbfbf1",
        surfaceAlt: "#eaf1ea",
        text: "#3d4e46",
        muted: "#86928b",
        line: "#d3e0d6",
        accent: "#d99a1c",
        buttonBackground: "#5f9f84",
        buttonText: "#ffffff",
        footerBackground: "#5f9f84",
        footerText: "#fbf8e6",
        envelope: "#dde8c0",
        envelopeCard: "#fbfbf1",
      },
    },
    {
      slug: "perzik",
      title: "Perzik",
      colors: {
        background: "#f9e3d0",
        surface: "#fdf8f0",
        surfaceAlt: "#f6ebe3",
        text: "#5a4038",
        muted: "#99807a",
        line: "#ecd8cb",
        accent: "#d2641f",
        buttonBackground: "#df8a68",
        buttonText: "#ffffff",
        footerBackground: "#df8a68",
        footerText: "#fff6ea",
        envelope: "#f3cdb2",
        envelopeCard: "#fdf8f0",
      },
    },
  ],
  modern: [
    {
      slug: "zand",
      title: "Zand",
      colors: {
        background: "#e3d8c7",
        surface: "#fdfbf7",
        surfaceAlt: "#efe6d8",
        text: "#2a2520",
        muted: "#8a7f70",
        line: "#e4dccd",
        accent: "#a58f70",
        buttonBackground: "#3b3128",
        buttonText: "#fdfbf7",
        footerBackground: "#3b3128",
        footerText: "#f4ece0",
        envelope: "#b39d80",
        envelopeCard: "#fdfbf7",
      },
    },
    {
      slug: "leisteen",
      title: "Leisteen",
      colors: {
        background: "#cfd4d8",
        surface: "#f9fafb",
        surfaceAlt: "#e4e8eb",
        text: "#1b2227",
        muted: "#6d777e",
        line: "#d9dee1",
        accent: "#7d8c96",
        buttonBackground: "#1f2b33",
        buttonText: "#f9fafb",
        footerBackground: "#1f2b33",
        footerText: "#e8edf0",
        envelope: "#2d3b45",
        envelopeCard: "#f9fafb",
      },
    },
  ],
  leaf: [
    {
      slug: "eucalyptus",
      title: "Eucalyptus",
      colors: {
        background: "#f1f4f2",
        surface: "#f7f9f7",
        surfaceAlt: "#d8e3e1",
        text: "#33423f",
        muted: "#6d7f7a",
        line: "#d0dbd7",
        accent: "#5f8a82",
        buttonBackground: "#557972",
        buttonText: "#f7f9f7",
        footerBackground: "#e0e9e6",
        footerText: "#33423f",
        envelope: "#7ea39b",
        envelopeCard: "#f7f9f7",
      },
    },
    {
      slug: "champagne",
      title: "Champagne",
      colors: {
        background: "#f8f3ea",
        surface: "#fcf8f0",
        surfaceAlt: "#e9e0cf",
        text: "#463d2c",
        muted: "#8a7e66",
        line: "#e3d9c3",
        accent: "#a68b55",
        buttonBackground: "#9a8051",
        buttonText: "#fcf8f0",
        footerBackground: "#eee4d0",
        footerText: "#463d2c",
        envelope: "#b19b6a",
        envelopeCard: "#fcf8f0",
      },
    },
  ],
  nature: [
    {
      slug: "blush",
      title: "Blush",
      colors: {
        background: "#f6ede8",
        surface: "#fbf5f0",
        surfaceAlt: "#e6d3d2",
        text: "#4f403d",
        muted: "#8a7571",
        line: "#e3d2c9",
        accent: "#b48078",
        buttonBackground: "#9a6a63",
        buttonText: "#fbf5f0",
        footerBackground: "#ecdcd2",
        footerText: "#4f403d",
        envelope: "#b08a82",
        envelopeCard: "#fbf5f0",
      },
    },
    {
      slug: "blauw",
      title: "Lucht",
      colors: {
        background: "#eff0ec",
        surface: "#f5f6f2",
        surfaceAlt: "#d3dde6",
        text: "#3c4651",
        muted: "#6f7b87",
        line: "#d3d8d4",
        accent: "#7b93a8",
        buttonBackground: "#5f7890",
        buttonText: "#f5f6f2",
        footerBackground: "#dfe3e0",
        footerText: "#3c4651",
        envelope: "#7790a6",
        envelopeCard: "#f5f6f2",
      },
    },
  ],
  "zwart-wit": [
    {
      slug: "greige",
      title: "Greige",
      colors: {
        background: "#e9e6e1",
        surface: "#f4f2ee",
        surfaceAlt: "#d6d2cb",
        text: "#2b2926",
        muted: "#7a756e",
        line: "#cdc8c0",
        accent: "#2b2926",
        buttonBackground: "#2b2926",
        buttonText: "#f1eee9",
        footerBackground: "#2b2926",
        footerText: "#f1eee9",
        envelope: "#d6d2cb",
        envelopeCard: "#e9e6e1",
      },
    },
    {
      slug: "bordeaux",
      title: "Bordeaux",
      colors: {
        background: "#f6f2ec",
        surface: "#fffdf9",
        surfaceAlt: "#e8e1d6",
        text: "#2a2422",
        muted: "#7d726b",
        line: "#ddd3c6",
        accent: "#8c1c27",
        buttonBackground: "#8c1c27",
        buttonText: "#fbf4ee",
        footerBackground: "#8c1c27",
        footerText: "#fbf1ea",
        envelope: "#e8e1d6",
        envelopeCard: "#f6f2ec",
      },
    },
  ],
  cheers: [
    {
      slug: "groen-blauw",
      title: "Groen & blauw",
      colors: {
        background: "#eeebe4",
        surface: "#f7f4ee",
        surfaceAlt: "#a9c8e8",
        text: "#4a504a",
        muted: "#767c76",
        line: "#ddd8cc",
        accent: "#2f9a4a",
        buttonBackground: "#2f9a4a",
        buttonText: "#f4f8f2",
        footerBackground: "#2f9a4a",
        footerText: "#eef6ec",
        envelope: "#a9c8e8",
        envelopeCard: "#eeebe4",
      },
    },
    {
      slug: "koraal",
      title: "Koraal",
      colors: {
        background: "#f6efe3",
        surface: "#fbf6ec",
        surfaceAlt: "#ea7a5e",
        text: "#d4573d",
        muted: "#a9705e",
        line: "#e8d9c6",
        accent: "#ea6a4d",
        buttonBackground: "#ea6a4d",
        buttonText: "#fff7ee",
        footerBackground: "#ea6a4d",
        footerText: "#fff3e8",
        envelope: "#f2c26b",
        envelopeCard: "#f6efe3",
      },
    },
  ],
};

// ---------- Automatische varianten voor thema's die geen handgekozen paletten hebben ----------

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number) {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function rotateHue(hex: string, degrees: number) {
  const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r0, g0, b0);
  const min = Math.min(r0, g0, b0);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return hex;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h =
    max === r0 ? ((g0 - b0) / d) % 6 : max === g0 ? (b0 - r0) / d + 2 : (r0 - g0) / d + 4;
  h = (h * 60 + degrees + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function shifted(colors: ThemeColors, degrees: number): ThemeColors {
  const out = { ...colors };
  for (const key of Object.keys(colors) as (keyof ThemeColors)[]) out[key] = rotateHue(colors[key], degrees);
  return out;
}

/** De drie kleuropties van een thema; de eerste is altijd het thema zelf. */
export function buildPalettes(slug: string, colors: ThemeColors): ThemePalette[] {
  const base: ThemePalette = { slug: DEFAULT_PALETTE, title: "Standaard", colors };
  const extra = EXTRA_PALETTES[slug];
  if (extra) {
    return [base, ...extra.map((p) => ({ slug: p.slug, title: p.title, colors: { ...colors, ...p.colors } }))];
  }
  return [
    base,
    { slug: "warm", title: "Warm", colors: shifted(colors, -45) },
    { slug: "koel", title: "Koel", colors: shifted(colors, 60) },
  ];
}

/** Het thema met de gekozen kleuroptie; een onbekende of lege keuze geeft de standaardkleuren. */
export function applyPalette(theme: InvitationTheme, paletteSlug: string | null | undefined): InvitationTheme {
  const palette = theme.palettes.find((p) => p.slug === paletteSlug) ?? theme.palettes[0];
  return palette ? { ...theme, colors: palette.colors } : theme;
}

/** Houdt de keuze alleen als het thema die kleuroptie heeft. */
export function validPalette(theme: InvitationTheme, paletteSlug: string | null | undefined) {
  return theme.palettes.some((p) => p.slug === paletteSlug) ? (paletteSlug as string) : DEFAULT_PALETTE;
}
