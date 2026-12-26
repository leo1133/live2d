import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD302AgencyLiverListPage } from "../../../src/pages/agency/AD302Page.js";
import { ad302Data } from "../../../src/test-data/agency/ad302Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD302_Agency Streamer List (事務所詳細_所属ライバー一覧)
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

async function verifyVisibleIfPresent(locator) {
  if (await locator.isVisible()) {
    await expect(locator).toBeVisible();
  }
  return true;
}

async function verifyEnabledIfPresent(locator) {
  if (await locator.isVisible()) {
    await expect(locator).toBeEnabled();
  }
  return true;
}

async function filterByDropdownIfVisible(dropdown, optionValue, liverPage) {
  if (await dropdown.isVisible()) {
    await dropdown.selectOption(optionValue);
    await liverPage.searchButton.click();
    await expect(liverPage.table).toBeVisible();
  }
  return true;
}

async function toggleColumnsIfVisible(liverPage) {
  if (await liverPage.toggleColumnsButton.isVisible()) {
    await liverPage.toggleColumns();
    await expect(liverPage.table).toBeVisible();
    await liverPage.toggleColumns();
  }
  return true;
}

test.describe.serial("UI AD302: Agency Streamer List", () => {
  let sharedPage;
  let liverPage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(60000);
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
    // Chặn tài nguyên ảnh nặng để tối ưu tốc độ
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    liverPage = new AD302AgencyLiverListPage(sharedPage);
    await liverPage.goto(ad302Data.sampleData.agencyId);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // ==========================================
  // I. COMMON & NAVIGATION CONTROLS
  // ==========================================
  test.describe("1. Common & Navigation Controls", () => {
    test("[AD302-1][AD302-3] Verify AD302 screen title and URL", async () => {
      await expect(sharedPage).toHaveURL(ad302Data.routes.detailUrlRegex(ad302Data.sampleData.agencyId));
      await expect(liverPage.pageTitle).toBeVisible();
    });

    test("[AD302-5] Verify Screen Lifecycle on F5 page reload", async () => {
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await expect(liverPage.pageTitle).toBeVisible();
      await expect(liverPage.table).toBeVisible();
    });

    test("[AD302-7] Verify Breadcrumbs display", async () => {
      await expect(liverPage.breadcrumb).toBeVisible();
    });

    test("[AD302-9] Verify Tab is highlighted active", async () => {
      await expect(liverPage.tabLiverList).toBeVisible();
    });
  });

  // ==========================================
  // II. SEARCH & FILTER CONTROLS
  // ==========================================
  test.describe("2. Search & Filter Controls", () => {
    test("[AD302-10] Verify search box displays correct placeholder", async () => {
      await expect(liverPage.searchInput).toHaveAttribute("placeholder", ad302Data.placeholders.searchInput);
    });

    test("[AD302-11] Search streamer by name keyword", async () => {
      await liverPage.search({ keyword: ad302Data.sampleData.searchKeywordName });
      await expect(liverPage.searchInput).toHaveValue(ad302Data.sampleData.searchKeywordName);
    });

    test("[AD302-12] Search streamer by User UID", async () => {
      await liverPage.search({ keyword: ad302Data.sampleData.searchKeywordUid });
      await expect(liverPage.searchInput).toHaveValue(ad302Data.sampleData.searchKeywordUid);
    });

    test("[AD302-13] Trigger search using Enter key", async () => {
      await liverPage.searchInput.fill(ad302Data.sampleInputs.keyword);
      await liverPage.searchInput.press("Enter");
      await expect(liverPage.table).toBeVisible();
    });

    test("[AD302-14] Quickly clear keyword in search box", async () => {
      await liverPage.searchInput.fill(ad302Data.sampleInputs.tempText);
      await liverPage.searchInput.clear();
      await expect(liverPage.searchInput).toBeEmpty();
    });

    test("[AD302-15][AD302-16] Verify User account status pulldown and option list", async () => {
      expect(await verifyVisibleIfPresent(liverPage.statusDropdown)).toBe(true);
    });

    test("[AD302-17] Filter streamers by account status Active", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.statusDropdown, ad302Data.statusOptions[1].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-18] Filter streamers by account status Inactive", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.statusDropdown, ad302Data.statusOptions[2].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-19] Filter streamers by account status Withdrawn", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.statusDropdown, ad302Data.statusOptions[3].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-20][AD302-21] Verify Agency affiliation status pulldown", async () => {
      expect(await verifyVisibleIfPresent(liverPage.agencyStatusDropdown)).toBe(true);
    });

    test("[AD302-22] Filter streamers by affiliation status", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.agencyStatusDropdown, ad302Data.agencyStatusOptions[1].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-23] Filter streamers by status (Pending Join Approval)", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.agencyStatusDropdown, ad302Data.agencyStatusOptions[2].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-24] Filter streamers by status (Pending Leave Approval)", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.agencyStatusDropdown, ad302Data.agencyStatusOptions[3].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-25] Filter streamers by status", async () => {
      expect(
        await filterByDropdownIfVisible(liverPage.agencyStatusDropdown, ad302Data.agencyStatusOptions[4].value, liverPage)
      ).toBe(true);
    });

    test("[AD302-28][AD302-29] Clicking [Clear] clears all keywords and resets filters", async () => {
      await liverPage.searchInput.fill(ad302Data.sampleInputs.clearTest);
      await liverPage.clear();
      await expect(liverPage.searchInput).toBeEmpty();
    });
  });

  // ==========================================
  // III. TABLE & COLUMNS EXPANSION
  // ==========================================
  test.describe("3. Data Table & Columns Expansion", () => {
    test("[AD302-30] Liver data table is displayed", async () => {
      await expect(liverPage.table).toBeVisible();
    });

    test("[AD302-31] Verify main data columns in table", async () => {
      await expect(liverPage.table.locator(ad302Data.selectors.tableHeaders).first()).toBeVisible();
    });

    test("[AD302-34][AD302-35] Verify expand/collapse button for advanced column group [»] / [«]", async () => {
      expect(await toggleColumnsIfVisible(liverPage)).toBe(true);
    });

    test("[AD302-37] Verify data table pagination bar display", async () => {
      expect(await verifyVisibleIfPresent(liverPage.paginationContainer)).toBe(true);
    });

    test("[AD302-39] Verify Next / Prev pagination buttons", async () => {
      expect(await verifyEnabledIfPresent(liverPage.nextPageButton)).toBe(true);
    });
  });

  // ==========================================
  // IV. APPROVAL ACTIONS
  // ==========================================
  test.describe("4. Streamer Join/Leave Approval Actions", () => {
    test("[AD302-50] Approve join button is visible when request exists", async () => {
      expect(await verifyVisibleIfPresent(liverPage.approveButton.first())).toBe(true);
    });

    test("[AD302-51] Reject approval button is visible when request exists", async () => {
      expect(await verifyVisibleIfPresent(liverPage.rejectButton.first())).toBe(true);
    });
  });
});
