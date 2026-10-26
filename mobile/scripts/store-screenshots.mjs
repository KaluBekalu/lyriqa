// Captures App Store screenshots from the web build of the app.
//
//   EXPO_PUBLIC_API_URL=https://lyriqa.tibeblabs.com/api/v1 npx expo start --web --port 8082
//   node scripts/store-screenshots.mjs            # from mobile/, needs ../node_modules/@playwright/test
//
// Writes 1320x2868 PNGs (6.9" iPhone) to store/screenshots/raw/. Frame them with scripts/frame-screenshots.sh.

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(path.resolve("../package.json"));
const { chromium } = require("@playwright/test");

const BASE = process.env.SHOT_BASE ?? "http://localhost:8082";
const OUT = path.resolve("store/screenshots/raw");
const SONG = "amalajie-meskerem-getu";
const EXTRA_SONGS = ["girumu-eyesus-abraham-and-eyasu-teklemariam", "eyesus-ale-abenezer-tagesse", "yedawit-azeb-hailu"];

mkdirSync(OUT, { recursive: true });

const settle = async (page, ms = 1800) => {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(ms);
};

const persisted = (state) => JSON.stringify({ state, version: 0 });

async function context(browser, { theme = "light", locale = "en" } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 440, height: 956 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    colorScheme: theme,
    locale: locale === "am" ? "am-ET" : "en-US",
  });
  // The API deliberately sends no CORS headers (it serves the native app only), so a browser
  // page cannot call it directly. Fetch server-side via Playwright and add the headers.
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  await ctx.route("**/api/v1/**", async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const res = await route.fetch();
    return route.fulfill({ response: res, headers: { ...res.headers(), ...cors } });
  });
  // Home's "Recent Songs" (/songs?limit=10) is often one album that was just imported.
  // For the store shot, show the newest song per artist instead, across two pages.
  await ctx.route(/\/api\/v1\/songs\?limit=10$/, async (route) => {
    const url = new URL(route.request().url());
    const items = [];
    let cursor = null;
    for (let i = 0; i < 4 && items.length < 10; i++) {
      url.searchParams.set("limit", "50");
      if (cursor) url.searchParams.set("cursor", cursor);
      const body = await (await route.fetch({ url: url.toString() })).json();
      for (const song of body.data) {
        if (items.length < 10 && !items.some((s) => s.artist.slug === song.artist.slug)) items.push(song);
      }
      cursor = body.meta?.nextCursor;
      if (!cursor) break;
    }
    return route.fulfill({ json: { data: items, meta: {} }, headers: cors });
  });
  await ctx.addInitScript(
    ([t, l]) => {
      localStorage.setItem(
        "lyriqa-settings",
        JSON.stringify({ state: { locale: l, theme: t, font: "menbere", textScale: 1.1, keepAwake: true }, version: 0 }),
      );
    },
    [theme, locale],
  );
  return ctx;
}

const browser = await chromium.launch();

// 1. Song reader, light.
{
  const ctx = await context(browser);
  const page = await ctx.newPage();
  await page.goto(`${BASE}/songs/${SONG}`);
  await settle(page, 2500);
  await page.screenshot({ path: path.join(OUT, "1-reader-light.png") });
  await ctx.close();
}

// 2. Song reader, dark.
{
  const ctx = await context(browser, { theme: "dark" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/songs/${SONG}`);
  await settle(page, 2500);
  await page.screenshot({ path: path.join(OUT, "2-reader-dark.png") });
  await ctx.close();
}

// 3. Search results and 4. browse home, 5. library, 6. settings — one context so recents/favorites accumulate.
{
  const ctx = await context(browser);
  const page = await ctx.newPage();

  for (const slug of [SONG, ...EXTRA_SONGS]) {
    await page.goto(`${BASE}/songs/${slug}`);
    await settle(page, 1200);
    const fav = page.getByRole("button", { name: /save to favorites/i }).first();
    if (await fav.count()) await fav.click().catch(() => {});
  }

  await page.goto(`${BASE}/`);
  await settle(page, 2000);
  await page.screenshot({ path: path.join(OUT, "4-browse.png") });

  await page.getByTestId("masthead-search").click();
  const search = page.locator("input").first();
  await search.fill("ኢየሱስ");
  await settle(page, 2500);
  await page.screenshot({ path: path.join(OUT, "3-search.png") });

  await page.goto(`${BASE}/library`);
  await settle(page, 2000);
  await page.screenshot({ path: path.join(OUT, "5-library.png") });

  await page.goto(`${BASE}/settings`);
  await settle(page, 1500);
  await page.screenshot({ path: path.join(OUT, "6-settings.png") });
  await ctx.close();
}

await browser.close();
console.log(`wrote screenshots to ${OUT}`);
