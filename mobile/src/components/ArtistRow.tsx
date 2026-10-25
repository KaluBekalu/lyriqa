import type { ArtistSummary } from "@lyriqa/core";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

type Props = { artist: ArtistSummary; onPress: (artist: ArtistSummary) => void };

export function ArtistRow({ artist, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(artist)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {artist.name}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {artist.nameLatin}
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
