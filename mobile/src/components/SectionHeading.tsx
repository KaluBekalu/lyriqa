import { StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

/** `※ Title  KICKER` over the manuscript double rule (2px ink + 1px accent). */
export function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  const t = useTheme();
  return (
    <View style={local.wrap}>
      <View style={local.row}>
        <Text style={t.text.ornament}>፨</Text>
        <Text style={t.text.sectionTitle}>{title}</Text>
        {sub ? <Text style={t.text.kickerSmall}>{sub}</Text> : null}
      </View>
      <View style={t.layout.ruleInk} />
      <View style={[t.layout.ruleAccent, local.accentGap]} />
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { marginHorizontal: space.lg, marginBottom: space.md },
  row: { flexDirection: "row", alignItems: "baseline", gap: space.sm, paddingBottom: space.sm },
  accentGap: { marginTop: 3 },
});
