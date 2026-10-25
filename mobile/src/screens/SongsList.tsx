import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { type ListSongsParams, listSongs } from "@/api/catalog";
import { qk } from "@/api/keys";
import { ListScreen } from "@/components/ListScreen";
import { PagedList } from "@/components/PagedList";
import { SongRow } from "@/components/SongRow";

type Props = { title: string; filters: Omit<ListSongsParams, "cursor" | "limit"> };

/** Newest-first song list for a category, language, artist or album — or everything. */
export function SongsList({ title, filters }: Props) {
  const { t } = useTranslation();
  return (
    <ListScreen title={title}>
      <PagedList
        queryKey={qk.songs(filters)}
        fetchPage={(cursor) => listSongs({ ...filters, cursor })}
        keyExtractor={(s) => s.slug}
        renderItem={(s) => <SongRow song={s} onPress={(x) => router.push(`/songs/${x.slug}`)} />}
        emptyText={t("web:songs.emptyTitle")}
      />
    </ListScreen>
  );
}
