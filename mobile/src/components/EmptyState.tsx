import { Text, View } from "react-native";

import { useTheme } from "@/theme/styles";

export function EmptyState({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={t.layout.centered}>
      <Text style={[t.text.bodyMuted, { textAlign: "center" }]}>{text}</Text>
    </View>
  );
}
