import { Pressable, StyleSheet, Text } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

/** Thin-ruled tag, like the web's category chips; `count` renders faint after the label. */
export function Chip({ label, count, onPress }: { label: string; count?: number; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.chip} accessibilityRole={onPress ? "button" : undefined}>
      <Text style={styles.text}>{label}</Text>
      {count !== undefined ? <Text style={styles.count}>{count}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.rule,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
  },
  text: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.ink },
  count: { fontFamily: fontFamilies.ui, fontSize: 11, color: colors.muted },
});
