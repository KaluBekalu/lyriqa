import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { listCategoryGroups } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ErrorState } from "@/components/ErrorState";
import { ListScreen } from "@/components/ListScreen";
import { ScriptText } from "@/components/ScriptText";
import { space, useTheme } from "@/theme/styles";

/** The web /categories page: grouped, boxed theme cards with hard shadows. */
export function CategoriesScreen() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });

  return (
    <ListScreen title={tr("web:categoriesPage.heading")} subtitle={tr("web:categoriesPage.subtitleGrouped")}>
      {groups.error ? (
        <ErrorState error={groups.error} onRetry={() => groups.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={local.scroll}>
          {(groups.data ?? [])
            .filter((g) => g.categories.length > 0)
            .map((g) => (
              <View key={g.slug}>
                <ScriptText kind="serifBold" style={t.text.sectionTitle}>{g.name}</ScriptText>
                <Text style={[t.text.kickerSmall, local.groupLatin]}>{g.nameLatin}</Text>
                <View style={local.grid}>
                  {g.categories.map((c) => (
                    <Pressable
                      key={c.slug}
                      onPress={() => router.push(`/categories/${c.slug}`)}
                      accessibilityRole="button"
                      style={({ pressed }) => [t.control.card, local.card, pressed && t.layout.rowPressed]}
                    >
                      <ScriptText kind="serifBold" style={t.text.sectionTitle}>{c.name}</ScriptText>
                      <Text style={t.text.kickerSmall}>{c.nameLatin}</Text>
                      <Text style={[t.text.small, local.count]}>{tr("web:categoriesPage.songCount", { count: c.songCount })}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
        </ScrollView>
      )}
    </ListScreen>
  );
}

const local = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.xxl * 2, gap: space.xl },
  groupLatin: { marginTop: 2, marginBottom: space.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  card: { width: "47%", flexGrow: 1, marginRight: 4, marginBottom: 4 },
  count: { marginTop: space.md },
});
