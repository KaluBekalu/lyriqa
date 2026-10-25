import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { ReaderFont } from "@/theme/tokens";

import { asyncJsonStorage } from "./storage";

export type Locale = "system" | "am" | "en";
export type ThemeSetting = "system" | "light" | "dark";

export type Settings = {
  locale: Locale;
  theme: ThemeSetting;
  font: ReaderFont;
  textScale: number;
  keepAwake: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  locale: "system",
  theme: "system",
  font: "menbere",
  textScale: 1,
  keepAwake: true,
};

export const TEXT_SCALE = { min: 0.85, max: 1.6, step: 0.1 } as const;

type SettingsStore = Settings & {
  set: (patch: Partial<Settings>) => void;
  bumpTextScale: (dir: 1 | -1) => void;
};

const clamp = (n: number) => Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, n));

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (patch) => set(patch),
      bumpTextScale: (dir) =>
        set((s) => ({ textScale: clamp(Math.round((s.textScale + dir * TEXT_SCALE.step) * 100) / 100) })),
    }),
    {
      name: "lyriqa-settings",
      storage: asyncJsonStorage(),
      // Older persisted state lacks `theme`; fill it rather than leaving undefined.
      merge: (persisted, current) => ({ ...current, ...DEFAULT_SETTINGS, ...(persisted as Partial<Settings>) }),
    },
  ),
);
