import { coverColors } from "@lyriqa/core";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/styles";

/** Square tile with the first letter in a deterministic palette ink (web's artist/album initials). */
export function InitialTile({ slug, name, size = 36, testID }: { slug: string; name: string; size?: number; testID?: string }) {
  const t = useTheme();
  const { bg, fg } = coverColors(slug);
  return (
    <View testID={testID} style={[local.tile, { width: size, height: size, backgroundColor: bg, borderColor: t.colors.ink }]}>
      <Text style={{ fontFamily: t.serifBold, color: fg, fontSize: size * 0.5 }}>{name.slice(0, 1)}</Text>
    </View>
  );
}

const local = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
});
