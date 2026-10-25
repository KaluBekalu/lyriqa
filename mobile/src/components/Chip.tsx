import { Pressable, Text } from "react-native";

import { useTheme } from "@/theme/styles";

/** Thin-ruled tag, like the web's category chips; `count` renders faint after the label. */
export function Chip({ label, count, onPress }: { label: string; count?: number; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={t.control.chip} accessibilityRole={onPress ? "button" : undefined}>
      <Text style={t.control.chipText}>{label}</Text>
      {count !== undefined ? <Text style={t.text.small}>{count}</Text> : null}
    </Pressable>
  );
}
