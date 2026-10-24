/**
 * Canonical site identity used by metadata, sitemap, robots and JSON-LD.
 * NEXT_PUBLIC_SITE_URL overrides the default (set it on preview deploys if
 * you want previews to self-reference); production falls back to the
 * custom domain, never to the *.vercel.app alias.
 */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://lyriqa.tibeblabs.com";

export const SITE_URL = raw.replace(/\/+$/, "");
export const SITE_NAME = "Lyriqa";
/** Brand tagline in Ge'ez script; matches the root <title>. */
export const SITE_TAGLINE = "የመዝሙር ግጥሞች";
export const SITE_DESCRIPTION =
  "የመዝሙር ግጥሞች ቤተ መዝገብ — a community library of mezmur lyrics in Amharic, Tigrinya, and Afaan Oromoo.";

export function absUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Collapse a lyrics body into a one-paragraph meta description. Strips
 * blank lines, joins with " / " and truncates on a word boundary so the
 * snippet Google shows is the opening of the song, not boilerplate.
 */
export function lyricsExcerpt(body: string, max = 155): string {
  const lines = body
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const joined = lines.join(" / ");
  if (joined.length <= max) return joined;
  const cut = joined.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}
