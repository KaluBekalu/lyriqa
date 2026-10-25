import type { AlbumSummary } from "@lyriqa/core";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/styles";

type Props = { album: AlbumSummary; onPress: (album: AlbumSummary) => void };

export function AlbumRow({ album, onPress }: Props) {
  const t = useTheme();
  const sub = [album.titleLatin, album.artist.name, album.year].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => onPress(album)}
      style={({ pressed }) => [t.layout.row, pressed && t.layout.rowPressed]}
      accessibilityRole="button"
    >
      <View style={local.main}>
        <Text style={t.text.itemTitle} numberOfLines={1}>
          {album.title}
        </Text>
        <Text style={t.text.latin} numberOfLines={1}>
          {sub}
        </Text>
      </View>
    </Pressable>
  );
}

const local = StyleSheet.create({ main: { flex: 1 } });
