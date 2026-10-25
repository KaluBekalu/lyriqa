import type { AlbumSummary } from "@lyriqa/core";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

type Props = { album: AlbumSummary; onPress: (album: AlbumSummary) => void };

export function AlbumRow({ album, onPress }: Props) {
  const sub = [album.titleLatin, album.artist.name, album.year].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => onPress(album)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {album.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {sub}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: space.lg, paddingVertical: space.md },
  pressed: { backgroundColor: colors.paperDeep },
  text: { flex: 1 },
  title: { fontFamily: fontFamilies.menbere, fontSize: 19, color: colors.ink, lineHeight: 26 },
  sub: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted, marginTop: 2 },
});
