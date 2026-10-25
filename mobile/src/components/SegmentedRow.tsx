import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space } from "@/theme/tokens";

type Props<K extends string> = { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void };

/** Thin-ruled segmented control, matching the web's filter pills. */
export function SegmentedRow<K extends string>({ options, value, onChange }: Props<K>) {
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.seg, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  seg: { borderWidth: 1, borderColor: colors.rule, paddingHorizontal: space.md, paddingVertical: space.xs },
  active: { borderColor: colors.accent, backgroundColor: colors.paperDeep },
  label: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: colors.muted },
  activeLabel: { color: colors.accent },
});
