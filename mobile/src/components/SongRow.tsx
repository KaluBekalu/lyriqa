import type { SongSummary } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

type Props = {
  song: SongSummary;
  onPress: (song: SongSummary) => void;
  /** Show the track number before the title (album pages). */
  showTrackNo?: boolean;
};

export function SongRow({ song, onPress, showTrackNo }: Props) {
  const { t } = useTranslation();
  const subtitle = [song.titleLatin, song.artist.name].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => onPress(song)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      {showTrackNo && song.trackNo != null ? (
        <Text style={styles.trackNo}>{song.trackNo}.</Text>
      ) : null}
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {subtitle}
        </Text>
        {!song.lyricsVisible ? <Text style={styles.badge}>{t("song.lyricsUnavailable")}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    gap: space.md,
  },
  pressed: { backgroundColor: colors.paperDeep },
  trackNo: {
    fontFamily: fontFamilies.ui,
    fontSize: type.body,
    color: colors.muted,
    width: 28,
    textAlign: "right",
    paddingTop: 2,
  },
  text: { flex: 1 },
  title: { fontFamily: fontFamilies.menbere, fontSize: 19, color: colors.ink, lineHeight: 26 },
  sub: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted, marginTop: 2 },
  badge: {
    fontFamily: fontFamilies.uiMedium,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.gold,
    marginTop: space.xs,
  },
});
