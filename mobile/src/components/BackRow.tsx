import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useTheme } from "@/theme/styles";

/** Thin header for detail screens: back chevron on the left, actions on the right. */
export function BackRow({ right }: { right?: ReactNode }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[local.row, { paddingTop: insets.top + space.xs }]}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        accessibilityRole="button"
        accessibilityLabel={tr("common.back")}
        hitSlop={8}
        style={local.back}
      >
        <Ionicons name="chevron-back" size={26} color={t.colors.accent} />
      </Pressable>
      <View style={local.right}>{right}</View>
    </View>
  );
}

const local = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: space.sm, paddingBottom: space.xs },
  back: { padding: space.xs },
  right: { flex: 1, flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: space.xs },
});
