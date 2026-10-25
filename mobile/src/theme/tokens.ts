// Brand tokens. Values mirror the web app's CSS variables in
// src/app/globals.css; tokens.test.ts fails if they drift.
export const colors = {
  paper: "#f6efe0",
  paperDeep: "#ede2c8",
  ink: "#241c12",
  muted: "#5d5142",
  accent: "#96271a",
  accentSoft: "#b2543f",
  gold: "#b9872c",
  rule: "#d9cbab",
} as const;

export type ColorName = keyof typeof colors;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const type = {
  kicker: { fontSize: 11, letterSpacing: 2, textTransform: "uppercase" as const },
  body: 17,
  title: 24,
  display: 30,
} as const;

export const fontFamilies = {
  ui: "NotoSansEthiopic_400Regular",
  uiMedium: "NotoSansEthiopic_500Medium",
  // Latin pair (web: Inter / Source Serif 4). The Ethiopic faces carry their
  // own Latin glyphs, but those are an afterthought; Latin text uses these.
  latinSans: "Inter_400Regular",
  latinSansMedium: "Inter_500Medium",
  latinSerif: "SourceSerif4_400Regular",
  latinSerifBold: "SourceSerif4_700Bold",
  menbere: "Menbere-Regular",
  menbereBold: "Menbere-Bold",
  sadiss: "Sadiss",
  brana: "Brana",
} as const;

export type ReaderFont = "menbere" | "sadiss" | "brana";

type SectionColorToken = "accent" | "gold" | "ink" | "muted";

export function colorForToken(token: SectionColorToken | null): string | undefined {
  return token ? colors[token] : undefined;
}
