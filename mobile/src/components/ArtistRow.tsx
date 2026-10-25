import type { ArtistSummary } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

import { InitialTile } from "./InitialTile";

type Props = {
  artist: ArtistSummary;
  onPress: (artist: ArtistSummary) => void;
  /** Home page variant: initial tile + song count only. */
  tile?: boolean;
};

/** The web's artist row: Ge'ez name, Latin beside, choir badge, counts on the right. */
export function ArtistRow({ artist, onPress, tile }: Props) {
  const { t } = useTranslation();
  const rf = useReaderFont();
  const counts = tile
    ? t("web:home.artistSongCount", { count: artist.songCount })
    : t("web:artistsPage.songAlbumCount", { songs: artist.songCount, albums: artist.albumCount });
  return (
    <Pressable
      onPress={() => onPress(artist)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      {tile ? <InitialTile slug={artist.slug} name={artist.name} testID={`tile-${artist.slug}`} /> : null}
      <View style={styles.main}>
        <View style={styles.nameLine}>
          <Text style={[styles.name, { fontFamily: rf.bold }]}>{artist.name}</Text>
          {!tile && artist.nameLatin !== artist.name ? <Text style={styles.latin}>{artist.nameLatin}</Text> : null}
          {!tile && artist.type === "CHOIR" ? <Text style={styles.badge}>{t("web:artistsPage.choirBadge")}</Text> : null}
        </View>
      </View>
      <Text style={styles.counts}>{counts}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.md },
  pressed: { backgroundColor: colors.paperDeep },
  main: { flex: 1 },
  nameLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: space.sm },
  name: { fontFamily: fontFamilies.menbereBold, fontSize: 18, color: colors.ink, lineHeight: 26 },
  latin: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted },
  badge: { fontFamily: fontFamilies.ui, fontSize: 10, color: colors.muted, borderWidth: 1, borderColor: "rgba(36,28,18,0.4)", paddingHorizontal: 5, paddingVertical: 1 },
  counts: { fontFamily: fontFamilies.ui, fontSize: 12, color: colors.muted, textAlign: "right" },
});
