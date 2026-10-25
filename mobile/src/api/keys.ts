import type { ArtistType } from "@lyriqa/core";

import type { ListSongsParams } from "./catalog";

/** Query keys. The first element is the resource kind; persistence rules key off it. */
export const qk = {
  song: (slug: string) => ["song", slug] as const,
  search: (q: string) => ["search", q] as const,
  songs: (filters: ListSongsParams) => ["songs", filters] as const,
  artists: (type?: ArtistType) => ["artists", type ?? "all"] as const,
  artist: (slug: string) => ["artist", slug] as const,
  albums: () => ["albums"] as const,
  album: (slug: string) => ["album", slug] as const,
  categories: () => ["categories"] as const,
  languages: () => ["languages"] as const,
};
