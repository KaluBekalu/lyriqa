import type { PropsWithChildren, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

import { BackRow } from "./BackRow";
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
  const rf = useReaderFont();
  return (
    <View style={styles.root}>
      <BackRow />
      <View style={styles.head}>
        <Text style={[styles.title, { fontFamily: rf.bold }]}>{title}</Text>
        {count ? <Text style={styles.count}>{count}</Text> : null}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {filter ? (
        <View style={styles.filter}>
          <SearchField value={filter.value} onChangeText={filter.onChangeText} placeholder={filter.placeholder} />
        </View>
      ) : null}
      {controls}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: space.lg, paddingBottom: space.sm },
  title: { fontFamily: fontFamilies.menbereBold, fontSize: type.display, color: colors.ink },
  count: { fontFamily: fontFamilies.ui, fontSize: 13, color: colors.muted },
  subtitle: { fontFamily: fontFamilies.ui, fontSize: 14, color: colors.muted, paddingHorizontal: space.lg, paddingBottom: space.md, marginTop: -space.xs },
  filter: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  body: { flex: 1 },
});
