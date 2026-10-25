import type { Stats } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

export function formatCount(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The three big red numbers under the web hero. */
export function StatsRow({ stats }: { stats: Stats }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const cells = [
    [stats.songs, tr("web:home.statsSongs")],
    [stats.artists, tr("web:home.statsArtists")],
    [stats.albums, tr("web:home.statsAlbums")],
  ] as const;
  return (
    <View style={local.row}>
      {cells.map(([n, label], i) => (
        <View key={label} style={[local.cell, i > 0 && { borderLeftWidth: 1.5, borderLeftColor: t.colors.rule }]}>
          <Text style={t.text.stat}>{formatCount(n)}</Text>
          <Text style={t.text.kickerSmall}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: space.lg, marginTop: space.xl },
  cell: { flex: 1, alignItems: "center", paddingVertical: space.sm, gap: 2 },
});
