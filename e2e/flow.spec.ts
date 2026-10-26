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
  test.setTimeout(90_000);

  const GROUP = `ቅኝት ${STAMP}`;
  const GROUP_LATIN = `Scale ${STAMP}`;
  const CAT_A = `ትዝታ ${STAMP}`;
  const CAT_B = `ባቲ ${STAMP}`;
  const CAT_A_LATIN = `Tizita ${STAMP}`;
  const CAT_B_LATIN = `Bati ${STAMP}`;

  // ── Step 1: Login ────────────────────────────────────────────────────────
  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);

  // ── Step 2: /admin/categories → create a single-choice group card ────────
  await page.goto("/admin/categories");
  // open the create card
  await page.getByRole("button", { name: "+ ቡድን ጨምር" }).click();
  // fill the create form — scope to the card that contains "የቡድን ስም (ግዕዝ)" to avoid
  // matching edit forms on other cards once multiple groups exist
  const createGroupForm = page.locator("form", { has: page.getByLabel("የቡድን ስም (ግዕዝ)") });
  await createGroupForm.getByLabel("የቡድን ስም (ግዕዝ)").fill(GROUP);
  await createGroupForm.getByLabel("Name (Latin)", { exact: true }).fill(GROUP_LATIN);
  await page.getByRole("checkbox", { name: /ነጠላ ምርጫ/ }).check();
  await page.getByRole("button", { name: "አስቀምጥ" }).click();
  // the new group card should appear with the group name
  await expect(page.getByRole("link", { name: GROUP })).toBeVisible();

  // ── Step 3: Open group page → create CAT_A and CAT_B ────────────────────
  // click the group title link to navigate to /admin/categories/<id>
  await page.getByRole("link", { name: GROUP }).click();
  await page.waitForURL(/\/admin\/categories\/[^/]+$/);

  // create CAT_A (use exact: true to avoid matching "የቡድን ስም (ግዕዝ)" on the rename form)
  await page.getByLabel("ስም (ግዕዝ)", { exact: true }).fill(CAT_A);
  await page.getByLabel("Name (Latin)", { exact: true }).last().fill(CAT_A_LATIN);
  await page.getByRole("button", { name: "+ ምድብ ጨምር" }).click();
  await expect(page.getByRole("link", { name: CAT_A })).toBeVisible();

  // create CAT_B
  await page.getByLabel("ስም (ግዕዝ)", { exact: true }).fill(CAT_B);
  await page.getByLabel("Name (Latin)", { exact: true }).last().fill(CAT_B_LATIN);
  await page.getByRole("button", { name: "+ ምድብ ጨምር" }).click();
  await expect(page.getByRole("link", { name: CAT_B })).toBeVisible();

  // ── Step 4: CAT_A song page → add song ──────────────────────────────────
  await page.getByRole("link", { name: CAT_A }).click();
  await page.waitForURL(/\/admin\/categories\/[^/]+\/[^/]+$/);

  await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
  await page.keyboard.press("Enter");
  await page.waitForURL(/[?&]q=eyulign/);
  await page.locator(".row-hover", { hasText: /እዩልኝ/ }).first().getByRole("button", { name: "ጨምር" }).click();

  try {
    // member count heading: "መዝሙሮች (1)"
    await expect(page.locator("h2", { hasText: /መዝሙሮች/ })).toContainText("(1)");
    // the song row has an አስወግድ button
    await expect(
      page.locator(".row-hover", { hasText: /እዩልኝ/ }).getByRole("button", { name: "አስወግድ" })
    ).toBeVisible();

    // stats check: group card on index should show "1 መዝሙር" (distinct count)
    await page.goto("/admin/categories");
    await expect(
      page.locator(".bg-paper").filter({ has: page.getByRole("link", { name: GROUP }) }).getByText(/1 መዝሙር/)
    ).toBeVisible();

    // ── Step 5: CAT_B song page → move hint → add song ──────────────────────
    // navigate back to group page and click CAT_B
    await page.getByRole("link", { name: GROUP }).click();
    await page.waitForURL(/\/admin\/categories\/[^/]+$/);
    await page.getByRole("link", { name: CAT_B }).click();
    await page.waitForURL(/\/admin\/categories\/[^/]+\/[^/]+$/);

    await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
    await page.keyboard.press("Enter");
    await page.waitForURL(/[?&]q=eyulign/);
    // single-choice hint: the song is currently in CAT_A
    await expect(page.getByText(`ከ«${CAT_A}» ይዛወራል`)).toBeVisible();
    await page.locator(".row-hover", { hasText: /እዩልኝ/ }).first().getByRole("button", { name: "ጨምር" }).click();
    // song now in CAT_B
    await expect(
      page.locator(".row-hover", { hasText: /እዩልኝ/ }).getByRole("button", { name: "አስወግድ" })
    ).toBeVisible();

    // ── Step 6: Back on group page: CAT_A should show "0 መዝሙር" ──────────────
    // breadcrumb: ምድቦች › GROUP_NAME — click GROUP_NAME to go to the group page
    await page.getByRole("link", { name: GROUP }).first().click();
    await page.waitForURL(/\/admin\/categories\/[^/]+$/);
    await expect(
      page.locator(".row-hover", { hasText: CAT_A }).getByText("0 መዝሙር")
    ).toBeVisible();

    // ── Step 7: Public checks ────────────────────────────────────────────────
    await page.goto("/categories");
    await expect(page.getByRole("heading", { name: GROUP })).toBeVisible();
    await page
      .locator("section", { has: page.getByRole("heading", { name: GROUP }) })
      .getByRole("link", { name: new RegExp(CAT_B) })
      .click();
    await expect(page.getByText(GROUP)).toBeVisible(); // kicker shows group name
    await expect(page.getByRole("link", { name: /እዩልኝ/ })).toBeVisible();
  } finally {
    // ── Step 8: Cleanup ──────────────────────────────────────────────────────
    // 8a: remove membership on CAT_B's page
    await page.goto("/admin/categories");
    const groupLink = page.getByRole("link", { name: GROUP }).first();
    if (await groupLink.isVisible()) {
      await groupLink.click();
      await page.waitForURL(/\/admin\/categories\/[^/]+$/);

      const catBLink = page.getByRole("link", { name: CAT_B });
      if (await catBLink.isVisible()) {
        await catBLink.click();
        await page.waitForURL(/\/admin\/categories\/[^/]+\/[^/]+$/);
        const removeBtn = page.locator(".row-hover", { hasText: /እዩልኝ/ }).getByRole("button", { name: "አስወግድ" });
        if (await removeBtn.isVisible()) {
          await removeBtn.click();
        }
        // go back to group page (click group name in breadcrumb)
        await page.getByRole("link", { name: GROUP }).first().click();
        await page.waitForURL(/\/admin\/categories\/[^/]+$/);
      }

      // 8b: delete CAT_B from the group page
      const catBRow = page.locator(".row-hover", { hasText: CAT_B });
      if (await catBRow.isVisible()) {
        await catBRow.getByRole("button", { name: "ሰርዝ" }).click();
        await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
        await expect(catBRow).toHaveCount(0);
      }

      // 8c: delete CAT_A from the group page
      const catARow = page.locator(".row-hover", { hasText: CAT_A });
      if (await catARow.isVisible()) {
        await catARow.getByRole("button", { name: "ሰርዝ" }).click();
        await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
        await expect(catARow).toHaveCount(0);
      }
    }

    // 8d: delete the group from the index
    await page.goto("/admin/categories");
    // target the specific card div by its inner GROUP link (the card contains the link as a child)
    const groupCardDiv = page.locator(".bg-paper").filter({
      has: page.getByRole("link", { name: GROUP }),
    });
    if (await groupCardDiv.isVisible()) {
      await groupCardDiv.getByRole("button", { name: "ሰርዝ" }).click();
      await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
    }
    // assert the group card is gone
    await expect(
      page.locator(".bg-paper").filter({ has: page.getByRole("link", { name: GROUP }) })
    ).toHaveCount(0);
  }
});

test("contribute → admin approve → published", async ({ page }) => {
  // 1. Public submission
  await page.goto("/contribute");
  // singer search: a name that isn't found is offered as a new singer
  await page.getByLabel(/ዘማሪ \/ መዘምራን/).fill(ARTIST);
  await page.getByRole("option", { name: /እንደ አዲስ ዘማሪ ጨምር/ }).click();
  // a Ge'ez-script language asks for the Ge'ez title (plus an optional Latin one)
  await page.getByLabel(/^ቋንቋ/).selectOption({ label: "አማርኛ" });
  await page.getByLabel(/ርዕስ \(ግዕዝ\)/).fill(TITLE);
  await page
    .getByPlaceholder(/የቁጥሩ መስመሮች/)
    .first()
    .fill("የመጀመሪያ መስመር\nሁለተኛ መስመር");
  await page.getByRole("button", { name: /ክፍል ጨምር/ }).click();
  await page.getByRole("menuitem", { name: /^አዝማች ·/ }).click();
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
