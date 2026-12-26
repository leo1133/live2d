import { test, expect } from "../../../src/fixtures/baseTest.js";
import { menuData } from "../../../src/test-data/common/menuData.js";
import { UI_ROUTES } from "../../../src/config/endpoint.js";

test.describe("Sidebar Navigation Menu — Data-Driven Suite (menuData.js)", () => {
  test.beforeEach(async ({ page, sidebar }) => {
    await page.goto(UI_ROUTES.DASHBOARD, { waitUntil: "load" });
    await sidebar.container.waitFor({ state: "visible", timeout: menuData.timeouts.navigation });
  });

  for (const item of menuData.MENU_ITEMS) {
    test(`[MENU-${item.key}] Click Sidebar "${item.parent} > ${item.label}" navigates to expected URL & Active state`, async ({
      page,
      sidebar,
    }) => {
      await sidebar.navigateTo(item.parent, item.label);
      await expect(page).toHaveURL(item.urlPattern);
      await expect(sidebar.getSubMenu(item.label)).toBeVisible({ timeout: menuData.timeouts.visibility });
    });
  }
});
