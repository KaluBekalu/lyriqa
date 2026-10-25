import { useState } from "react";

import { useDebouncedValue } from "./useDebouncedValue";
import { SEARCH_MIN_CHARS, useSearch } from "./useSearch";

/**
 * The filter box shared by the artist, album and song lists: under two
 * characters it narrows the loaded page locally; from two characters it asks
 * the API's search instead (which also covers lyrics).
 */
export function useListFilter() {
  const [filter, setFilter] = useState("");
  const q = useDebouncedValue(filter, 250);
  const useApi = q.trim().length >= SEARCH_MIN_CHARS;
  const search = useSearch(useApi ? q : "");
  return { filter, setFilter, useApi, search };
}
