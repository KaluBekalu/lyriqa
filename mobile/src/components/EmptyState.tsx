import { StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.box}>
      <Text style={styles.msg}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space.xl, alignItems: "center" },
  msg: {
    fontFamily: fontFamilies.ui,
    fontSize: type.body,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 24,
  },
});
