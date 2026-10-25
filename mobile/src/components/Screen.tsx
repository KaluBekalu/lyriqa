import type { PropsWithChildren } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useTheme } from "@/theme/styles";

import { ScriptText } from "./ScriptText";

type Props = PropsWithChildren<{
  title?: string;
  /** Pad the top for the status bar (tab roots). Detail screens draw their own BackRow. */
  padTop?: boolean;
  testID?: string;
  style?: ViewProps["style"];
}>;

export function Screen({ title, padTop = true, testID, style, children }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View testID={testID} style={[t.layout.screen, { paddingTop: padTop ? insets.top + space.md : 0 }, style]}>
      {title ? <ScriptText kind="serifBold" style={[t.text.pageTitle, local.title]}>{title}</ScriptText> : null}
      {children}
    </View>
  );
}

const local = StyleSheet.create({
  title: { paddingHorizontal: space.lg, paddingBottom: space.md },
});
