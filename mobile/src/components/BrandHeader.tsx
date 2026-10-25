import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { resolveLocale } from "@/i18n";
import { useSettings } from "@/store/settings";
import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

import { FontMenu } from "./FontMenu";

const BAND = "#2a1e14";

/** The web's dark masthead: wordmark + tagline, utilities on the right, and the woven tilet band. */
export function BrandHeader({ onSearch }: { onSearch?: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [fontMenu, setFontMenu] = useState(false);
  const locale = useSettings((s) => s.locale);
  const set = useSettings((s) => s.set);
  const current = resolveLocale(locale);
  const other = current === "am" ? "en" : "am";
  const rf = useReaderFont();

  return (
    <View>
      <View style={[styles.band, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.brand}>
          <Text style={[styles.wordmark, { fontFamily: rf.bold }]}>{t("web:nav.siteTitle")}</Text>
          <Text style={styles.tagline}>{t("web:nav.tagline")}</Text>
        </View>
        <View style={styles.utils}>
          {onSearch ? (
            <Pressable
              onPress={onSearch}
              accessibilityRole="button"
              accessibilityLabel={t("tabs.search")}
              testID="masthead-search"
              style={styles.util}
            >
              <Ionicons name="search" size={16} color={colors.paper} />
            </Pressable>
          ) : null}
          <Pressable onPress={() => setFontMenu(true)} accessibilityRole="button" accessibilityLabel={t("reader.font")} style={styles.util}>
            <Text style={styles.utilText}>ፊደል <Text style={styles.utilSub}>Aa</Text></Text>
          </Pressable>
          <Pressable
            onPress={() => set({ locale: other })}
            accessibilityRole="button"
            accessibilityLabel={t("settings.language")}
            style={styles.util}
          >
            <Text style={styles.utilText}>{other === "am" ? "አማ" : "EN"}</Text>
          </Pressable>
        </View>
      </View>
      <TeletBand />
      <FontMenu visible={fontMenu} onClose={() => setFontMenu(false)} />
    </View>
  );
}

const SEGMENT = [
  { color: colors.accent, w: 28 },
  { color: colors.ink, w: 6 },
  { color: colors.gold, w: 28 },
  { color: colors.ink, w: 6 },
  { color: "#44603c", w: 28 },
  { color: colors.ink, w: 6 },
];
const REPEATS = 10; // enough for any phone width; overflow is clipped

/** `.band-telet`: repeating red / gold / green blocks separated by ink ticks. */
export function TeletBand() {
  return (
    <View style={styles.telet} testID="band-telet">
      {Array.from({ length: REPEATS }).flatMap((_, r) =>
        SEGMENT.map((s, i) => <View key={`${r}-${i}`} style={{ width: s.w, backgroundColor: s.color }} />),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    backgroundColor: BAND,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: space.md,
  },
  brand: { flexShrink: 1 },
  wordmark: { fontFamily: fontFamilies.menbereBold, fontSize: 30, color: colors.paper, letterSpacing: -0.5 },
  tagline: { fontFamily: fontFamilies.ui, fontSize: 11, letterSpacing: 2, color: colors.gold, marginTop: 2 },
  utils: { flexDirection: "row", gap: space.sm, paddingBottom: 6 },
  util: {
    borderWidth: 1,
    borderColor: "rgba(246,239,224,0.35)",
    paddingHorizontal: space.sm,
    height: 30,
    minWidth: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  utilText: { fontFamily: fontFamilies.uiMedium, fontSize: 12, color: colors.paper, letterSpacing: 1 },
  utilSub: { fontFamily: fontFamilies.ui, fontSize: 11, color: "rgba(246,239,224,0.8)", letterSpacing: 0 },
  telet: { height: 6, flexDirection: "row", overflow: "hidden", backgroundColor: colors.ink },
});
