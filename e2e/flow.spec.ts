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
  await page.locator(".font-serif.leading-relaxed").waitFor();
  const first = await page.locator(".font-serif.leading-relaxed").textContent();
  // click to focus the presenter pane before sending keyboard events
  await page.locator("footer button").first().waitFor();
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
    await expect(page.getByPlaceholder(/የቁጥሩ መስመሮች/).first()).toHaveValue("");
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

test("category groups: create, assign, move, remove", async ({ page }) => {
  const GROUP = `ቅኝት ${STAMP}`;
  const GROUP_LATIN = `Scale ${STAMP}`;
  const CAT_A = `ትዝታ ${STAMP}`;
  const CAT_B = `ባቲ ${STAMP}`;

  // login
  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);

  // create a single-choice group
  await page.goto("/admin/categories");
  await page.getByPlaceholder("ለምሳሌ፦ ቅኝት").fill(GROUP);
  await page.getByPlaceholder("Scale").fill(GROUP_LATIN);
  await page.getByRole("checkbox", { name: /ነጠላ ምርጫ/ }).first().check();
  await page.getByRole("button", { name: "+ ቡድን ጨምር" }).click();
  const section = page.locator(`section[aria-label="Scale ${STAMP}"]`);
  await expect(section).toBeVisible();

  // create two categories inside it
  for (const [name, latin] of [
    [CAT_A, `Tizita ${STAMP}`],
    [CAT_B, `Bati ${STAMP}`],
  ] as const) {
    await section.getByLabel("ስም (ግዕዝ)").fill(name);
    await section.getByLabel("Name (Latin)").last().fill(latin);
    await section.getByRole("button", { name: "+ ምድብ ጨምር" }).click();
    await expect(section.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  }

  // open CAT_A, add the seed song
  await section.getByRole("link", { name: new RegExp(CAT_A) }).click();
  await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "ጨምር" }).first().click();
  await expect(
    page.locator("h2", { hasText: "መዝሙሮች (1)" })
  ).toBeVisible();
  // also assert the song row is present with its remove button
  await expect(
    page.locator(".row-hover", { hasText: /እዩልኝ/ }).getByRole("button", { name: "አስወግድ" })
  ).toBeVisible();

  try {
    // move it to CAT_B — the hint shows it is leaving CAT_A
    await page.goto("/admin/categories");
    await page
      .locator(`section[aria-label="Scale ${STAMP}"]`)
      .getByRole("link", { name: new RegExp(CAT_B) })
      .click();
    await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
    await page.keyboard.press("Enter");
    await expect(page.getByText(`ከ«${CAT_A}» ይዛወራል`)).toBeVisible();
    await page.getByRole("button", { name: "ጨምር" }).first().click();
    await expect(page.getByRole("button", { name: "አስወግድ" }).first()).toBeVisible();

    // CAT_A is now empty (single-choice move removed it)
    await page.goto("/admin/categories");
    const catALink = page
      .locator(`section[aria-label="Scale ${STAMP}"]`)
      .getByRole("link", { name: new RegExp(CAT_A) });
    await expect(catALink).toContainText("0 መዝሙር");

    // public site shows the group section and the song under CAT_B
    await page.goto("/categories");
    await expect(page.getByRole("heading", { name: GROUP })).toBeVisible();
    await page.locator("section", { has: page.getByRole("heading", { name: GROUP }) })
      .getByRole("link", { name: new RegExp(CAT_B) }).click();
    await expect(page.getByText(GROUP)).toBeVisible(); // kicker shows group name
    await expect(page.getByRole("link", { name: /እዩልኝ/ })).toBeVisible();
  } finally {
    // cleanup: remove membership, delete both categories, then the group
    // best-effort: individual steps may fail if creation half-succeeded
    await page.goto("/admin/categories");
    const catBSection = page
      .locator(`section[aria-label="Scale ${STAMP}"]`)
      .getByRole("link", { name: new RegExp(CAT_B) });
    if (await catBSection.isVisible()) {
      await catBSection.click();
      await page.waitForURL(/\/admin\/categories\//);
      const removeBtn = page.getByRole("button", { name: "አስወግድ" }).first();
      if (await removeBtn.isVisible()) {
        await removeBtn.click();
      }
      await page.getByRole("button", { name: "ሰርዝ" }).click();
      await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
      await page.waitForURL(/\/admin\/categories$/);
    }
    const catASection = page
      .locator(`section[aria-label="Scale ${STAMP}"]`)
      .getByRole("link", { name: new RegExp(CAT_A) });
    if (await catASection.isVisible()) {
      await catASection.click();
      await page.waitForURL(/\/admin\/categories\//);
      await page.getByRole("button", { name: "ሰርዝ" }).click();
      await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
      await page.waitForURL(/\/admin\/categories$/);
    }
    const groupSection = page.locator(`section[aria-label="Scale ${STAMP}"]`);
    if (await groupSection.isVisible()) {
      await groupSection.getByRole("button", { name: "ሰርዝ" }).click();
      await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
    }
    await expect(page.locator(`section[aria-label="Scale ${STAMP}"]`)).toHaveCount(0);
  }
});

test("contribute → admin approve → published", async ({ page }) => {
  // 1. Public submission
  await page.goto("/contribute");
  await page.getByLabel(/የመዝሙሩ ርዕስ/).fill(TITLE);
  await page.getByLabel(/ዘማሪ \/ መዘምራን/).fill(ARTIST);
  await page
    .getByPlaceholder(/የቁጥሩ መስመሮች/)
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
