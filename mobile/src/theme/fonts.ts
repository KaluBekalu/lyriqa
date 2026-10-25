import {
  NotoSansEthiopic_400Regular,
  NotoSansEthiopic_500Medium,
} from "@expo-google-fonts/noto-sans-ethiopic";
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
  });
  return loaded;
}
