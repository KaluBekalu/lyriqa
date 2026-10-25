import { Inter_400Regular, Inter_500Medium } from "@expo-google-fonts/inter";
import {
  NotoSansEthiopic_400Regular,
  NotoSansEthiopic_500Medium,
} from "@expo-google-fonts/noto-sans-ethiopic";
import { SourceSerif4_400Regular, SourceSerif4_700Bold } from "@expo-google-fonts/source-serif-4";
import { useFonts } from "expo-font";

import { useSettings } from "@/store/settings";

import { fontFamilies, type ReaderFont } from "./tokens";

/** Reader faces offered to the user, in the same order as the web's FontSetting. */
export const READER_FONTS: readonly { id: ReaderFont; label: string; sub: string }[] = [
  { id: "menbere", label: "መንበረ", sub: "Menbere" },
  { id: "sadiss", label: "ሳድስ", sub: "Sadiss" },
  { id: "brana", label: "ብራና", sub: "Brana" },
];

export function readerFontFamily(font: ReaderFont, bold = false): string {
  if (font === "menbere") return bold ? fontFamilies.menbereBold : fontFamilies.menbere;
  return fontFamilies[font];
}

const ETHIOPIC = /[\u1200-\u137f\u1380-\u139f\u2d80-\u2ddf\uab00-\uab2f]/;

/** True when the string has any Ge'ez-script character. */
export function hasEthiopic(text: string): boolean {
  return ETHIOPIC.test(text);
}

export type ScriptRun = { text: string; latin: boolean };

/**
 * Splits a string into Ge'ez and non-Ge'ez runs so each can take its own
 * face (RN has no unicode-range). Digits, punctuation and spaces go with the
 * Latin face, as on the web. Pure-Ethiopic strings come back as one run.
 */
export function scriptRuns(text: string): ScriptRun[] {
  const runs: ScriptRun[] = [];
  for (const ch of text) {
    const latin = !ETHIOPIC.test(ch);
    const last = runs[runs.length - 1];
    if (last && last.latin === latin) last.text += ch;
    else runs.push({ text: ch, latin });
  }
  return runs;
}

/**
 * The user's chosen serif face, for every serif element (titles, headings,
 * lyrics) — the web's `--reader-font` drives `--font-serif` the same way.
 */
export function useReaderFont(): { regular: string; bold: string } {
  const font = useSettings((s) => s.font);
  return { regular: readerFontFamily(font), bold: readerFontFamily(font, true) };
}

/** Loads every bundled face. Returns true once they are ready to render. */
export function useAppFonts(): boolean {
  const [loaded] = useFonts({
    [fontFamilies.menbere]: require("../../assets/fonts/Menbere-Regular.ttf"),
    [fontFamilies.menbereBold]: require("../../assets/fonts/Menbere-Bold.ttf"),
    [fontFamilies.sadiss]: require("../../assets/fonts/Sadiss.ttf"),
    [fontFamilies.brana]: require("../../assets/fonts/Brana.ttf"),
    NotoSansEthiopic_400Regular,
    NotoSansEthiopic_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    SourceSerif4_400Regular,
    SourceSerif4_700Bold,
  });
  return loaded;
}
