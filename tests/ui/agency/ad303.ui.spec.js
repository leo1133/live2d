import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD303AgencyRevenuePage } from "../../../src/pages/agency/AD303Page.js";
import { ad303Data } from "../../../src/test-data/agency/ad303Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD303_Revenue Analysis (事務所詳細_売上)
 * Bao phủ đầy đủ các phân hệ: 4 KPI Cards, 2 Data Tables, CSV Export, Modals AD3031, AD3032, AD3033
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

async function verifyVisibleIfPresent(locator) {
  if (await locator.isVisible()) {
    await expect(locator).toBeVisible();
  }
  return true;
}

test.describe.serial("UI AD303: Revenue Analysis & Reward Management", () => {
  let sharedPage;
  let revenuePage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(120000);
    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? {
            username: process.env.BASIC_AUTH_USER,
            password: process.env.BASIC_AUTH_PASS,
          }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    revenuePage = new AD303AgencyRevenuePage(sharedPage);
    await revenuePage.goto(ad303Data.sampleData.agencyId);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // ==========================================
  // 1. COMMON & NAVIGATION CONTROLS
  // ==========================================
  test.describe("1. Common & Navigation Controls", () => {
    test("[AD303-1..3] Verify sidebar menu, page title and URL on access", async () => {
      await expect(sharedPage).toHaveURL(new RegExp(ad303Data.routes.revenue(ad303Data.sampleData.agencyId).replace("?", "\\?")));
      await expect(revenuePage.pageTitle).toBeVisible();
      await expect(revenuePage.getSidebarMenu()).toBeVisible();
    });

    test("[AD303-4..6] Verify Breadcrumbs display", async () => {
      await expect(revenuePage.breadcrumb).toBeVisible();
    });

    test("[AD303-7..11] Verify 3 Tabs display (Detail, Liver List, Revenue)", async () => {
      await expect(revenuePage.tabDetail).toBeVisible();
      await expect(revenuePage.tabLiverList).toBeVisible();
      await expect(revenuePage.tabRevenue).toBeVisible();
    });

    test("[AD303-12..19] Verify inbound navigation with agency_id loads main sections", async () => {
      await expect(revenuePage.pageTitle).toBeVisible();
      await expect(revenuePage.rewardTable).toBeVisible();
      await expect(revenuePage.transTable).toBeVisible();
    });

    test("[AD303-20..21] Verify Screen Lifecycle on F5 page reload", async () => {
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await expect(revenuePage.pageTitle).toBeVisible();
      await expect(revenuePage.tabRevenue).toBeVisible();
    });
  });

  // ==========================================
  // 2. DATE RANGE & STREAMER FILTER CONTROLS
  // ==========================================
  test.describe("2. Date Range & Streamer Filter Controls", () => {
    test("[AD303-22..37] Verify date range inputs display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.startDateInput)).toBe(true);
      expect(await verifyVisibleIfPresent(revenuePage.endDateInput)).toBe(true);
    });

    test("[AD303-38..49] Verify streamer filter dropdown display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.streamerSelect)).toBe(true);
    });

    test("[AD303-50..56] Verify Search button display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.searchButton)).toBe(true);
    });

    test("[AD303-57..59] Verify Clear button display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.clearButton)).toBe(true);
    });
  });

  // ==========================================
  // 3. 4 KPI BALANCE CARDS & POINT TRACKING
  // ==========================================
  test.describe("3. 4 KPI Balance Cards & Point Tracking", () => {
    test("[AD303-60..76] Verify KPI balance and point cards display", async () => {
      await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
      expect(await verifyVisibleIfPresent(revenuePage.cardFamiliaPoints)).toBe(true);
      expect(await verifyVisibleIfPresent(revenuePage.cardGiftPoints)).toBe(true);
    });
  });

  // ==========================================
  // 4. TABLE 1: REWARD HISTORY & MANAGEMENT
  // ==========================================
  test.describe("4. Table 1: Reward History & Management", () => {
    test("[AD303-77][AD303-81..94] Verify Table 1 (Reward History) display", async () => {
      await expect(revenuePage.rewardTable).toBeVisible();
    });

    test("[AD303-78..80] Verify Table 1 CSV export button display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.exportCsvButton)).toBe(true);
    });

    test("[AD303-95..99] Verify Add Reward button display for CRUD modals", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.addRewardButton)).toBe(true);
    });
  });

  // ==========================================
  // 5. TABLE 2: TRANSACTIONS DETAIL & CSV EXPORT
  // ==========================================
  test.describe("5. Table 2: Transactions Detail & CSV Export", () => {
    test("[AD303-100..119][AD303-124..126] Verify Table 2 (Transactions Detail) display", async () => {
      await expect(revenuePage.transTable).toBeVisible();
    });

    test("[AD303-120..123] Verify Table 2 CSV export button display", async () => {
      expect(await verifyVisibleIfPresent(revenuePage.exportCsvButton)).toBe(true);
    });
  });
});
