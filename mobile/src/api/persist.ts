import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { defaultShouldDehydrateQuery, type Query, type QueryClient } from "@tanstack/react-query";

export const PERSIST_KEY = "lyriqa-query-cache";
export const PERSIST_MAX_AGE_MS = 30 * 24 * 3600_000;
export const MAX_PERSISTED_SONGS = 300;
export const LIST_MAX_AGE_MS = 24 * 3600_000;

const LIST_KINDS = new Set(["songs", "artists", "albums"]);

function kindOf(query: Query): string {
  return String(query.queryKey[0]);
}

/**
 * Bounded offline cache: no search results, list pages for a day, at most the
 * 300 most recently updated songs, everything else while successful.
 * Favorites are pinned separately in the favorites store, not here.
 */
export function shouldDehydrateQuery(query: Query, allQueries: Query[]): boolean {
  if (!defaultShouldDehydrateQuery(query)) return false;
  const kind = kindOf(query);
  if (kind === "search") return false;
  if (LIST_KINDS.has(kind)) {
    return Date.now() - query.state.dataUpdatedAt < LIST_MAX_AGE_MS;
  }
  if (kind === "song") {
    const songs = allQueries
      .filter((q) => kindOf(q) === "song")
      .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt);
    const rank = songs.indexOf(query);
    return rank >= 0 && rank < MAX_PERSISTED_SONGS;
  }
  return true;
}

/** Adapter for TanStack's single-argument predicate. */
export function dehydrateOptionsFor(client: QueryClient) {
  return {
    shouldDehydrateQuery: (query: Query) =>
      shouldDehydrateQuery(query, client.getQueryCache().getAll()),
  };
}

export function createPersister() {
  return createAsyncStoragePersister({ storage: AsyncStorage, key: PERSIST_KEY });
}

/** Drops the on-disk copy of the query cache (favorites and settings live elsewhere). */
export function clearPersistedCache(): Promise<void> {
  return AsyncStorage.removeItem(PERSIST_KEY);
}
