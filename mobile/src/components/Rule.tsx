import { StyleSheet, View } from "react-native";

import { colors, space } from "@/theme/tokens";

/** 1px hairline divider — the web's `border-rule`. */
export function Rule({ inset = space.lg }: { inset?: number }) {
  return <View style={[styles.rule, { marginHorizontal: inset }]} />;
}

const styles = StyleSheet.create({
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.rule },
});
