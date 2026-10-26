import { describe, expect, it } from "vitest";
import { nextFreeTrackNo, placeInList, planTrackPlacement, type TrackRef } from "./tracks";

const T: TrackRef[] = [
  { id: "a", title: "A", trackNo: 1 },
  { id: "b", title: "B", trackNo: 2 },
  { id: "c", title: "C", trackNo: 3 },
];

describe("planTrackPlacement", () => {
  it("is free when no one holds the number", () => {
    expect(planTrackPlacement(T, "a", 7)).toEqual({ kind: "free" });
    expect(planTrackPlacement(T, null, null)).toEqual({ kind: "free" });
  });

  it("keeping your own number is free", () => {
    expect(planTrackPlacement(T, "b", 2)).toEqual({ kind: "free" });
  });

  it("swaps when a track on the album takes another track's number", () => {
    expect(planTrackPlacement(T, "c", 1)).toEqual({ kind: "swap", other: T[0], otherGets: 3 });
  });

  it("inserts and shifts later tracks when a new song takes a used number", () => {
    const plan = planTrackPlacement(T, null, 2);
    expect(plan.kind).toBe("insert");
    expect(plan.kind === "insert" && plan.shifted.map((t) => t.id)).toEqual(["b", "c"]);
  });

  it("treats an unnumbered track on the album like a new one", () => {
    const tracks = [...T, { id: "d", title: "D", trackNo: null }];
    const plan = planTrackPlacement(tracks, "d", 3);
    expect(plan.kind === "insert" && plan.shifted.map((t) => t.id)).toEqual(["c"]);
  });
});

describe("nextFreeTrackNo", () => {
  it("fills the first gap", () => {
    expect(nextFreeTrackNo([{ trackNo: 1 }, { trackNo: 3 }])).toBe(2);
    expect(nextFreeTrackNo([])).toBe(1);
  });
});

describe("placeInList", () => {
  it("swaps two tracks already on the list", () => {
    const out = placeInList(T, "c", 1);
    expect(out.map((t) => [t.id, t.trackNo])).toEqual([["a", 3], ["b", 2], ["c", 1]]);
  });

  it("inserts a new entry and shifts the rest", () => {
    const list = [...T, { id: "n", title: "N", trackNo: null }];
    const out = placeInList(list, "n", 2);
    expect(out.map((t) => [t.id, t.trackNo])).toEqual([["a", 1], ["b", 3], ["c", 4], ["n", 2]]);
  });
});
