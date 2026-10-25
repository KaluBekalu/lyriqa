import { useColorScheme } from "react-native";

import { useSettings } from "@/store/settings";

import { colors as light } from "./tokens";

export type Palette = { [K in keyof typeof light]: string };

/**
 * Night manuscript: dark ink paper, cream text, the same red/gold voice.
 * Accent and gold are lifted a step so they keep contrast on the dark ground.
 */
export const dark: Palette = {
  paper: "#1a1410",
  paperDeep: "#2a2118",
  ink: "#f1e8d6",
  muted: "#b5a78f",
  accent: "#e0604a",
  accentSoft: "#e9856f",
  gold: "#d6a64d",
  rule: "#3d3126",
};

export type ThemeSetting = "system" | "light" | "dark";
export type Scheme = "light" | "dark";

export function resolveScheme(setting: ThemeSetting, system: Scheme | null | undefined): Scheme {
  if (setting === "light" || setting === "dark") return setting;
  return system === "dark" ? "dark" : "light";
}

export function useScheme(): Scheme {
  const setting = useSettings((s) => s.theme);
  const system = useColorScheme();
  return resolveScheme(setting, system);
}

export function useColors(): Palette {
  return useScheme() === "dark" ? dark : light;
}
