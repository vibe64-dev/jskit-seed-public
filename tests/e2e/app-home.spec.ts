import { expect, test } from "@playwright/test";

const BASE_URL = String(process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:5173").replace(/\/+$/u, "");

const viewports = [
  { name: "compact", width: 390, height: 844 },
  { name: "medium", width: 768, height: 1024 },
  { name: "expanded", width: 1280, height: 900 }
];

test.describe("public App home page", () => {
  for (const viewport of viewports) {
    test(`${viewport.name} loads and refreshes without login`, async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error));

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${BASE_URL}/`);

      await expect(page).not.toHaveURL(/\/auth(?:\/|$)/u);
      await expect(page.getByRole("heading", { name: "App", exact: true })).toBeVisible({ timeout: 15_000 });

      await page.reload();

      await expect(page).not.toHaveURL(/\/auth(?:\/|$)/u);
      await expect(page.getByRole("heading", { name: "App", exact: true })).toBeVisible({ timeout: 15_000 });
      expect(pageErrors).toEqual([]);
    });
  }

  test("settings omits the redundant shell header", async ({ page }) => {
    await page.goto(`${BASE_URL}/home/settings/general`);

    await expect(page.locator(".settings-shell > header")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Navigation", exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Configure shell behavior for this surface.", { exact: true })).toHaveCount(0);
  });
});
