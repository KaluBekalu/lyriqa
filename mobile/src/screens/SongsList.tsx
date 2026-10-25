import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { getStats, type ListSongsParams, listCategoryGroups, listLanguages, listSongs } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ChipRow } from "@/components/ChipRow";
import { ListScreen } from "@/components/ListScreen";
import { PagedList } from "@/components/PagedList";
import { SearchResults } from "@/components/SearchResults";
import { SongRow } from "@/components/SongRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { SEARCH_MIN_CHARS, useSearch } from "@/hooks/useSearch";
import { matchesQuery } from "@/lib/localFilter";

type Filters = Omit<ListSongsParams, "cursor" | "limit">;
type Props = {
  title: string;
  filters: Filters;
  /** All-songs view: total count, filter box, language and theme chips (web /songs). */
  showFilters?: boolean;
};

const ALL = "__all";

/** Newest-first song list for a category, language, artist or album — or everything. */
export function SongsList({ title, filters: base, showFilters }: Props) {
  const { t } = useTranslation();
  const [language, setLanguage] = useState<string>(base.language ?? ALL);
  const [category, setCategory] = useState<string>(base.category ?? ALL);
  const [filter, setFilter] = useState("");
  const q = useDebouncedValue(filter, 250);
  const useApi = Boolean(showFilters) && q.trim().length >= SEARCH_MIN_CHARS;
  const search = useSearch(useApi ? q : "");
  const stats = useQuery({ queryKey: qk.stats(), queryFn: getStats, enabled: Boolean(showFilters) });
  const languages = useQuery({ queryKey: qk.languages(), queryFn: listLanguages, enabled: Boolean(showFilters) });
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups, enabled: Boolean(showFilters) });

  const filters: Filters = showFilters
    ? { ...base, language: language === ALL ? undefined : language, category: category === ALL ? undefined : category }
    : base;

  return (
    <ListScreen
      title={title}
      count={showFilters && stats.data ? t("web:songs.resultCount", { total: stats.data.songs }) : undefined}
      filter={showFilters ? { value: filter, onChangeText: setFilter, placeholder: t("web:songs.searchPlaceholder") } : undefined}
      controls={
        showFilters && !useApi ? (
          <View>
            <ChipRow
              options={[{ key: ALL, label: t("web:songs.filterAll") }, ...(languages.data ?? []).map((l) => ({ key: l.code, label: l.name }))]}
              value={language}
              onChange={setLanguage}
            />
            <ChipRow
              options={[
                { key: ALL, label: t("web:songs.filterAll") },
                ...(groups.data ?? []).flatMap((g) => g.categories).map((c) => ({ key: c.slug, label: c.name })),
              ]}
              value={category}
              onChange={setCategory}
            />
          </View>
        ) : undefined
      }
    >
      {useApi ? (
        <SearchResults
          data={search.data ? { artists: [], albums: [], songs: search.data.songs } : undefined}
          error={search.error}
          isFetching={search.isFetching}
          onRetry={() => search.refetch()}
        />
      ) : (
        <PagedList
          queryKey={qk.songs(filters)}
          fetchPage={(cursor) => listSongs({ ...filters, cursor })}
          keyExtractor={(s) => s.slug}
          filter={showFilters ? (s) => matchesQuery(filter, s.title, s.titleLatin, s.artist.name, s.artist.nameLatin) : undefined}
          renderItem={(s) => <SongRow song={s} onPress={(x) => router.push(`/songs/${x.slug}`)} />}
          emptyText={t("web:songs.emptyTitle")}
        />
      )}
    </ListScreen>
  );
}
