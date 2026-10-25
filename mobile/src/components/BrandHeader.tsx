import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, fontFamilies, space } from "@/theme/tokens";

/** The web's dark masthead: wordmark, tagline, and the woven tilet band. */
export function BrandHeader() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View>
      <View style={[styles.band, { paddingTop: insets.top + space.sm }]}>
        <Text style={styles.wordmark}>{t("web:nav.siteTitle")}</Text>
        <Text style={styles.tagline}>{t("web:nav.tagline")}</Text>
      </View>
      <TeletBand />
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
  band: { backgroundColor: "#2a1e14", paddingHorizontal: space.lg, paddingBottom: space.md },
  wordmark: { fontFamily: fontFamilies.menbereBold, fontSize: 30, color: colors.paper, letterSpacing: -0.5 },
  tagline: { fontFamily: fontFamilies.ui, fontSize: 11, letterSpacing: 2, color: colors.gold, marginTop: 2 },
  telet: { height: 6, flexDirection: "row", overflow: "hidden", backgroundColor: colors.ink },
});
