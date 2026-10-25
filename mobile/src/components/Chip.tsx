import { Pressable, StyleSheet, Text } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

/** Thin-ruled tag, like the web's category badges. */
export function Chip({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.chip} accessibilityRole={onPress ? "button" : undefined}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderColor: colors.rule,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
  },
  text: { fontFamily: fontFamilies.ui, fontSize: 12, color: colors.muted },
});
