import type { PropsWithChildren } from "react";
import { StyleSheet, Text, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

type Props = PropsWithChildren<{
  title?: string;
  /** Pad the top for the status bar (tab roots). Detail screens draw their own BackRow. */
  padTop?: boolean;
  testID?: string;
  style?: ViewProps["style"];
}>;

export function Screen({ title, padTop = true, testID, style, children }: Props) {
  const insets = useSafeAreaInsets();
  const rf = useReaderFont();
  return (
    <View
      testID={testID}
      style={[styles.root, { paddingTop: padTop ? insets.top + space.md : 0 }, style]}
    >
      {title ? <Text style={[styles.title, { fontFamily: rf.bold }]}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  title: {
    fontFamily: fontFamilies.menbere,
    fontSize: type.title,
    color: colors.ink,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
});
