import { screenName } from "@/analytics";

describe("screenName", () => {
  it("generalises detail routes so screens group by type", () => {
    expect(screenName("/songs/abebe-bikila-1")).toBe("/songs/[slug]");
    expect(screenName("/artists/tewodros")).toBe("/artists/[slug]");
    expect(screenName("/albums/x")).toBe("/albums/[slug]");
    expect(screenName("/categories/wedding")).toBe("/categories/[slug]");
  });
  it("leaves static routes alone", () => {
    expect(screenName("/")).toBe("/");
    expect(screenName("")).toBe("/");
    expect(screenName("/library")).toBe("/library");
    expect(screenName("/browse/songs")).toBe("/browse/songs");
  });
});
