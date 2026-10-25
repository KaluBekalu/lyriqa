import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { colors, space, type } from "@/theme/tokens";

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Not found</Text>
      <Link href="/" style={styles.link}>
        Back to search
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: space.lg,
    backgroundColor: colors.paper,
  },
  title: { fontSize: type.title, color: colors.ink },
  link: { marginTop: space.lg, color: colors.accent, fontSize: type.body },
});
