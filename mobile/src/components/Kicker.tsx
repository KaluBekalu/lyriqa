import { StyleSheet, Text, type TextProps } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

/** Small uppercase tracked label — the web's `.section-label` / kicker style. */
export function Kicker({ style, children, ...rest }: TextProps) {
  return (
    <Text style={[styles.kicker, style]} {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  kicker: {
    fontFamily: fontFamilies.uiMedium,
    fontSize: type.kicker.fontSize,
    letterSpacing: type.kicker.letterSpacing,
    textTransform: type.kicker.textTransform,
    color: colors.muted,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
});
