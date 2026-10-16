// Deterministic album-cover colors: each slug hashes to one of the
// manuscript palette inks so covers are colorful but stable.

const PALETTE = [
  { bg: "#96271a", fg: "#f6efe0" }, // red
  { bg: "#b9872c", fg: "#241c12" }, // gold
  { bg: "#44603c", fg: "#f6efe0" }, // green
  { bg: "#3c4c6e", fg: "#f6efe0" }, // indigo
  { bg: "#241c12", fg: "#b9872c" }, // ink/gold
] as const;

export function coverColors(slug: string) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
