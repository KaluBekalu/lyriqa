import type { PropsWithChildren, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { space, useTheme } from "@/theme/styles";

import { BackRow } from "./BackRow";
import { ScriptText } from "./ScriptText";
import { SearchField } from "./SearchField";

type Props = PropsWithChildren<{
  title: string;
  /** Right-aligned result count ("3099 songs"). */
  count?: string;
  subtitle?: string;
  filter?: { value: string; onChangeText: (v: string) => void; placeholder: string };
  /** Toggles/chips rendered between the filter box and the list. */
  controls?: ReactNode;
}>;

/** Detail-style list page: back row, serif title + count, optional filter and controls, then the list. */
export function ListScreen({ title, count, subtitle, filter, controls, children }: Props) {
  const t = useTheme();
  return (
    <View style={t.layout.screen}>
      <BackRow />
      <View style={local.head}>
        <ScriptText kind="serifBold" style={t.text.pageTitle}>{title}</ScriptText>
        {count ? <Text style={t.text.meta}>{count}</Text> : null}
      </View>
      {subtitle ? <Text style={[t.text.meta, local.subtitle]}>{subtitle}</Text> : null}
      {filter ? (
        <View style={local.filter}>
          <SearchField value={filter.value} onChangeText={filter.onChangeText} placeholder={filter.placeholder} />
        </View>
      ) : null}
      {controls}
      <View style={local.body}>{children}</View>
    </View>
  );
}

const local = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: space.lg, paddingBottom: space.sm },
  subtitle: { fontSize: 14, paddingHorizontal: space.lg, paddingBottom: space.md, marginTop: -space.xs },
  filter: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  body: { flex: 1 },
});
