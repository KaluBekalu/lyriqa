import { StyleSheet, Text, type TextProps } from "react-native";

import { space, useTheme } from "@/theme/styles";

/** Small uppercase tracked label — the web's `.section-label` / kicker style. */
export function Kicker({ style, children, ...rest }: TextProps) {
  const t = useTheme();
  return (
    <Text style={[t.text.kicker, local.pad, style]} {...rest}>
      {children}
    </Text>
  );
}

const local = StyleSheet.create({
  pad: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
});
