import { describe, expect, it } from "vitest";
import { IOS_APP_ID, enabledStores, resolveGetRedirect, storeUrl } from "./app-store";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15";

describe("storeUrl", () => {
  it("builds an App Store link carrying the placement as campaign token", () => {
    const u = new URL(storeUrl("ios", "footer"));
    expect(u.hostname).toBe("apps.apple.com");
    expect(u.pathname).toBe(`/app/id${IOS_APP_ID}`);
    expect(u.searchParams.get("ct")).toBe("footer");
    expect(u.searchParams.get("mt")).toBe("8");
  });

  it("builds a Play link with a utm referrer", () => {
    const u = new URL(storeUrl("android", "home"));
    expect(u.hostname).toBe("play.google.com");
    expect(u.searchParams.get("id")).toBe("com.tibeblabs.lyriqa");
    expect(u.searchParams.get("referrer")).toContain("utm_medium=home");
  });
});

describe("resolveGetRedirect", () => {
  it("sends iPhones to the App Store", () => {
    expect(resolveGetRedirect(IPHONE)).toContain("apps.apple.com");
    expect(resolveGetRedirect(IPHONE)).toContain("ct=get");
  });

  it("sends Android to /app while the Android flag is off", () => {
    expect(resolveGetRedirect(ANDROID, false)).toBe("/app");
  });

  it("sends Android to Play once the flag is on", () => {
    expect(resolveGetRedirect(ANDROID, true)).toContain("play.google.com");
  });

  it("sends desktops and unknown agents to /app", () => {
    expect(resolveGetRedirect(MAC)).toBe("/app");
    expect(resolveGetRedirect(null)).toBe("/app");
    expect(resolveGetRedirect("")).toBe("/app");
  });
});

describe("enabledStores", () => {
  it("always lists iOS first", () => {
    expect(enabledStores()[0]).toBe("ios");
  });
});
