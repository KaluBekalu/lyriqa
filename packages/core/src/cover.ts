// Deterministic cover/initial-tile colors: each slug hashes to one of the
// manuscript palette inks so tiles are colorful but stable across clients.

export const COVER_PALETTE = [
  { bg: "#96271a", fg: "#f6efe0" }, // red
  { bg: "#b9872c", fg: "#241c12" }, // gold
  { bg: "#44603c", fg: "#f6efe0" }, // green
  { bg: "#3c4c6e", fg: "#f6efe0" }, // indigo
  { bg: "#241c12", fg: "#b9872c" }, // ink/gold
] as const;

export type CoverColors = (typeof COVER_PALETTE)[number];

export function coverColors(slug: string): CoverColors {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return COVER_PALETTE[h % COVER_PALETTE.length];
}
