import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { getStats, listArtists, listCategoryGroups, listLanguages, listSongs } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ArtistRow } from "@/components/ArtistRow";
import { BrandHeader } from "@/components/BrandHeader";
import { Chip } from "@/components/Chip";
import { Rule } from "@/components/Rule";
import { SearchField } from "@/components/SearchField";
import { SearchResults } from "@/components/SearchResults";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { StatsRow } from "@/components/StatsRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearch } from "@/hooks/useSearch";
import { useReaderFont } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

const RECENT_LIMIT = 10;
const TOP_ARTISTS = 6;

/** The browse home: the website's front page, phone-sized. */
export function HomeScreen() {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const q = useDebouncedValue(text, 250);
  const searching = searchOpen || text.trim().length > 0;
  const search = useSearch(q);

  const closeSearch = () => {
    setText("");
    setSearchOpen(false);
  };

  return (
    <View style={styles.root} testID="home-screen">
      <BrandHeader onSearch={() => setSearchOpen(true)} />
      {searching ? (
        <View style={styles.searchOnly}>
          <View style={styles.searchBar}>
            <View style={styles.searchFieldWrap}>
              <SearchField value={text} onChangeText={setText} placeholder={t("web:search.placeholder")} autoFocus />
            </View>
            <Pressable onPress={closeSearch} accessibilityRole="button" accessibilityLabel={t("common.back")} hitSlop={8} style={styles.cancel}>
              <Text style={styles.cancelText}>{t("web:common.back")}</Text>
            </Pressable>
          </View>
          <SearchResults
            data={search.isEnabled ? search.data : undefined}
            error={search.error}
            isFetching={search.isFetching}
            onRetry={() => search.refetch()}
          />
        </View>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <Hero />
          <BrowseSections />
        </ScrollView>
      )}
    </View>
  );
}

function Hero() {
  const { t } = useTranslation();
  const rf = useReaderFont();
  const stats = useQuery({ queryKey: qk.stats(), queryFn: getStats });
  return (
    <View style={styles.hero}>
      <Text style={[styles.ornament, { fontFamily: rf.regular }]}>፨ ፨ ፨</Text>
      <Text style={[styles.title, { fontFamily: rf.bold }]} maxFontSizeMultiplier={1.3} testID="hero-title">
        {t("web:home.heroTitle1")} <Text style={styles.titleAccent}>{t("web:home.heroTitleAccent")}</Text>
      </Text>
      <Text style={[styles.subtitle, { fontFamily: rf.regular }]}>{t("web:home.heroSubtitle")}</Text>
      {stats.data ? <StatsRow stats={stats.data} /> : null}
    </View>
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
  const artists = useQuery({
    queryKey: qk.artists(undefined, "songs"),
    queryFn: () => listArtists({ sort: "songs", limit: TOP_ARTISTS }),
  });
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });
  const languages = useQuery({ queryKey: qk.languages(), queryFn: listLanguages });

  return (
    <View style={styles.sections}>
      <View>
        <SectionHeading title={t("web:home.recentTitle")} sub={t("web:home.recentSub")} />
        {(recent.data?.items ?? []).map((song, i) => (
          <View key={song.slug}>
            {i > 0 ? <Rule /> : null}
            <SongRow song={song} index={i + 1} onPress={(s) => router.push(`/songs/${s.slug}`)} />
          </View>
        ))}
        <LinkButton label={t("web:home.viewAllSongs")} onPress={() => router.push("/browse/songs")} />
      </View>

      <View>
        <SectionHeading title={t("web:home.artistsTitle")} sub={t("web:home.artistsSub")} />
        {(artists.data?.items ?? []).map((a, i) => (
          <View key={a.slug}>
            {i > 0 ? <Rule /> : null}
            <ArtistRow artist={a} tile onPress={(x) => router.push(`/artists/${x.slug}`)} />
          </View>
        ))}
        <View style={styles.entryRow}>
          <LinkButton label={t("web:home.viewAllArtists")} onPress={() => router.push("/browse/artists")} />
          <LinkButton label={t("browse.singers")} onPress={() => router.push("/browse/artists?type=SINGER")} />
          <LinkButton label={t("browse.choirs")} onPress={() => router.push("/browse/artists?type=CHOIR")} />
          <LinkButton label={t("browse.albums")} onPress={() => router.push("/browse/albums")} />
        </View>
      </View>

      <View>
        <SectionHeading title={t("web:home.categoriesTitle")} sub={t("web:home.categoriesSub")} />
        <View style={styles.chips}>
          {(groups.data ?? []).flatMap((g) => g.categories).map((c) => (
            <Chip key={c.slug} label={c.name} count={c.songCount} onPress={() => router.push(`/categories/${c.slug}`)} />
          ))}
        </View>
        <LinkButton label={t("browse.allThemes")} onPress={() => router.push("/browse/categories")} />
      </View>

      <View>
        <SectionHeading title={t("browse.byLanguage")} />
        <View style={styles.chips}>
          {(languages.data ?? []).map((l) => (
            <Chip key={l.code} label={l.name} onPress={() => router.push(`/browse/songs?language=${l.code}`)} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  scroll: { paddingBottom: space.xxl * 2 },
  searchOnly: { flex: 1, paddingTop: space.md, gap: space.sm },
  searchBar: { flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg },
  searchFieldWrap: { flex: 1 },
  cancel: { paddingVertical: space.sm },
  cancelText: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: colors.accent },
  hero: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.lg },
  ornament: { fontFamily: fontFamilies.menbere, color: colors.accent, textAlign: "center", fontSize: 14 },
  title: { fontFamily: fontFamilies.menbereBold, fontSize: 44, lineHeight: 56, color: colors.ink, textAlign: "center", marginTop: space.sm },
  titleAccent: { color: colors.accent },
  subtitle: { fontFamily: fontFamilies.menbere, fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: "center", marginTop: space.sm, marginHorizontal: space.md },
  sections: { gap: space.xxl, paddingTop: space.md },
  entryRow: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, paddingHorizontal: space.lg, marginTop: space.md },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, paddingHorizontal: space.lg },
  linkBtn: { alignSelf: "flex-start", marginHorizontal: space.lg, marginTop: space.md, borderWidth: 1.5, borderColor: colors.ink, paddingHorizontal: space.md, paddingVertical: space.sm },
  linkBtnText: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: colors.ink },
});
