import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

import { ScriptText } from "./ScriptText";

/**
 * Album / artist head: a compact tile beside the kicker and title, then the
 * short accent bar. The tile stays small so the tracklist starts above the fold.
 */
export function DetailHero({ tile, kicker, title, sub }: { tile: ReactNode; kicker: string; title: string; sub?: string | null }) {
  const t = useTheme();
  return (
    <View style={local.wrap}>
      <View style={local.row}>
        {tile}
        <View style={local.text}>
          <Text style={t.text.kicker}>{kicker}</Text>
          <ScriptText kind="serifBold" style={[t.text.pageTitle, local.title]} maxFontSizeMultiplier={1.4}>
            {title}
          </ScriptText>
          {sub && sub !== title ? <ScriptText kind="serif" style={t.text.serifMuted}>{sub}</ScriptText> : null}
        </View>
      </View>
      <View style={[local.bar, { backgroundColor: t.colors.accent }]} />
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { paddingHorizontal: space.lg, paddingTop: space.sm },
  row: { flexDirection: "row", alignItems: "flex-end", gap: space.lg },
  text: { flex: 1, minWidth: 0 },
  title: { marginTop: space.xs, fontSize: 26, lineHeight: 34 },
  bar: { height: 3, width: 96, marginTop: space.lg },
});
