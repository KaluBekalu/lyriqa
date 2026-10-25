import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { listAlbums } from "@/api/catalog";
import { qk } from "@/api/keys";
import { AlbumRow } from "@/components/AlbumRow";
import { ListScreen } from "@/components/ListScreen";
import { PagedList } from "@/components/PagedList";
import { SearchResults } from "@/components/SearchResults";
import { useListFilter } from "@/hooks/useListFilter";
import { matchesQuery } from "@/lib/localFilter";

export function AlbumsList() {
  const { t } = useTranslation();
  const { filter, setFilter, useApi, search } = useListFilter();

  return (
    <ListScreen title={t("browse.albums")} filter={{ value: filter, onChangeText: setFilter, placeholder: t("browse.filter") }}>
      {useApi ? (
        <SearchResults
          data={search.data ? { songs: [], artists: [], albums: search.data.albums } : undefined}
          error={search.error}
          isFetching={search.isFetching}
          onRetry={() => search.refetch()}
        />
      ) : (
        <PagedList
          queryKey={qk.albums()}
          fetchPage={(cursor) => listAlbums({ cursor })}
          keyExtractor={(a) => a.slug}
          filter={(a) => matchesQuery(filter, a.title, a.titleLatin, a.artist.name)}
          renderItem={(a) => <AlbumRow album={a} onPress={(x) => router.push(`/albums/${x.slug}`)} />}
          emptyText={t("search.empty")}
        />
      )}
    </ListScreen>
  );
}
