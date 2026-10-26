export type TrackRef = { id: string; title: string; trackNo: number | null };

/**
 * What happens when a song takes track number `trackNo` on an album:
 * - `free`: nobody else has that number.
 * - `swap`: the song is already on the album with its own number, so the
 *   current holder takes that number (reordering two tracks).
 * - `insert`: the song is new to the album (or had no number), so the holder
 *   and every later track move down one.
 * Pure so the form can explain it before saving and the server can apply it.
 */
export type TrackPlan =
  | { kind: "free" }
  | { kind: "swap"; other: TrackRef; otherGets: number }
  | { kind: "insert"; shifted: TrackRef[] };

export function planTrackPlacement(
  tracks: TrackRef[],
  songId: string | null,
  trackNo: number | null
): TrackPlan {
  if (trackNo == null) return { kind: "free" };
  const others = tracks.filter((t) => t.id !== songId);
  const holder = others.find((t) => t.trackNo === trackNo);
  if (!holder) return { kind: "free" };
  const own = songId ? tracks.find((t) => t.id === songId)?.trackNo ?? null : null;
  if (own != null) return { kind: "swap", other: holder, otherGets: own };
  const shifted = others
    .filter((t) => t.trackNo != null && t.trackNo >= trackNo)
    .sort((a, b) => a.trackNo! - b.trackNo!);
  return { kind: "insert", shifted };
}

/** Lowest track number nobody on the album uses yet. */
export function nextFreeTrackNo(tracks: { trackNo: number | null }[]): number {
  const used = new Set(tracks.map((t) => t.trackNo));
  let n = 1;
  while (used.has(n)) n++;
  return n;
}

/** Apply planTrackPlacement to an in-memory list (album drafts): moves the
 * holder or shifts later tracks, then gives `songId` its number. */
export function placeInList<T extends TrackRef>(tracks: T[], songId: string, trackNo: number | null): T[] {
  const plan = planTrackPlacement(tracks, songId, trackNo);
  const bump = new Set(plan.kind === "insert" ? plan.shifted.map((t) => t.id) : []);
  return tracks.map((t) => {
    if (t.id === songId) return { ...t, trackNo };
    if (plan.kind === "swap" && t.id === plan.other.id) return { ...t, trackNo: plan.otherGets };
    if (bump.has(t.id)) return { ...t, trackNo: t.trackNo! + 1 };
    return t;
  });
}
