import { coverColors } from "@lyriqa/core";
import { StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies } from "@/theme/tokens";

/** Square tile with the first letter in a deterministic palette ink (web's artist/album initials). */
export function InitialTile({ slug, name, size = 36, testID }: { slug: string; name: string; size?: number; testID?: string }) {
  const { bg, fg } = coverColors(slug);
  return (
    <View testID={testID} style={[styles.tile, { width: size, height: size, backgroundColor: bg }]}>
      <Text style={[styles.letter, { color: fg, fontSize: size * 0.5 }]}>{name.slice(0, 1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: colors.ink },
  letter: { fontFamily: fontFamilies.menbereBold },
});
