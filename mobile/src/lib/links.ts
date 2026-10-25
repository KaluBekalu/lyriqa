export const WEB_ORIGIN = "https://lyriqa.tibeblabs.com";

export const songWebUrl = (slug: string) => `${WEB_ORIGIN}/songs/${encodeURIComponent(slug)}`;
export const artistWebUrl = (slug: string) => `${WEB_ORIGIN}/artists/${encodeURIComponent(slug)}`;
export const albumWebUrl = (slug: string) => `${WEB_ORIGIN}/albums/${encodeURIComponent(slug)}`;

/** Display form of a source URL: just the host, e.g. "wikimezmur.org". */
export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}
