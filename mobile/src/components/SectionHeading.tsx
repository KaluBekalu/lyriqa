import { StyleSheet, Text, View } from "react-native";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

/** `※ Title  KICKER` over the manuscript double rule (2px ink + 1px accent). */
export function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  const rf = useReaderFont();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[styles.ornament, { fontFamily: rf.regular }]}>፨</Text>
        <Text style={[styles.title, { fontFamily: rf.bold }]}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <View style={styles.ruleInk} />
      <View style={styles.ruleAccent} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: space.lg, marginBottom: space.md },
  row: { flexDirection: "row", alignItems: "baseline", gap: space.sm, paddingBottom: space.sm },
  ornament: { color: colors.accent, fontSize: 14 },
  title: { fontSize: 22, color: colors.ink },
  sub: { fontFamily: fontFamilies.ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: colors.muted },
  ruleInk: { height: 2, backgroundColor: colors.ink },
  ruleAccent: { height: 1, backgroundColor: colors.accent, marginTop: 3 },
});
