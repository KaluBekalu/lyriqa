import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { Rule } from "@/components/Rule";
import { Screen } from "@/components/Screen";
import { SegmentedRow } from "@/components/SegmentedRow";
import { SongRow } from "@/components/SongRow";
import { useFavorites } from "@/store/favorites";
import { useRecents } from "@/store/recents";

type Tab = "favorites" | "recents";

/** Device-local songs: pinned favorites (open offline) and recently viewed. */
export function LibraryScreen() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("favorites");
  const favOrder = useFavorites((s) => s.order);
  const favItems = useFavorites((s) => s.items);
  const recents = useRecents((s) => s.items);
  const favorites = useMemo(() => favOrder.map((slug) => favItems[slug]).filter(Boolean), [favOrder, favItems]);
  const data = tab === "favorites" ? favorites : recents;

  return (
    <Screen title={t("tabs.library")} testID="library-screen">
      <SegmentedRow
        options={[
          { key: "favorites", label: t("library.favorites") },
          { key: "recents", label: t("library.recents") },
        ]}
        value={tab}
        onChange={setTab}
      />
      <FlatList
        data={data}
        keyExtractor={(s) => s.slug}
        ItemSeparatorComponent={Rule}
        renderItem={({ item }) => <SongRow song={item} onPress={(s) => router.push(`/songs/${s.slug}`)} />}
        ListEmptyComponent={<EmptyState text={t("library.empty")} />}
      />
    </Screen>
  );
}
