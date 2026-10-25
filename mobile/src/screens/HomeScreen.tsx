import Ionicons from "@expo/vector-icons/Ionicons";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { listCategoryGroups, listLanguages, listSongs } from "@/api/catalog";
import { qk } from "@/api/keys";
import { Chip } from "@/components/Chip";
import { Rule } from "@/components/Rule";
import { Screen } from "@/components/Screen";
import { SearchField } from "@/components/SearchField";
import { SearchResults } from "@/components/SearchResults";
import { SongRow } from "@/components/SongRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearch } from "@/hooks/useSearch";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

const RECENT_LIMIT = 10;

/** The browse home: the website's front page, phone-sized. */
export function HomeScreen() {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const q = useDebouncedValue(text, 250);
  const searching = text.trim().length > 0;
  const search = useSearch(q);

  return (
    <Screen testID="home-screen">
      <View style={styles.hero}>
        {!searching ? (
          <>
            <Text style={styles.ornament}>፨ ፨ ፨</Text>
            <Text style={styles.title} maxFontSizeMultiplier={1.3}>
              {t("web:home.heroTitle1")} <Text style={styles.titleAccent}>{t("web:home.heroTitleAccent")}</Text>
            </Text>
            <Text style={styles.subtitle}>{t("web:home.heroSubtitle")}</Text>
          </>
        ) : null}
        <View style={styles.searchWrap}>
          <SearchField value={text} onChangeText={setText} placeholder={t("search.placeholder")} />
        </View>
      </View>
      {searching ? (
        <SearchResults
          data={search.isEnabled ? search.data : undefined}
          error={search.error}
          isFetching={search.isFetching}
          onRetry={() => search.refetch()}
        />
      ) : (
        <BrowseSections />
      )}
    </Screen>
  );
}

function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.headingTitle}>{title}</Text>
      {sub ? <Text style={styles.headingSub}>{sub}</Text> : null}
    </View>
  );
}

function EntryRow({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.entry, pressed && styles.pressed]}>
      <Ionicons name={icon} size={20} color={colors.accent} />
      <Text style={styles.entryLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={styles.linkBtn}>
      <Text style={styles.linkBtnText}>{label}</Text>
    </Pressable>
  );
}

function BrowseSections() {
  const { t } = useTranslation();
  const recent = useQuery({ queryKey: qk.songs({ limit: RECENT_LIMIT }), queryFn: () => listSongs({ limit: RECENT_LIMIT }) });
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });
  const languages = useQuery({ queryKey: qk.languages(), queryFn: listLanguages });

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sections}>
      <View>
        <EntryRow icon="person-outline" label={t("browse.singers")} onPress={() => router.push("/browse/artists?type=SINGER")} />
        <Rule />
        <EntryRow icon="people-outline" label={t("browse.choirs")} onPress={() => router.push("/browse/artists?type=CHOIR")} />
        <Rule />
        <EntryRow icon="disc-outline" label={t("browse.albums")} onPress={() => router.push("/browse/albums")} />
        <Rule />
      </View>

      <View>
        <SectionHeading title={t("web:home.recentTitle")} sub={t("web:home.recentSub")} />
        {(recent.data?.items ?? []).map((song, i) => (
          <View key={song.slug}>
            {i > 0 ? <Rule /> : null}
            <SongRow song={song} onPress={(s) => router.push(`/songs/${s.slug}`)} />
          </View>
        ))}
        <LinkButton label={t("web:home.viewAllSongs")} onPress={() => router.push("/browse/songs")} />
      </View>

      <View>
        <SectionHeading title={t("web:home.categoriesTitle")} sub={t("web:home.categoriesSub")} />
        <View style={styles.chips}>
          {(groups.data ?? []).flatMap((g) => g.categories).map((c) => (
            <Chip key={c.slug} label={c.name} onPress={() => router.push(`/categories/${c.slug}`)} />
          ))}
        </View>
      </View>

      <View>
        <SectionHeading title={t("browse.byLanguage")} />
        <View style={styles.chips}>
          {(languages.data ?? []).map((l) => (
            <Chip key={l.code} label={l.name} onPress={() => router.push(`/browse/songs?language=${l.code}`)} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: space.lg, paddingBottom: space.md },
  ornament: { fontFamily: fontFamilies.menbere, color: colors.accent, textAlign: "center", fontSize: 14, marginTop: space.sm },
  title: {
    fontFamily: fontFamilies.menbereBold,
    fontSize: 40,
    lineHeight: 50,
    color: colors.ink,
    textAlign: "center",
    marginTop: space.sm,
  },
  titleAccent: { color: colors.accent },
  subtitle: {
    fontFamily: fontFamilies.menbere,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
    marginTop: space.sm,
    marginHorizontal: space.md,
  },
  searchWrap: { marginTop: space.lg },
  sections: { gap: space.xl, paddingBottom: space.xxl * 2, paddingTop: space.sm },
  heading: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
    marginHorizontal: space.lg,
    paddingLeft: 0,
    marginBottom: space.xs,
  },
  headingTitle: { fontFamily: fontFamilies.menbereBold, fontSize: type.title, color: colors.ink },
  headingSub: { fontFamily: fontFamilies.ui, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: colors.muted },
  entry: { flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  pressed: { backgroundColor: colors.paperDeep },
  entryLabel: { flex: 1, fontFamily: fontFamilies.uiMedium, fontSize: type.body, color: colors.ink },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.sm },
  linkBtn: { alignSelf: "flex-start", marginHorizontal: space.lg, marginTop: space.md, borderWidth: 1.5, borderColor: colors.ink, paddingHorizontal: space.md, paddingVertical: space.sm },
  linkBtnText: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: colors.ink },
});
