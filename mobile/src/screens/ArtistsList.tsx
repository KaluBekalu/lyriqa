import type { ArtistType } from "@lyriqa/core";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { listArtists } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ArtistRow } from "@/components/ArtistRow";
import { ListScreen } from "@/components/ListScreen";
import { PagedList } from "@/components/PagedList";
import { SearchResults } from "@/components/SearchResults";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { SEARCH_MIN_CHARS, useSearch } from "@/hooks/useSearch";
import { matchesQuery } from "@/lib/localFilter";

export function ArtistsList({ type }: { type?: ArtistType }) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("");
  const q = useDebouncedValue(filter, 250);
  const useApi = q.trim().length >= SEARCH_MIN_CHARS;
  const search = useSearch(useApi ? q : "");
  const title = type === "CHOIR" ? t("browse.choirs") : type === "SINGER" ? t("browse.singers") : t("web:artistsPage.heading");

  return (
    <ListScreen title={title} filter={{ value: filter, onChangeText: setFilter, placeholder: t("browse.filter") }}>
      {useApi ? (
        <SearchResults
          data={search.data ? { songs: [], albums: [], artists: search.data.artists.filter((a) => !type || a.type === type) } : undefined}
          error={search.error}
          isFetching={search.isFetching}
          onRetry={() => search.refetch()}
        />
      ) : (
        <PagedList
          queryKey={qk.artists(type)}
          fetchPage={(cursor) => listArtists({ cursor, type })}
          keyExtractor={(a) => a.slug}
          filter={(a) => matchesQuery(filter, a.name, a.nameLatin)}
          renderItem={(a) => <ArtistRow artist={a} onPress={(x) => router.push(`/artists/${x.slug}`)} />}
          emptyText={t("web:artistsPage.empty")}
        />
      )}
    </ListScreen>
  );
}
