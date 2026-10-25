import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { space, useTheme } from "@/theme/styles";

type Option<K extends string> = { key: K; label: string };
type Props<K extends string> = { options: Option<K>[]; value: K; onChange: (k: K) => void };

/** Horizontal row of the web's square filter pills; the active one is inverted. */
export function ChipRow<K extends string>({ options, value, onChange }: Props<K>) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.scroll} contentContainerStyle={local.row} keyboardShouldPersistTaps="handled">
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
    </ScrollView>
  );
}

const local = StyleSheet.create({
  // flexGrow 0: a horizontal ScrollView in a column otherwise stretches to fill the screen.
  scroll: { flexGrow: 0 },
  row: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.sm, alignItems: "center" },
});
