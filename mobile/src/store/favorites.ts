import type { SongDetail } from "@lyriqa/core";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { asyncJsonStorage } from "./storage";

// Favorites pin the full song detail so they always open offline. They live
// outside the evictable query cache on purpose.
type FavoritesStore = {
  items: Record<string, SongDetail>;
  order: string[];
  toggle: (song: SongDetail) => void;
  refresh: (song: SongDetail) => void;
  has: (slug: string) => boolean;
  list: () => SongDetail[];
};

export const useFavorites = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      items: {},
      order: [],
      toggle: (song) =>
        set((s) => {
          if (s.items[song.slug]) {
            const { [song.slug]: _removed, ...items } = s.items;
            return { items, order: s.order.filter((x) => x !== song.slug) };
          }
          return { items: { ...s.items, [song.slug]: song }, order: [...s.order, song.slug] };
        }),
      refresh: (song) =>
        set((s) => (s.items[song.slug] ? { items: { ...s.items, [song.slug]: song } } : {})),
      has: (slug) => Boolean(get().items[slug]),
      list: () => get().order.map((slug) => get().items[slug]).filter(Boolean),
    }),
    {
      name: "lyriqa-favorites",
      storage: asyncJsonStorage(),
      partialize: (s) => ({ items: s.items, order: s.order }),
    },
  ),
);
