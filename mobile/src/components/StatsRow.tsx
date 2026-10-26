import type { Stats } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

export function formatCount(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Big red numbers divided by hairlines. `start` packs them left (artist and album heads). */
export function StatStrip({ cells, align = "center" }: { cells: { value: number; label: string }[]; align?: "center" | "start" }) {
  const t = useTheme();
  const centered = align === "center";
  return (
    <View style={local.row}>
      {cells.map(({ value, label }, i) => (
        <View
          key={label}
          style={[
            centered ? local.cell : i === 0 ? local.cellFirst : local.cellStart,
            i > 0 && { borderLeftWidth: 1.5, borderLeftColor: t.colors.rule },
          ]}
        >
          <Text style={t.text.stat}>{formatCount(value)}</Text>
          <Text style={t.text.kickerSmall}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

/** The three big red numbers under the web hero. */
export function StatsRow({ stats }: { stats: Stats }) {
  const { t: tr } = useTranslation();
  return (
    <StatStrip
      cells={[
        { value: stats.songs, label: tr("web:home.statsSongs") },
        { value: stats.artists, label: tr("web:home.statsArtists") },
        { value: stats.albums, label: tr("web:home.statsAlbums") },
      ]}
    />
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: space.lg, marginTop: space.xl },
  cell: { flex: 1, alignItems: "center", paddingVertical: space.sm, gap: 2 },
  cellFirst: { paddingRight: space.lg, paddingVertical: space.sm, gap: 2 },
  cellStart: { paddingHorizontal: space.lg, paddingVertical: space.sm, gap: 2 },
});
