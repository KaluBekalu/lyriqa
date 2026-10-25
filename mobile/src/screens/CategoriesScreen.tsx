import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { listCategoryGroups } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ErrorState } from "@/components/ErrorState";
import { ListScreen } from "@/components/ListScreen";
import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

/** The web /categories page: grouped, boxed theme cards with hard shadows. */
export function CategoriesScreen() {
  const { t } = useTranslation();
  const rf = useReaderFont();
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });

  return (
    <ListScreen title={t("web:categoriesPage.heading")} subtitle={t("web:categoriesPage.subtitleGrouped")}>
      {groups.error ? (
        <ErrorState error={groups.error} onRetry={() => groups.refetch()} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {(groups.data ?? [])
            .filter((g) => g.categories.length > 0)
            .map((g) => (
              <View key={g.slug} style={styles.group}>
                <Text style={[styles.groupName, { fontFamily: rf.bold }]}>{g.name}</Text>
                <Text style={styles.groupLatin}>{g.nameLatin}</Text>
                <View style={styles.grid}>
                  {g.categories.map((c) => (
                    <Pressable
                      key={c.slug}
                      onPress={() => router.push(`/categories/${c.slug}`)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                    >
                      <Text style={[styles.cardName, { fontFamily: rf.bold }]}>{c.name}</Text>
                      <Text style={styles.cardLatin}>{c.nameLatin}</Text>
                      <Text style={styles.cardCount}>{t("web:categoriesPage.songCount", { count: c.songCount })}</Text>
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

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.xxl * 2, gap: space.xl },
  group: { gap: 2 },
  groupName: { fontFamily: fontFamilies.menbereBold, fontSize: 20, color: colors.ink },
  groupLatin: { fontFamily: fontFamilies.ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: colors.muted, marginBottom: space.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  card: {
    width: "47%",
    flexGrow: 1,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    padding: space.md,
    // hard offset shadow, as on the web cards
    shadowColor: colors.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    marginRight: 4,
    marginBottom: 4,
  },
  cardPressed: { backgroundColor: colors.paperDeep },
  cardName: { fontFamily: fontFamilies.menbereBold, fontSize: 22, color: colors.ink },
  cardLatin: { fontFamily: fontFamilies.ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: colors.muted, marginTop: 2 },
  cardCount: { fontFamily: fontFamilies.ui, fontSize: 12, color: colors.muted, marginTop: space.md },
});
