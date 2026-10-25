import type { AlbumSummary, ArtistSummary, SongSummary } from "@lyriqa/core";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, SectionList, StyleSheet, TextInput, View } from "react-native";

import { AlbumRow } from "@/components/AlbumRow";
import { ArtistRow } from "@/components/ArtistRow";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Kicker } from "@/components/Kicker";
import { Rule } from "@/components/Rule";
import { Screen } from "@/components/Screen";
import { SongRow } from "@/components/SongRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSearch } from "@/hooks/useSearch";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

import { SearchHome } from "./SearchHome";

type Row =
  | { kind: "song"; item: SongSummary }
  | { kind: "artist"; item: ArtistSummary }
  | { kind: "album"; item: AlbumSummary };

type Section = { title: string; data: Row[] };

export function SearchScreen() {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const q = useDebouncedValue(text, 250);
  const { data, error, isFetching, isEnabled, refetch } = useSearch(q);

  const sections = useMemo<Section[]>(() => {
    if (!data) return [];
    return [
      { title: t("web:search.headingSongs"), data: data.songs.map((item) => ({ kind: "song", item }) as Row) },
      { title: t("web:search.headingArtists"), data: data.artists.map((item) => ({ kind: "artist", item }) as Row) },
      { title: t("web:search.headingAlbums"), data: data.albums.map((item) => ({ kind: "album", item }) as Row) },
    ].filter((s) => s.data.length > 0);
  }, [data, t]);

  const showHome = text.trim().length === 0;

  return (
    <Screen testID="search-screen">
      <View style={styles.inputWrap}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t("search.placeholder")}
          placeholderTextColor={colors.muted}
          autoFocus
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
          style={styles.input}
          accessibilityLabel={t("tabs.search")}
        />
      </View>
      <Rule />
      {showHome ? (
        <SearchHome />
      ) : error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isEnabled && data && sections.length === 0 ? (
        <EmptyState text={t("search.empty")} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(row) => `${row.kind}:${row.item.slug}`}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => <Kicker>{section.title}</Kicker>}
          ItemSeparatorComponent={Rule}
          ListHeaderComponent={
            isFetching ? <ActivityIndicator color={colors.accent} style={styles.spinner} /> : undefined
          }
          renderItem={({ item: row }) => {
            switch (row.kind) {
              case "song":
                return <SongRow song={row.item} onPress={(s) => router.push(`/songs/${s.slug}`)} />;
              case "artist":
                return <ArtistRow artist={row.item} onPress={(a) => router.push(`/artists/${a.slug}`)} />;
              case "album":
                return <AlbumRow album={row.item} onPress={(a) => router.push(`/albums/${a.slug}`)} />;
            }
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  inputWrap: { paddingHorizontal: space.lg, paddingBottom: space.md },
  input: {
    fontFamily: fontFamilies.ui,
    fontSize: type.body,
    color: colors.ink,
    paddingVertical: space.sm,
  },
  spinner: { paddingVertical: space.md },
});
