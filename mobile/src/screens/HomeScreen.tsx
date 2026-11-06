import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EVENTS, track } from "@/analytics";
import { getStats, listArtists, listCategoryGroups, listLanguages, listSongs } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ArtistRow } from "@/components/ArtistRow";
import { BrandHeader } from "@/components/BrandHeader";
import { Chip } from "@/components/Chip";
import { Rule } from "@/components/Rule";
import { ScriptText } from "@/components/ScriptText";
import { SearchField } from "@/components/SearchField";
import { SearchResults } from "@/components/SearchResults";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { StatsRow } from "@/components/StatsRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearch } from "@/hooks/useSearch";
import { space, useTheme } from "@/theme/styles";

const RECENT_LIMIT = 10;
const TOP_ARTISTS = 6;

/** The browse home: the website's front page, phone-sized. */
export function HomeScreen() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [text, setText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const q = useDebouncedValue(text, 250);
  const searching = searchOpen || text.trim().length > 0;
  const search = useSearch(q);

  useEffect(() => {
    if (!search.isEnabled || !search.data) return;
    const { songs, artists, albums } = search.data;
    track(EVENTS.searched, {
      query: q.trim(),
      songs: songs.length,
      artists: artists.length,
      albums: albums.length,
    });
  }, [q, search.data, search.isEnabled]);

  const closeSearch = () => {
    setText("");
    setSearchOpen(false);
  };

  return (
    <View style={t.layout.screen} testID="home-screen">
      <BrandHeader onSearch={() => setSearchOpen(true)} />
      {searching ? (
        <View style={local.searchOnly}>
          <View style={local.searchBar}>
            <View style={local.grow}>
              <SearchField value={text} onChangeText={setText} placeholder={tr("web:search.placeholder")} autoFocus />
            </View>
            <Pressable onPress={closeSearch} accessibilityRole="button" accessibilityLabel={tr("common.back")} hitSlop={8}>
              <Text style={[t.text.link, { fontSize: 15 }]}>{tr("web:common.back")}</Text>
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
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={local.scroll}>
          <Hero />
          <BrowseSections />
        </ScrollView>
      )}
    </View>
  );
}

function Hero() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const stats = useQuery({ queryKey: qk.stats(), queryFn: getStats });
  return (
    <View style={local.hero}>
      <Text style={[t.text.ornament, local.center]}>፨ ፨ ፨</Text>
      <Text style={t.text.hero} maxFontSizeMultiplier={1.3} testID="hero-title">
        <ScriptText kind="serifBold">{tr("web:home.heroTitle1")}</ScriptText>{" "}
        <ScriptText kind="serifBold" style={{ color: t.colors.accent }}>
          {tr("web:home.heroTitleAccent")}
        </ScriptText>
      </Text>
      <ScriptText kind="serif" style={[t.text.serifMuted, local.center, local.subtitle]}>
        {tr("web:home.heroSubtitle")}
      </ScriptText>
      {stats.data ? <StatsRow stats={stats.data} /> : null}
    </View>
  );
}

function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={[t.control.outline, local.linkBtn]}>
      <Text style={t.control.outlineText}>{label}</Text>
    </Pressable>
  );
}

function BrowseSections() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const recent = useQuery({ queryKey: qk.songs({ limit: RECENT_LIMIT }), queryFn: () => listSongs({ limit: RECENT_LIMIT }) });
  const artists = useQuery({ queryKey: qk.artists(undefined, "songs"), queryFn: () => listArtists({ sort: "songs", limit: TOP_ARTISTS }) });
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });
  const languages = useQuery({ queryKey: qk.languages(), queryFn: listLanguages });

  return (
    <View style={local.sections}>
      <View>
        <SectionHeading title={tr("web:home.recentTitle")} sub={tr("web:home.recentSub")} />
        {(recent.data?.items ?? []).map((song, i) => (
          <View key={song.slug}>
            {i > 0 ? <Rule /> : null}
            <SongRow song={song} index={i + 1} onPress={(s) => router.push(`/songs/${s.slug}`)} />
          </View>
        ))}
        <LinkButton label={tr("web:home.viewAllSongs")} onPress={() => router.push("/browse/songs")} />
      </View>

      <View>
        <SectionHeading title={tr("web:home.artistsTitle")} sub={tr("web:home.artistsSub")} />
        {(artists.data?.items ?? []).map((a, i) => (
          <View key={a.slug}>
            {i > 0 ? <Rule /> : null}
            <ArtistRow artist={a} tile onPress={(x) => router.push(`/artists/${x.slug}`)} />
          </View>
        ))}
        <View style={local.buttonRow}>
          <LinkButton label={tr("web:home.viewAllArtists")} onPress={() => router.push("/browse/artists")} />
          <LinkButton label={tr("browse.singers")} onPress={() => router.push("/browse/artists?type=SINGER")} />
          <LinkButton label={tr("browse.choirs")} onPress={() => router.push("/browse/artists?type=CHOIR")} />
          <LinkButton label={tr("browse.albums")} onPress={() => router.push("/browse/albums")} />
        </View>
      </View>

      <View>
        <SectionHeading title={tr("web:home.categoriesTitle")} sub={tr("web:home.categoriesSub")} />
        <View style={t.layout.chips}>
          {(groups.data ?? []).flatMap((g) => g.categories).map((c) => (
            <Chip key={c.slug} label={c.name} count={c.songCount} onPress={() => router.push(`/categories/${c.slug}`)} />
          ))}
        </View>
        <LinkButton label={tr("browse.allThemes")} onPress={() => router.push("/browse/categories")} />
      </View>

      <View>
        <SectionHeading title={tr("browse.byLanguage")} />
        <View style={t.layout.chips}>
          {(languages.data ?? []).map((l) => (
            <Chip key={l.code} label={l.name} onPress={() => router.push(`/browse/songs?language=${l.code}`)} />
          ))}
        </View>
      </View>
    </View>
  );
}

// Layout only — every colour and typeface comes from useTheme().
const local = StyleSheet.create({
  scroll: { paddingBottom: space.xxl * 2 },
  searchOnly: { flex: 1, paddingTop: space.md, gap: space.sm },
  searchBar: { flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg },
  grow: { flex: 1 },
  hero: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.lg, gap: space.sm },
  center: { textAlign: "center" },
  subtitle: { marginHorizontal: space.md },
  sections: { gap: space.xxl, paddingTop: space.md },
  buttonRow: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, paddingHorizontal: space.lg, marginTop: space.md },
  linkBtn: { marginHorizontal: space.lg, marginTop: space.md },
});
