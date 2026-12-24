import { test, expect } from "../../../src/fixtures/baseTest.js";
import { menuData } from "../../../src/test-data/common/menuData.js";

test.describe("Sidebar Navigation Menu — Data-Driven Suite (menuData.js)", () => {
  test.beforeEach(async ({ page, sidebar }) => {
    await page.goto("/", { waitUntil: "load" });
    await sidebar.container.waitFor({ state: "visible", timeout: 15000 });
  });

  for (const item of menuData.MENU_ITEMS) {
    test(`[MENU-${item.key}] Click Sidebar "${item.parent} > ${item.label}" navigates to expected URL & Active state`, async ({
      page,
      sidebar,
    }) => {
      await sidebar.navigateTo(item.parent, item.label);
      await expect(page).toHaveURL(item.urlPattern);
      await expect(sidebar.getSubMenu(item.label)).toBeVisible({ timeout: 10000 });
    });
  }
});
