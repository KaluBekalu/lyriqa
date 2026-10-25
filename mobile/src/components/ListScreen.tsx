import type { PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

import { BackRow } from "./BackRow";
import { SearchField } from "./SearchField";

type Props = PropsWithChildren<{
  title: string;
  filter?: { value: string; onChangeText: (v: string) => void; placeholder: string };
}>;

/** Detail-style list page: back row, serif title, optional filter box, then the list. */
export function ListScreen({ title, filter, children }: Props) {
  return (
    <View style={styles.root}>
      <BackRow />
      <Text style={styles.title}>{title}</Text>
      {filter ? (
        <View style={styles.filter}>
          <SearchField value={filter.value} onChangeText={filter.onChangeText} placeholder={filter.placeholder} />
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  title: { fontFamily: fontFamilies.menbereBold, fontSize: type.display, color: colors.ink, paddingHorizontal: space.lg, paddingBottom: space.sm },
  filter: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  body: { flex: 1 },
});
