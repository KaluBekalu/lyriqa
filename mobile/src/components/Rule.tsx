import { View } from "react-native";

import { space, useTheme } from "@/theme/styles";

/** 1px hairline divider — the web's `border-rule`. */
export function Rule({ inset = space.lg }: { inset?: number }) {
  const t = useTheme();
  return <View style={[t.layout.rule, { marginHorizontal: inset }]} />;
}
