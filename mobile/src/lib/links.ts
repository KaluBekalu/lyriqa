export const WEB_ORIGIN = "https://lyriqa.tibeblabs.com";

export const songWebUrl = (slug: string) => `${WEB_ORIGIN}/songs/${encodeURIComponent(slug)}`;
export const artistWebUrl = (slug: string) => `${WEB_ORIGIN}/artists/${encodeURIComponent(slug)}`;
export const albumWebUrl = (slug: string) => `${WEB_ORIGIN}/albums/${encodeURIComponent(slug)}`;
/** The website's correction form, pre-filled for this song. */
export const correctionWebUrl = (slug: string) => `${WEB_ORIGIN}/contribute?song=${encodeURIComponent(slug)}`;
/** The website's correction form, pre-filled for this album. */
export const albumCorrectionWebUrl = (slug: string) => `${WEB_ORIGIN}/contribute?album=${encodeURIComponent(slug)}`;

/** Display form of a source URL: just the host, e.g. "wikimezmur.org". */
export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}
