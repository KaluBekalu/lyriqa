import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { getSong } from "@/api/catalog";
import { qk } from "@/api/keys";
import { useFavorites } from "@/store/favorites";

/**
 * Song detail. A favorited song seeds the query from its pinned copy so it
 * renders offline; `initialDataUpdatedAt: 0` marks that seed stale so it
 * still refreshes when online, and the refreshed copy is pinned again.
 */
export function useSong(slug: string) {
  const query = useQuery({
    queryKey: qk.song(slug),
    queryFn: () => getSong(slug),
    initialData: () => useFavorites.getState().items[slug],
    initialDataUpdatedAt: 0,
  });

  useEffect(() => {
    if (query.data && query.isFetchedAfterMount) useFavorites.getState().refresh(query.data);
  }, [query.data, query.isFetchedAfterMount]);

  return query;
}
