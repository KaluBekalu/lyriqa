import { useQuery } from "@tanstack/react-query";

import { search } from "@/api/catalog";
import { qk } from "@/api/keys";
import { STALE } from "@/api/query-client";

/** The API ignores queries under 2 chars; don't even ask. */
export const SEARCH_MIN_CHARS = 2;

export function useSearch(q: string) {
  const trimmed = q.trim();
  const enabled = trimmed.length >= SEARCH_MIN_CHARS;
  const query = useQuery({
    queryKey: qk.search(trimmed),
    queryFn: () => search(trimmed),
    enabled,
    staleTime: STALE.search,
    // Interactive: a 429 shows "busy" at once and the next keystroke re-asks.
    // Automatic retries here would be exactly the retry-storm the API fears.
    retry: false,
  });
  return { ...query, isEnabled: enabled };
}
