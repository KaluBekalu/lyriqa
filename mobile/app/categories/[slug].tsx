import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";

import { listCategoryGroups } from "@/api/catalog";
import { qk } from "@/api/keys";
import { SongsList } from "@/screens/SongsList";

export default function CategoryRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const groups = useQuery({ queryKey: qk.categories(), queryFn: listCategoryGroups });
  const name = groups.data?.flatMap((g) => g.categories).find((c) => c.slug === slug)?.name ?? slug;
  return <SongsList title={name} filters={{ category: slug }} />;
}
