import { test, expect } from "@playwright/test";

const STAMP = `e2e-${process.env.E2E_STAMP ?? "run"}`;
const TITLE = `የሙከራ መዝሙር ${STAMP}`;
const ARTIST = `የሙከራ ዘማሪ ${STAMP}`;

test.describe.configure({ mode: "serial" });

test("search works in Ge'ez and Latin", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("searchbox").last();
  await box.fill("eyulign");
  await expect(page.getByRole("link", { name: /እዩልኝ/ }).first()).toBeVisible();
  await box.fill("እዩልኝ");
  await expect(page.getByRole("link", { name: /እዩልኝ/ }).first()).toBeVisible();
});

test("song page renders lyrics with chorus styling", async ({ page }) => {
  await page.goto("/songs/eyulign");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("እዩልኝ");
  await expect(page.locator(".lyrics .chorus").first()).toBeVisible();
});

test("presentation mode navigates stanzas", async ({ page }) => {
  await page.goto("/songs/eyulign/present");
  const first = await page.locator(".font-serif.leading-relaxed").textContent();
  await page.keyboard.press("ArrowRight");
  const second = await page.locator(".font-serif.leading-relaxed").textContent();
  expect(second).not.toBe(first);
});

test("favorites persist via localStorage", async ({ page }) => {
  await page.goto("/songs/eyulign");
  await page.getByRole("button", { name: /አስቀምጥ/ }).click();
  await page.goto("/favorites");
  await expect(page.getByRole("link", { name: "እዩልኝ" })).toBeVisible();
});

test("hidden lyrics leak nowhere public", async ({ page }) => {
  // login
  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);

  // hide the seed song via admin edit
  await page.goto("/admin/songs?q=Atleyegnim");
  await page.getByRole("link", { name: /አትለየኝም/ }).first().click();
  await page.getByRole("checkbox", { name: /ግጥሙ ለሕዝብ ይታይ/ }).uncheck();
  await page.getByRole("button", { name: "አስቀምጥ" }).click();
  await page.waitForURL(/\/admin\/songs$/);

  try {
    const SNIPPET = "ባሕሩ ቢናወጥ"; // first lyric line of the seed song
    // song page: notice shown, no lyric text
    await page.goto("/songs/atlelegnm");
    await expect(page.getByText("ግጥሙ ገና አልታተመም")).toBeVisible();
    await expect(page.getByText(SNIPPET)).toHaveCount(0);
    // correction form: body must not prefill
    await page.goto("/contribute?song=atlelegnm");
    await expect(page.getByPlaceholder(/የአንጓው መስመሮች/).first()).toHaveValue("");
    // presenter redirects back to the song page
    await page.goto("/songs/atlelegnm/present");
    await expect(page).toHaveURL(/\/songs\/atlelegnm$/);
  } finally {
    // restore visibility
    await page.goto("/admin/songs?q=Atleyegnim");
    await page.getByRole("link", { name: /አትለየኝም/ }).first().click();
    await page.getByRole("checkbox", { name: /ግጥሙ ለሕዝብ ይታይ/ }).check();
    await page.getByRole("button", { name: "አስቀምጥ" }).click();
    await page.waitForURL(/\/admin\/songs$/);
  }
});

test("contribute → admin approve → published", async ({ page }) => {
  // 1. Public submission
  await page.goto("/contribute");
  await page.getByLabel(/የመዝሙሩ ርዕስ/).fill(TITLE);
  await page.getByLabel(/ዘማሪ \/ መዘምራን/).fill(ARTIST);
  await page
    .getByPlaceholder(/የአንጓው መስመሮች/)
    .first()
    .fill("የመጀመሪያ መስመር\nሁለተኛ መስመር");
  await page.getByRole("button", { name: "+ አዝማች ጨምር" }).click();
  await page.getByPlaceholder(/የአዝማቹ መስመሮች/).fill("አዝማች መስመር");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /መዝሙሩን ላክ/ }).click();
  await expect(page.getByText(/እናመሰግናለን/)).toBeVisible();

  // 2. Admin login
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await expect(page.getByRole("heading", { name: "ዳሽቦርድ" })).toBeVisible();

  // 3. Open the pending submission and approve
  await page.goto("/admin/submissions");
  await page.getByRole("link", { name: new RegExp(STAMP) }).first().click();
  await page.getByRole("button", { name: /አጽድቅ እና አትም/ }).click();
  // wait for the post-approve redirect back to the queue (exact URL — the
  // detail page /admin/submissions/<id> must not satisfy this)
  await expect(page).toHaveURL(/\/admin\/submissions$/, { timeout: 15_000 });

  // 4. Published publicly, with auto-created artist
  await page.goto(`/search?q=${encodeURIComponent(STAMP)}`);
  const songLink = page.getByRole("link", { name: new RegExp(TITLE) }).first();
  await expect(songLink).toBeVisible();
  await songLink.click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(TITLE);
  await expect(page.getByRole("link", { name: ARTIST }).first()).toBeVisible();
});
