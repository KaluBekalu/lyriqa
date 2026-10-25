import type { SongSummary } from "@lyriqa/core";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { asyncJsonStorage } from "./storage";

export const RECENTS_MAX = 50;

type RecentsStore = {
  items: SongSummary[];
  push: (song: SongSummary) => void;
  clear: () => void;
};

function toSummary(song: SongSummary): SongSummary {
  const { slug, title, titleLatin, lyricsVisible, trackNo, artist, album, language } = song;
  return { slug, title, titleLatin, lyricsVisible, trackNo, artist, album, language };
}

export const useRecents = create<RecentsStore>()(
  persist(
    (set) => ({
      items: [],
      push: (song) =>
        set((s) => ({
          items: [toSummary(song), ...s.items.filter((x) => x.slug !== song.slug)].slice(0, RECENTS_MAX),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "lyriqa-recents",
      storage: asyncJsonStorage(),
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
