import { hiddenSongDetail, secondSongSummary, songDetail, songSummary } from "@/api/fixtures";

import { useFavorites } from "./favorites";
import { RECENTS_MAX, useRecents } from "./recents";
import { DEFAULT_SETTINGS, TEXT_SCALE, useSettings } from "./settings";

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS });
  useFavorites.setState({ items: {}, order: [] });
  useRecents.setState({ items: [] });
});

describe("settings", () => {
  it("defaults match the spec", () => {
    expect(DEFAULT_SETTINGS).toEqual({ locale: "system", theme: "system", font: "menbere", textScale: 1, keepAwake: true });
    expect(TEXT_SCALE).toEqual({ min: 0.85, max: 1.6, step: 0.1 });
  });

  it("bumpTextScale clamps at the max", () => {
    for (let i = 0; i < 10; i++) useSettings.getState().bumpTextScale(1);
    expect(useSettings.getState().textScale).toBeCloseTo(1.6, 3);
  });

  it("bumpTextScale clamps at the min", () => {
    for (let i = 0; i < 10; i++) useSettings.getState().bumpTextScale(-1);
    expect(useSettings.getState().textScale).toBeCloseTo(0.85, 3);
  });

  it("set patches a field", () => {
    useSettings.getState().set({ font: "brana" });
    expect(useSettings.getState().font).toBe("brana");
    expect(useSettings.getState().keepAwake).toBe(true);
  });
});

describe("favorites", () => {
  it("toggle adds then removes; has reflects it", () => {
    const f = useFavorites.getState();
    f.toggle(songDetail);
    expect(useFavorites.getState().has(songDetail.slug)).toBe(true);
    expect(useFavorites.getState().list()).toEqual([songDetail]);
    useFavorites.getState().toggle(songDetail);
    expect(useFavorites.getState().has(songDetail.slug)).toBe(false);
    expect(useFavorites.getState().list()).toEqual([]);
  });

  it("refresh replaces the stored detail without changing order", () => {
    useFavorites.getState().toggle(hiddenSongDetail);
    useFavorites.getState().toggle(songDetail);
    useFavorites.getState().refresh({ ...hiddenSongDetail, title: "አዲስ ርዕስ" });
    const list = useFavorites.getState().list();
    expect(list.map((s) => s.slug)).toEqual([hiddenSongDetail.slug, songDetail.slug]);
    expect(list[0].title).toBe("አዲስ ርዕስ");
  });

  it("refresh ignores songs that are not favorites", () => {
    useFavorites.getState().refresh(songDetail);
    expect(useFavorites.getState().list()).toEqual([]);
  });
});

describe("recents", () => {
  it("pushing the same slug twice keeps one entry at the front", () => {
    useRecents.getState().push(songSummary);
    useRecents.getState().push(secondSongSummary);
    useRecents.getState().push(songSummary);
    expect(useRecents.getState().items.map((s) => s.slug)).toEqual([
      songSummary.slug,
      secondSongSummary.slug,
    ]);
  });

  it("caps at 50 and drops the oldest", () => {
    expect(RECENTS_MAX).toBe(50);
    for (let i = 0; i < RECENTS_MAX + 1; i++) {
      useRecents.getState().push({ ...songSummary, slug: `s${i}` });
    }
    const slugs = useRecents.getState().items.map((s) => s.slug);
    expect(slugs).toHaveLength(RECENTS_MAX);
    expect(slugs).not.toContain("s0");
    expect(slugs[0]).toBe(`s${RECENTS_MAX}`);
  });

  it("clear empties the list", () => {
    useRecents.getState().push(songSummary);
    useRecents.getState().clear();
    expect(useRecents.getState().items).toEqual([]);
  });
});
