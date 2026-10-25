import { Pressable, StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

type Props<K extends string> = { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void };

/** A fixed row of filter pills (same look as ChipRow, no scrolling). */
export function SegmentedRow<K extends string>({ options, value, onChange }: Props<K>) {
  const t = useTheme();
  return (
    <View style={local.row}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[t.control.pill, active && t.control.pillActive]}
          >
            <Text style={[t.control.pillText, active && t.control.pillTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
});
