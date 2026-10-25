import { StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

export default function SearchTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ሊሪቃ</Text>
      <Text style={styles.sub}>Lyriqa</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    padding: space.lg,
  },
  title: { fontSize: type.display, color: colors.ink, fontFamily: fontFamilies.menbere },
  sub: { fontSize: type.body, color: colors.muted, marginTop: space.sm, fontFamily: fontFamilies.ui },
});
