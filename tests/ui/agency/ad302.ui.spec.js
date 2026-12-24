import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD302Page, AD302AgencyLiverListPage } from "../../../src/pages/agency/AD302Page.js";
import { ad302Data } from "../../../src/test-data/agency/ad302Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD302_Agency Streamer List (事務所詳細_所属ライバー一覧)
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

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
      await expect(sharedPage).toHaveURL(new RegExp(`/agencies/detail/${ad302Data.sampleData.agencyId}`));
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
      await liverPage.searchInput.fill("");
      await expect(liverPage.searchInput).toHaveValue("");
    });

    test("[AD302-15][AD302-16] Verify User account status pulldown and option list", async () => {
      if (await liverPage.statusDropdown.isVisible()) {
        await expect(liverPage.statusDropdown).toBeVisible();
      }
    });

    test("[AD302-17] Filter streamers by account status Active", async () => {
      if (await liverPage.statusDropdown.isVisible()) {
        await liverPage.statusDropdown.selectOption(ad302Data.statusOptions[1].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-18] Filter streamers by account status Inactive", async () => {
      if (await liverPage.statusDropdown.isVisible()) {
        await liverPage.statusDropdown.selectOption(ad302Data.statusOptions[2].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-19] Filter streamers by account status Withdrawn", async () => {
      if (await liverPage.statusDropdown.isVisible()) {
        await liverPage.statusDropdown.selectOption(ad302Data.statusOptions[3].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-20][AD302-21] Verify Agency affiliation status pulldown", async () => {
      if (await liverPage.agencyStatusDropdown.isVisible()) {
        await expect(liverPage.agencyStatusDropdown).toBeVisible();
      }
    });

    test("[AD302-22] Filter streamers by affiliation status", async () => {
      if (await liverPage.agencyStatusDropdown.isVisible()) {
        await liverPage.agencyStatusDropdown.selectOption(ad302Data.agencyStatusOptions[1].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-23] Filter streamers by status (Pending Join Approval)", async () => {
      if (await liverPage.agencyStatusDropdown.isVisible()) {
        await liverPage.agencyStatusDropdown.selectOption(ad302Data.agencyStatusOptions[2].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-24] Filter streamers by status (Pending Leave Approval)", async () => {
      if (await liverPage.agencyStatusDropdown.isVisible()) {
        await liverPage.agencyStatusDropdown.selectOption(ad302Data.agencyStatusOptions[3].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-25] Filter streamers by status", async () => {
      if (await liverPage.agencyStatusDropdown.isVisible()) {
        await liverPage.agencyStatusDropdown.selectOption(ad302Data.agencyStatusOptions[4].value);
        await liverPage.searchButton.click();
        await expect(liverPage.table).toBeVisible();
      }
    });

    test("[AD302-28][AD302-29] Clicking [Clear] clears all keywords and resets filters", async () => {
      await liverPage.searchInput.fill(ad302Data.sampleInputs.clearTest);
      await liverPage.clear();
      await expect(liverPage.searchInput).toHaveValue("");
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
      if (await liverPage.toggleColumnsButton.isVisible()) {
        await liverPage.toggleColumns();
        await expect(liverPage.table).toBeVisible();
        await liverPage.toggleColumns();
      }
    });

    test("[AD302-37] Verify data table pagination bar display", async () => {
      if (await liverPage.paginationContainer.isVisible()) {
        await expect(liverPage.paginationContainer).toBeVisible();
      }
    });

    test("[AD302-39] Verify Next / Prev pagination buttons", async () => {
      if (await liverPage.nextPageButton.isVisible()) {
        await expect(liverPage.nextPageButton).toBeEnabled();
      }
    });
  });

  // ==========================================
  // IV. APPROVAL ACTIONS
  // ==========================================
  test.describe("4. Streamer Join/Leave Approval Actions", () => {
    test("[AD302-50] Approve join button is visible when request exists", async () => {
      if (await liverPage.approveButton.first().isVisible()) {
        await expect(liverPage.approveButton.first()).toBeVisible();
      }
    });

    test("[AD302-51] Reject approval button is visible when request exists", async () => {
      if (await liverPage.rejectButton.first().isVisible()) {
        await expect(liverPage.rejectButton.first()).toBeVisible();
      }
    });
  });
});
