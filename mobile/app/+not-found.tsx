import { Link } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { ScriptText } from "@/components/ScriptText";
import { space, useTheme } from "@/theme/styles";

export default function NotFoundScreen() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <View style={[t.layout.screen, local.center]}>
      <ScriptText kind="serifBold" style={t.text.pageTitle}>{tr("common.notFound")}</ScriptText>
      <Link href="/" style={[t.text.link, local.link]}>
        {tr("common.back")}
      </Link>
    </View>
  );
}

const local = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", padding: space.lg },
  link: { marginTop: space.lg, fontSize: 17 },
});
