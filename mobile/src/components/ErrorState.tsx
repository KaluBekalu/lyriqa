import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { ApiError } from "@/api/client";
import { useTheme } from "@/theme/styles";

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
  const t = useTheme();
  const { t: tr } = useTranslation();
  const key = errorMessageKey(error);
  return (
    <View style={t.layout.centered}>
      <Text style={[t.text.bodyMuted, { textAlign: "center" }]}>{tr(key)}</Text>
      {onRetry && key !== "common.notFound" ? (
        <Pressable onPress={onRetry} accessibilityRole="button" style={t.control.outline}>
          <Text style={t.text.link}>{tr("common.retry")}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
