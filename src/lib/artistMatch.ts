import { normalizeForSearch, skeleton } from "@/lib/translit";

export type PickerArtist = {
  id: string;
  slug: string;
  name: string;
  nameLatin: string;
  type: "SINGER" | "CHOIR";
};

type Keyed = PickerArtist & { norm: string; skel: string };

export function keyArtists(artists: PickerArtist[]): Keyed[] {
  return artists.map((a) => {
    const joined = `${a.name} ${a.nameLatin}`;
    return { ...a, norm: normalizeForSearch(joined), skel: skeleton(joined) };
  });
}

/**
 * Rank artists for a typed query in either script. Prefix hits come first,
 * then substring hits, then consonant-skeleton hits (forgiving of the vowel
 * spellings that vary between "Tesfaye" and "Tesfaie").
 */
export function matchArtists(keyed: Keyed[], query: string, limit = 8): PickerArtist[] {
  const q = normalizeForSearch(query);
  if (!q) return keyed.slice(0, limit);
  const qs = skeleton(query);
  const scored: { a: Keyed; score: number }[] = [];
  for (const a of keyed) {
    const words = a.norm.split(" ");
    let score = -1;
    if (a.norm.startsWith(q) || words.some((w) => w.startsWith(q))) score = 0;
    else if (a.norm.includes(q)) score = 1;
    else if (qs.length >= 2 && a.skel.includes(qs)) score = 2;
    if (score >= 0) scored.push({ a, score });
  }
  scored.sort((x, y) => x.score - y.score || x.a.nameLatin.localeCompare(y.a.nameLatin));
  return scored.slice(0, limit).map(({ a }) => a);
}

/** True when the query already names an existing artist (don't offer "create"). */
export function isExactArtist(keyed: Keyed[], query: string): boolean {
  const q = normalizeForSearch(query);
  return keyed.some((a) => normalizeForSearch(a.name) === q || normalizeForSearch(a.nameLatin) === q);
}
