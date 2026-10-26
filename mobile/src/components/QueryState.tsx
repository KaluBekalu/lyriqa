import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet } from "react-native";

import { ApiError } from "@/api/client";
import { space, useTheme } from "@/theme/styles";

import { ErrorState } from "./ErrorState";
import { ScriptText } from "./ScriptText";

type Query<T> = { data: T | undefined; error: Error | null; isPending: boolean; refetch: () => unknown };

/** Detail-screen states: spinner, "not found" for a 404, retryable error, else the body. */
export function QueryState<T>({ query, children }: { query: Query<T>; children: (data: T) => ReactNode }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const { data, error, isPending, refetch } = query;
  if (data) return <>{children(data)}</>;
  if (isPending) return <ActivityIndicator color={t.colors.accent} style={local.spinner} />;
  if (error instanceof ApiError && error.status === 404) {
    return <ScriptText kind="serifBold" style={[t.text.pageTitle, local.notFound]}>{tr("common.notFound")}</ScriptText>;
  }
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  return null;
}

const local = StyleSheet.create({
  spinner: { marginTop: space.xxl },
  notFound: { textAlign: "center", marginTop: space.xxl },
});
