import type { SongSummary } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

type Props = {
  song: SongSummary;
  onPress: (song: SongSummary) => void;
  /** 1-based position shown in the accent gutter (web's numbered lists). */
  index?: number;
  /** Track number prefix (album pages). */
  showTrackNo?: boolean;
  showLanguage?: boolean;
  showArtist?: boolean;
};

/** The web's SongRow: bold Ge'ez title, Latin beside it, badges, artist on the right. */
export function SongRow({ song, onPress, index, showTrackNo, showLanguage = true, showArtist = true }: Props) {
  const { t } = useTranslation();
  const rf = useReaderFont();
  const gutter = showTrackNo && song.trackNo != null ? `${song.trackNo}.` : index !== undefined ? String(index) : null;
  return (
    <Pressable
      onPress={() => onPress(song)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      {gutter !== null ? (
        <Text style={[styles.gutter, { fontFamily: rf.regular }]} testID="row-index">
          {gutter}
        </Text>
      ) : null}
      <View style={styles.main}>
        <View style={styles.titleLine}>
          <Text style={[styles.title, { fontFamily: rf.bold }]}>{song.title}</Text>
          {song.titleLatin ? <Text style={styles.latin}>{song.titleLatin}</Text> : null}
          {showLanguage ? <Text style={styles.badge}>{song.language.name}</Text> : null}
          {!song.lyricsVisible ? <Text style={[styles.badge, styles.badgeGold]}>{t("web:badges.noLyrics")}</Text> : null}
        </View>
      </View>
      {showArtist ? (
        <Text style={styles.artist} numberOfLines={1}>
          {song.artist.name}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.md },
  pressed: { backgroundColor: colors.paperDeep },
  gutter: { width: 18, textAlign: "right", fontFamily: fontFamilies.menbere, fontSize: 13, color: "rgba(150,39,26,0.7)", paddingTop: 4 },
  main: { flex: 1 },
  titleLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: space.sm },
  title: { fontFamily: fontFamilies.menbereBold, fontSize: 18, color: colors.ink, lineHeight: 26 },
  latin: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted },
  badge: {
    fontFamily: fontFamilies.ui,
    fontSize: 10,
    color: colors.muted,
    borderWidth: 1,
    borderColor: "rgba(36,28,18,0.4)",
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  badgeGold: { color: colors.gold, borderColor: colors.gold },
  artist: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted, maxWidth: "38%", paddingTop: 5, textAlign: "right" },
});
