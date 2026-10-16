import { test, expect } from "@playwright/test";

test("defaults to Amharic with no cookie", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "am");
  await expect(
    page.getByRole("navigation").first().getByText("መዝሙሮች")
  ).toBeVisible();
});

test("toggle switches chrome to English and persists across reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /EN/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("navigation").first().getByText("Songs", { exact: true })
  ).toBeVisible();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // and back to Amharic
  await page.getByRole("button", { name: /አማ/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "am");
});
