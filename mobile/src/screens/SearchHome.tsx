import { router } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { Kicker } from "@/components/Kicker";
import { Rule } from "@/components/Rule";
import { SongRow } from "@/components/SongRow";
import { useFavorites } from "@/store/favorites";
import { useRecents } from "@/store/recents";
import { colors, fontFamilies, space } from "@/theme/tokens";

const RECENTS_SHOWN = 10;
const FAVORITES_SHOWN = 5;

/** Under an empty search box: the songs you keep coming back to. */
export function SearchHome() {
  const { t } = useTranslation();
  // Select stable references; derive arrays with useMemo (a selector returning
  // a fresh array every call makes zustand re-render forever).
  const recentItems = useRecents((s) => s.items);
  const favOrder = useFavorites((s) => s.order);
  const favItems = useFavorites((s) => s.items);
  const recents = useMemo(() => recentItems.slice(0, RECENTS_SHOWN), [recentItems]);
  const favorites = useMemo(
    () => favOrder.map((slug) => favItems[slug]).filter(Boolean),
    [favOrder, favItems],
  );

  if (recents.length === 0 && favorites.length === 0) {
    return <EmptyState text={t("library.empty")} />;
  }

  const open = (slug: string) => router.push(`/songs/${slug}`);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" testID="search-home">
      {recents.length > 0 ? (
        <View>
          <Kicker>{t("search.recent")}</Kicker>
          {recents.map((song, i) => (
            <View key={song.slug}>
              {i > 0 ? <Rule /> : null}
              <SongRow song={song} onPress={(s) => open(s.slug)} />
            </View>
          ))}
        </View>
      ) : null}
      {favorites.length > 0 ? (
        <View>
          <View style={styles.kickerRow}>
            <Kicker style={styles.kickerFlex}>{t("search.favorites")}</Kicker>
            <Pressable onPress={() => router.push("/library")} accessibilityRole="link" style={styles.seeAll}>
              <Text style={styles.seeAllText}>{t("search.seeAll")}</Text>
            </Pressable>
          </View>
          {favorites.slice(0, FAVORITES_SHOWN).map((song, i) => (
            <View key={song.slug}>
              {i > 0 ? <Rule /> : null}
              <SongRow song={song} onPress={(s) => open(s.slug)} />
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kickerRow: { flexDirection: "row", alignItems: "flex-end" },
  kickerFlex: { flex: 1 },
  seeAll: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  seeAllText: { fontFamily: fontFamilies.uiMedium, fontSize: 12, color: colors.accent },
});
