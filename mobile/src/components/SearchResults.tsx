import type { AlbumSummary, ArtistSummary, SearchResult, SongSummary } from "@lyriqa/core";
import { router } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, SectionList, StyleSheet } from "react-native";

import { colors, space } from "@/theme/tokens";

import { AlbumRow } from "./AlbumRow";
import { ArtistRow } from "./ArtistRow";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { Kicker } from "./Kicker";
import { Rule } from "./Rule";
import { SongRow } from "./SongRow";

type Row =
  | { kind: "song"; item: SongSummary }
  | { kind: "artist"; item: ArtistSummary }
  | { kind: "album"; item: AlbumSummary };

type Props = {
  data: SearchResult | undefined;
  error: unknown;
  isFetching: boolean;
  onRetry: () => void;
};

/** Grouped Songs / Artists / Albums hits, as on the website's search page. */
export function SearchResults({ data, error, isFetching, onRetry }: Props) {
  const { t } = useTranslation();
  const sections = useMemo(() => {
    if (!data) return [];
    return [
      { title: t("web:search.headingSongs"), data: data.songs.map((item) => ({ kind: "song", item }) as Row) },
      { title: t("web:search.headingArtists"), data: data.artists.map((item) => ({ kind: "artist", item }) as Row) },
      { title: t("web:search.headingAlbums"), data: data.albums.map((item) => ({ kind: "album", item }) as Row) },
    ].filter((s) => s.data.length > 0);
  }, [data, t]);

  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (data && sections.length === 0) return <EmptyState text={t("search.empty")} />;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(row) => `${row.kind}:${row.item.slug}`}
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => <Kicker>{section.title}</Kicker>}
      ItemSeparatorComponent={Rule}
      ListHeaderComponent={isFetching ? <ActivityIndicator color={colors.accent} style={styles.spinner} /> : undefined}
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
  );
}

const styles = StyleSheet.create({ spinner: { paddingVertical: space.md } });
