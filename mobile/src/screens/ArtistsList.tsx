import type { ArtistType } from "@lyriqa/core";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { getStats, listArtists } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ArtistRow } from "@/components/ArtistRow";
import { ChipRow } from "@/components/ChipRow";
import { ListScreen } from "@/components/ListScreen";
import { PagedList } from "@/components/PagedList";
import { SearchResults } from "@/components/SearchResults";
import { useListFilter } from "@/hooks/useListFilter";
import { matchesQuery } from "@/lib/localFilter";

type TypeKey = "ALL" | ArtistType;

export function ArtistsList({ type: initialType }: { type?: ArtistType }) {
  const { t } = useTranslation();
  const [typeKey, setTypeKey] = useState<TypeKey>(initialType ?? "ALL");
  const type = typeKey === "ALL" ? undefined : typeKey;
  const { filter, setFilter, useApi, search } = useListFilter();
  const stats = useQuery({ queryKey: qk.stats(), queryFn: getStats });

  return (
    <ListScreen
      title={t("web:artistsPage.heading")}
      count={stats.data ? t("web:artistsPage.resultCount", { total: stats.data.artists }) : undefined}
      filter={{ value: filter, onChangeText: setFilter, placeholder: t("web:artistsPage.searchPlaceholder") }}
      controls={
        <ChipRow<TypeKey>
          options={[
            { key: "ALL", label: t("web:artistsPage.filterAll") },
            { key: "SINGER", label: t("web:artistsPage.filterSinger") },
            { key: "CHOIR", label: t("web:artistsPage.filterChoir") },
          ]}
          value={typeKey}
          onChange={setTypeKey}
        />
      }
    >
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
