// One-off screenshot capture — only runs when SHOT_DIR is set:
// SHOT_DIR=shots npx playwright test e2e/screenshots.spec.ts
import { test } from "@playwright/test";

const OUT = process.env.SHOT_DIR;

test("capture screenshots", async ({ page }) => {
  test.skip(!OUT, "SHOT_DIR not set");
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto("/");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/01-home.png`, fullPage: true });

  await page.goto("/songs/eyulign");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/02-song.png`, fullPage: true });

  await page.goto("/songs/eyulign/present");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/03-present.png` });

  await page.goto("/contribute");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/04-contribute.png`, fullPage: true });

  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/05-admin.png`, fullPage: true });

  await page.goto("/artists/nigat-terara");
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/06-artist.png`, fullPage: true });
});
