import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ApiError } from "@/api/client";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

type Props = { error: unknown; onRetry?: () => void };

export function errorMessageKey(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return "search.busy";
    if (error.code === "network") return "search.offline";
    if (error.status === 404) return "common.notFound";
  }
  return "common.error";
}

export function ErrorState({ error, onRetry }: Props) {
  const { t } = useTranslation();
  const key = errorMessageKey(error);
  return (
    <View style={styles.box}>
      <Text style={styles.msg}>{t(key)}</Text>
      {onRetry && key !== "common.notFound" ? (
        <Pressable onPress={onRetry} accessibilityRole="button" style={styles.btn}>
          <Text style={styles.btnText}>{t("common.retry")}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space.xl, alignItems: "center", gap: space.md },
  msg: {
    fontFamily: fontFamilies.ui,
    fontSize: type.body,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 24,
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.rule,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  btnText: { fontFamily: fontFamilies.uiMedium, color: colors.accent, fontSize: 14 },
});
