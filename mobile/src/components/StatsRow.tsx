import type { Stats } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

export function formatCount(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The three big red numbers under the web hero. */
export function StatsRow({ stats }: { stats: Stats }) {
  const { t } = useTranslation();
  const rf = useReaderFont();
  const cells = [
    [stats.songs, t("web:home.statsSongs")],
    [stats.artists, t("web:home.statsArtists")],
    [stats.albums, t("web:home.statsAlbums")],
  ] as const;
  return (
    <View style={styles.row}>
      {cells.map(([n, label], i) => (
        <View key={label} style={[styles.cell, i > 0 && styles.divider]}>
          <Text style={[styles.number, { fontFamily: rf.bold }]}>{formatCount(n)}</Text>
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: space.lg, marginTop: space.xl },
  cell: { flex: 1, alignItems: "center", paddingVertical: space.sm },
  divider: { borderLeftWidth: 1.5, borderLeftColor: "rgba(36,28,18,0.2)" },
  number: { fontFamily: fontFamilies.menbereBold, fontSize: 30, color: colors.accent },
  label: { fontFamily: fontFamilies.ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: colors.muted, marginTop: 2 },
});
