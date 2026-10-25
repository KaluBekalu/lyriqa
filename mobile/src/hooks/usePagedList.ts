import { type QueryKey, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import type { Page } from "@/api/catalog";

/** Cursor pagination over any catalog list endpoint. */
export function usePagedList<T>(queryKey: QueryKey, fetchPage: (cursor?: string) => Promise<Page<T>>) {
  const query = useInfiniteQuery({
    queryKey,
    // A rehydrated first page carries `null` (JSON has no undefined); treat it as "no cursor".
    queryFn: ({ pageParam }) => fetchPage(pageParam ?? undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  return {
    items,
    fetchNext: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    },
    hasNext: query.hasNextPage,
    isFetchingNext: query.isFetchingNextPage,
    status: query.status,
    error: query.error,
    refetch: query.refetch,
  };
}
