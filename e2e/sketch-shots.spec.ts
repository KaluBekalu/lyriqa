// Screenshot each sketch variant. Only runs when SKETCH_SHOT_DIR is set:
// SKETCH_SHOT_DIR=/tmp/shots npx playwright test e2e/sketch-shots.spec.ts
import { test } from "@playwright/test";
import path from "node:path";

const OUT = process.env.SKETCH_SHOT_DIR;
const SKETCH = path.resolve(".planning/sketches/001-design-language/index.html");

test("capture sketch variants", async ({ page }) => {
  test.skip(!OUT, "SKETCH_SHOT_DIR not set");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`file://${SKETCH}`);
  await page.waitForTimeout(1200); // webfonts

  for (const v of ["a", "b", "c"]) {
    await page.getByRole("button", { name: new RegExp(`^${v}:`, "i") }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/variant-${v}.png`, fullPage: true });
  }
});
