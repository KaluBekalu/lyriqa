import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { resolveLocale } from "@/i18n";
import { useSettings } from "@/store/settings";
import { brand, space, useTheme } from "@/theme/styles";
import { fontFamilies } from "@/theme/tokens";

import { FontMenu } from "./FontMenu";
import { ScriptText } from "./ScriptText";

/** The web's dark masthead: wordmark + tagline, utilities on the right, and the woven tilet band. Brand inks, in both modes. */
export function BrandHeader({ onSearch }: { onSearch?: () => void }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const insets = useSafeAreaInsets();
  const [fontMenu, setFontMenu] = useState(false);
  const locale = useSettings((s) => s.locale);
  const set = useSettings((s) => s.set);
  const other = resolveLocale(locale) === "am" ? "en" : "am";

  return (
    <View>
      <View style={[local.band, { paddingTop: insets.top + space.sm }]}>
        <View style={local.brand}>
          <ScriptText kind="serifBold" style={local.wordmark}>{tr("web:nav.siteTitle")}</ScriptText>
          <ScriptText kind="ui" style={local.tagline}>{tr("web:nav.tagline")}</ScriptText>
        </View>
        <View style={local.utils}>
          {onSearch ? (
            <Pressable onPress={onSearch} accessibilityRole="button" accessibilityLabel={tr("tabs.search")} testID="masthead-search" style={local.util}>
              <Ionicons name="search" size={16} color={brand.paper} />
            </Pressable>
          ) : null}
          <Pressable onPress={() => setFontMenu(true)} accessibilityRole="button" accessibilityLabel={tr("reader.font")} style={local.util}>
            <Text style={[local.utilText, { fontFamily: t.uiMedium }]}>
              ፊደል <Text style={[local.utilSub, { fontFamily: fontFamilies.latinSans }]}>Aa</Text>
            </Text>
          </Pressable>
          <Pressable onPress={() => set({ locale: other })} accessibilityRole="button" accessibilityLabel={tr("settings.language")} style={local.util}>
            <ScriptText kind="uiMedium" style={local.utilText}>{other === "am" ? "አማ" : "EN"}</ScriptText>
          </Pressable>
        </View>
      </View>
      <TeletBand />
      <FontMenu visible={fontMenu} onClose={() => setFontMenu(false)} />
    </View>
  );
}

const SEGMENT = [
  { color: brand.red, w: 28 },
  { color: brand.ink, w: 6 },
  { color: brand.gold, w: 28 },
  { color: brand.ink, w: 6 },
  { color: brand.green, w: 28 },
  { color: brand.ink, w: 6 },
];
const REPEATS = 10; // enough for any phone width; overflow is clipped

/** `.band-telet`: repeating red / gold / green blocks separated by ink ticks. */
export function TeletBand() {
  return (
    <View style={local.telet} testID="band-telet">
      {Array.from({ length: REPEATS }).flatMap((_, r) =>
        SEGMENT.map((s, i) => <View key={`${r}-${i}`} style={{ width: s.w, backgroundColor: s.color }} />),
      )}
    </View>
  );
}

// Brand colours are deliberately fixed here rather than themed.
const local = StyleSheet.create({
  band: {
    backgroundColor: brand.band,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: space.md,
  },
  brand: { flexShrink: 1 },
  wordmark: { fontSize: 30, color: brand.paper, letterSpacing: -0.5 },
  tagline: { fontSize: 11, letterSpacing: 2, color: brand.gold, marginTop: 2 },
  utils: { flexDirection: "row", gap: space.sm, paddingBottom: 6 },
  util: { borderWidth: 1, borderColor: "rgba(246,239,224,0.35)", paddingHorizontal: space.sm, height: 30, minWidth: 34, alignItems: "center", justifyContent: "center" },
  utilText: { fontSize: 12, color: brand.paper, letterSpacing: 1 },
  utilSub: { fontSize: 11, color: "rgba(246,239,224,0.8)", letterSpacing: 0 },
  telet: { height: 6, flexDirection: "row", overflow: "hidden", backgroundColor: brand.ink },
});
