import { Link } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

export default function NotFoundScreen() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("common.notFound")}</Text>
      <Link href="/" style={styles.link}>
        {t("common.back")}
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
  title: { fontFamily: fontFamilies.menbere, fontSize: type.title, color: colors.ink },
  link: { marginTop: space.lg, color: colors.accent, fontSize: type.body, fontFamily: fontFamilies.ui },
});
