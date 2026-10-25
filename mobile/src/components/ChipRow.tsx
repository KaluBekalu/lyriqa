import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

type Option<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  options: Option<K>[];
  value: K;
  onChange: (k: K) => void;
};

/** Horizontal row of the web's square filter pills; the active one is inverted (ink on ink). */
export function ChipRow<K extends string>({ options, value, onChange }: Props<K>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.chip, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flexGrow 0: a horizontal ScrollView in a column otherwise stretches to fill the screen.
  scroll: { flexGrow: 0 },
  row: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.sm, alignItems: "center" },
  chip: { borderWidth: 1.5, borderColor: colors.ink, paddingHorizontal: space.md, paddingVertical: space.xs, backgroundColor: colors.paper },
  active: { backgroundColor: colors.ink },
  label: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: colors.ink },
  activeLabel: { color: colors.paper },
});
