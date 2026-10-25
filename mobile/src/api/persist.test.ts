import { QueryClient } from "@tanstack/react-query";

import { qk } from "./keys";
import {
  LIST_MAX_AGE_MS,
  MAX_PERSISTED_SONGS,
  PERSIST_MAX_AGE_MS,
  shouldDehydrateQuery,
} from "./persist";

function clientWith(seed: (qc: QueryClient) => void) {
  // gcTime: Infinity — otherwise the garbage-collection timers keep Jest alive.
  const qc = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  seed(qc);
  return qc;
}

function setAt(qc: QueryClient, key: readonly unknown[], data: unknown, updatedAt: number) {
  qc.setQueryData(key, data, { updatedAt });
}

describe("shouldDehydrateQuery", () => {
  it("exposes the spec's bounds", () => {
    expect(PERSIST_MAX_AGE_MS).toBe(30 * 24 * 3600_000);
    expect(MAX_PERSISTED_SONGS).toBe(300);
    expect(LIST_MAX_AGE_MS).toBe(24 * 3600_000);
  });

  it("never persists search results", () => {
    const qc = clientWith((c) => setAt(c, qk.search("ab"), {}, Date.now()));
    const q = qc.getQueryCache().find({ queryKey: qk.search("ab") })!;
    expect(shouldDehydrateQuery(q, qc.getQueryCache().getAll())).toBe(false);
  });

  it("keeps only the 300 most recently updated songs", () => {
    const now = Date.now();
    const qc = clientWith((c) => {
      for (let i = 0; i < MAX_PERSISTED_SONGS + 1; i++) {
        setAt(c, qk.song(`s${i}`), { slug: `s${i}` }, now - i * 1000);
      }
    });
    const all = qc.getQueryCache().getAll();
    const kept = all.filter((q) => shouldDehydrateQuery(q, all));
    expect(kept).toHaveLength(MAX_PERSISTED_SONGS);
    const oldest = qc.getQueryCache().find({ queryKey: qk.song(`s${MAX_PERSISTED_SONGS}`) })!;
    expect(shouldDehydrateQuery(oldest, all)).toBe(false);
  });

  it("drops list pages older than a day but keeps fresh ones", () => {
    const now = Date.now();
    const qc = clientWith((c) => {
      setAt(c, qk.songs({}), {}, now - 25 * 3600_000);
      setAt(c, qk.artists(), {}, now - 1000);
    });
    const all = qc.getQueryCache().getAll();
    expect(shouldDehydrateQuery(qc.getQueryCache().find({ queryKey: qk.songs({}) })!, all)).toBe(false);
    expect(shouldDehydrateQuery(qc.getQueryCache().find({ queryKey: qk.artists() })!, all)).toBe(true);
  });

  it("persists other successful queries", () => {
    const qc = clientWith((c) => setAt(c, qk.categories(), [], Date.now()));
    const q = qc.getQueryCache().find({ queryKey: qk.categories() })!;
    expect(shouldDehydrateQuery(q, qc.getQueryCache().getAll())).toBe(true);
  });
});
