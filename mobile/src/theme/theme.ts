import { useColorScheme } from "react-native";

import { useSettings } from "@/store/settings";

import { colors as light } from "./tokens";

export type Palette = { [K in keyof typeof light]: string };

/**
 * Night manuscript: dark ink paper, cream text, the same red/gold voice.
 * Accent and gold are lifted a step so they keep contrast on the dark ground.
 */
export const dark: Palette = {
  paper: "#120d0a",
  paperDeep: "#2e241a",
  ink: "#f8f1e2",
  muted: "#cdbfa6",
  accent: "#ef6d55",
  accentSoft: "#f28f78",
  gold: "#e6b65c",
  rule: "#4d3d2e",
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
