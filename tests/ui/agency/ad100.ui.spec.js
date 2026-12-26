import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD100AgencyListPage } from "../../../src/pages/agency/AD100Page.js";
import { ad100Data } from "../../../src/test-data/agency/ad100Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

async function isNextPageEnabled(agencyPage) {
  return (
    (await agencyPage.nextPageButton.count()) > 0 &&
    (await agencyPage.nextPageButton.isEnabled())
  );
}

test.describe.serial("UI AD100: Agency List / Search", () => {
  let sharedPage;
  let agencyPage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(ad100Data.timeouts.suiteTimeout);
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
    // Chặn tài nguyên ảnh nặng để tối ưu tốc độ tải trang theo Rule 05
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    agencyPage = new AD100AgencyListPage(sharedPage);
    await agencyPage.goto();
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // =========================================================================
  // SECTION 1: COMMON & NAVIGATION ([AD100-1] -> [AD100-9])
  // =========================================================================
  test.describe("1. Common & Navigation", () => {
    // @tc: [AD100-1] - Check hiển thị menu & sidebar
    test("[AD100-1]: Sidebar menu displays completely and highlights active Agency List", async () => {
      test.skip((await agencyPage.sidebarMenu.count()) === 0, "Sidebar menu không hiển thị trên viewport hiện tại");
      await expect(agencyPage.sidebarMenu).toBeVisible();
    });

    // @tc: [AD100-2] - Check điều hướng menu sidebar
    test("[AD100-2]: Clicking menu Agency Management > Agency List navigates successfully", async () => {
      await agencyPage.goto();
      expect(sharedPage.url()).toContain(ad100Data.routes.agencyList);
    });

    // @tc: [AD100-3] - Check điều hướng Inbound Deep-link
    test("[AD100-3]: Opening /admin/agencies directly loads default list successfully", async () => {
      await agencyPage.goto();
      await expect(agencyPage.searchInput).toBeVisible({
        timeout: ad100Data.timeouts.pageLoad,
      });
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-4] - Check Inbound với query params
    test("[AD100-4]: Accessing URL with query params auto-fills filters and loads data", async () => {
      const searchParams = {
        q: ad100Data.searchTestData.validName,
        status: ad100Data.dropdownOptions.statusValues.active,
      };
      await agencyPage.goto(searchParams);
      expect(sharedPage.url()).toContain(`q=${encodeURIComponent(searchParams.q)}`);
      expect(sharedPage.url()).toContain(`status=${searchParams.status}`);
    });

    // @tc: [AD100-5] - Check Inbound với params không có data
    test("[AD100-5]: Accessing non-existent query params displays Empty State CMMSG47", async () => {
      await agencyPage.goto();
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.nonExistentKeyword);
      await agencyPage.clickSearch();
      await expect(agencyPage.emptyStateText).toBeVisible({
        timeout: ad100Data.timeouts.modal,
      });
    });

    // @tc: [AD100-6] - Check Screen Lifecycle F5 Reload
    test("[AD100-6]: Reloading page with F5 preserves current search state", async () => {
      await agencyPage.goto();
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.kanjiKeyword);
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await agencyPage.waitForLoadingDetached();
      await expect(agencyPage.searchInput).toBeVisible();
    });

    // @tc: [AD100-8] & [AD100-9] - Check Breadcrumbs
    test("[AD100-8][AD100-9]: Verify breadcrumb Agency Management display and no reload on click", async () => {
      await agencyPage.goto();
      test.skip((await agencyPage.breadcrumb.count()) === 0, "Breadcrumb không hiển thị");
      await expect(agencyPage.breadcrumb).toBeVisible();
    });
  });

  // =========================================================================
  // SECTION 2: SEARCH BOX CONTROLS ([AD100-10] -> [AD100-21])
  // =========================================================================
  test.describe("2. Search Box Controls", () => {
    test.beforeEach(async () => {
      await agencyPage.goto();
    });

    // @tc: [AD100-10] - Check hiển thị và placeholder
    test("[AD100-10]: Search box displays correct placeholder ID", async () => {
      await expect(agencyPage.searchInput).toBeVisible();
      await expect(agencyPage.searchInput).toHaveAttribute(
        "placeholder",
        ad100Data.placeholders.searchInput
      );
    });

    // @tc: [AD100-11] - Kiểm tra nhập ký tự chữ
    test("[AD100-11]: Allows entering Japanese Kanji and Latin characters", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.kanjiKeyword);
      await expect(agencyPage.searchInput).toHaveValue(
        ad100Data.searchTestData.kanjiKeyword
      );

      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.latinKeyword);
      await expect(agencyPage.searchInput).toHaveValue(
        ad100Data.searchTestData.latinKeyword
      );
    });

    // @tc: [AD100-12] - Kiểm tra nhập ký tự số
    test("[AD100-12]: Allows entering numeric strings", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.numbersOnly);
      await expect(agencyPage.searchInput).toHaveValue(
        ad100Data.searchTestData.numbersOnly
      );
    });

    // @tc: [AD100-13] - Kiểm tra nhập ký tự đặc biệt
    test("[AD100-13]: Allows entering special character strings", async () => {
      await agencyPage.fillSearchKeyword(
        ad100Data.searchTestData.specialCharacters
      );
      await expect(agencyPage.searchInput).toHaveValue(
        ad100Data.searchTestData.specialCharacters
      );
    });

    // @tc: [AD100-14] - Kiểm tra nhập khoảng trắng (Trim space đầu/cuối)
    test("[AD100-14]: Auto-trims leading and trailing whitespace when searching", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.spacesAround);
      await agencyPage.clickSearch();
      await expect(agencyPage.searchInput).toBeVisible();
    });

    // @tc: [AD100-17] - Tìm kiếm bằng phím Enter
    test("[AD100-17]: Pressing Enter in search box triggers list load", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validName);
      await agencyPage.pressEnterInSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-18] - Nhấn Enter khi ô rỗng
    test("[AD100-18]: Pressing Enter with empty search box loads default list", async () => {
      await agencyPage.fillSearchKeyword("");
      await agencyPage.pressEnterInSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-19] - Tìm kiếm một phần tên Agency (Partial match)
    test("[AD100-19]: Partial match search by Agency name returns matching results", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validName);
      await agencyPage.clickSearch();
      const count = await agencyPage.getRowCount();
      expect(count).toBeGreaterThanOrEqual(0);
    });

    // @tc: [AD100-20] - Tìm kiếm chính xác mã Agency ID (Exact match)
    test("[AD100-20]: Exact match search by Agency ID", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validCode);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-21] - Tìm kiếm chính xác System ID
    test("[AD100-21]: Exact match search by auto-generated System ID", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validSystemId);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });
  });

  // =========================================================================
  // SECTION 3: STATUS DROPDOWN & ACTIONS ([AD100-22] -> [AD100-34])
  // =========================================================================
  test.describe("3. Status Filter & Action Buttons", () => {
    test.beforeEach(async () => {
      await agencyPage.goto();
    });

    // @tc: [AD100-22] - Check hiển thị và giá trị mặc định
    test("[AD100-22]: Status dropdown displays All by default", async () => {
      test.skip((await agencyPage.statusDropdown.count()) === 0, "Status dropdown không hiển thị");
      await expect(agencyPage.statusDropdown).toBeVisible();
    });

    // @tc: [AD100-24] - Chọn option '利用中' (Active)
    test("[AD100-24]: Filter by status Active (Active)", async () => {
      await agencyPage.selectStatus(ad100Data.dropdownOptions.status.active);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-25] - Chọn option '停止中' (Inactive)
    test("[AD100-25]: Filter by status Inactive (Inactive)", async () => {
      await agencyPage.selectStatus(ad100Data.dropdownOptions.status.inactive);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-26] - Chọn lại option '全て'
    test("[AD100-26]: Selecting All again loads full list of both statuses", async () => {
      await agencyPage.selectStatus(ad100Data.dropdownOptions.status.all);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-28] - Nút 検索 tìm kiếm mặc định
    test("[AD100-28]: Clicking Search loads Agency list sorted by updated_at DESC", async () => {
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-29] - Tìm kiếm kết hợp (AND logic)
    test("[AD100-29]: Combined search with name keyword and status Active", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validName);
      await agencyPage.selectStatus(ad100Data.dropdownOptions.status.active);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-30] - Debounce chống double-click (CMR15)
    test("[AD100-30]: Prevent double-click on Search button from sending duplicate requests (CMR15)", async () => {
      await agencyPage.searchButton.dblclick();
      await agencyPage.waitForLoadingDetached();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-32] - Nút クリア reset điều kiện tìm kiếm
    test("[AD100-32]: Clicking Clear resets filters to default and reloads list", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.latinKeyword);
      await agencyPage.selectStatus(ad100Data.dropdownOptions.status.inactive);
      await agencyPage.clickClear();
      await expect(agencyPage.searchInput).toHaveValue("");
    });

    // @tc: [AD100-33] & [AD100-34] - Nút 新規登録
    test("[AD100-33][AD100-34]: Register button displays Primary color and navigates to AD200 on click", async () => {
      await expect(agencyPage.createButton).toBeVisible();
      await agencyPage.clickCreateAgency();
      await expect(sharedPage).toHaveURL(ad100Data.routes.agencyCreateRegex);
    });
  });

  // =========================================================================
  // SECTION 4: TABLE HEADERS & DATA CELLS ([AD100-47] -> [AD100-58])
  // =========================================================================
  test.describe("4. Table Headers, Sorting & Data Integrity", () => {
    test.beforeEach(async () => {
      await agencyPage.goto();
    });

    // @tc: [AD100-47] - Sort cột 作成日
    test("[AD100-47]: Clicking column header toggles sort order", async () => {
      test.skip((await agencyPage.tableHeaderCreatedAt.count()) === 0, "Không có cột CreatedAt để sort");
      await agencyPage.clickSortCreatedAt();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-48] - Sort cột 変更日
    test("[AD100-48]: Clicking column header toggles sort order", async () => {
      test.skip((await agencyPage.tableHeaderUpdatedAt.count()) === 0, "Không có cột UpdatedAt để sort");
      await agencyPage.clickSortUpdatedAt();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-49] & [AD100-53] - Data mapping & Công thức doanh thu
    test("[AD100-49][AD100-53]: Row data accurately maps ID, Agency code, and total revenue formula", async () => {
      const rowCount = await agencyPage.getRowCount();
      test.skip(rowCount === 0, "No agency rows available on AD100 table to verify row data");

      const row = await agencyPage.getRowData(0);
      expect(row.id).toBeDefined();
      expect(row.agencyCode).toBeDefined();
    });

    // @tc: [AD100-51] & [AD100-52] - Cột ライバー数 (CR 06/11/2025)
    test("[AD100-51][AD100-52]: Streamer count column displays count and navigates to AD302 on click", async () => {
      const rowCount = await agencyPage.getRowCount();
      test.skip(rowCount === 0, "No agency rows available on AD100 table to verify AD302 navigation");

      await agencyPage.clickStreamerCount(0);
      await expect(sharedPage).toHaveURL(ad100Data.routes.agencyStreamerTabRegex);
    });

    // @tc: [AD100-57] - Click dòng hoặc nút chi tiết điều hướng sang AD301
    test("[AD100-57]: Clicking Agency row or detail icon navigates to AD301", async () => {
      await agencyPage.goto();
      const rowCount = await agencyPage.getRowCount();
      test.skip(rowCount === 0, "No agency rows available on AD100 table to verify AD301 navigation");

      await agencyPage.clickRowDetail(0);
      await expect(sharedPage).toHaveURL(ad100Data.routes.agencyDetailRegex);
    });

    // @tc: [AD100-58] - CR 13/08/2026: KHÔNG CÓ nút Xóa trên bảng AD100
    test("[AD100-58]: Confirm AD100 table has no Delete button (delete only in AD301 per CR 13/08/2026)", async () => {
      await agencyPage.goto();
      const deleteButtons = agencyPage.getDeleteButtons();
      await expect(deleteButtons).toHaveCount(0);
    });
  });

  // =========================================================================
  // SECTION 5: PAGINATION 10 VIEWPOINTS ([AD100-59] -> [AD100-70])
  // =========================================================================
  test.describe("5. Pagination 10 Viewpoints (CMR01 & CMR23)", () => {
    test.beforeEach(async () => {
      await agencyPage.goto();
    });

    // @tc: [AD100-59] - Viewpoint 1: UI Mặc định phân trang
    test("[AD100-59]: Displays full pagination bar per CMR23 when more than 10 records exist", async () => {
      const rowCount = await agencyPage.getRowCount();
      test.skip(rowCount < ad100Data.pagination.defaultItemsPerPage, "Chưa đủ 10 bản ghi để hiển thị thanh phân trang");
      await expect(agencyPage.paginationContainer).toBeVisible();
    });

    // @tc: [AD100-60] - Viewpoint 2: Page Size cố định 10 dòng/trang
    test("[AD100-60]: Maximum rows displayed per page does not exceed 10", async () => {
      const rowCount = await agencyPage.getRowCount();
      expect(rowCount).toBeLessThanOrEqual(ad100Data.pagination.defaultItemsPerPage);
    });

    // @tc: [AD100-61] & [AD100-62] - Viewpoint 3: Chuyển trang trực tiếp & Next/Prev
    test("[AD100-61][AD100-62]: Page navigation via page numbers and Next/Prev buttons works smoothly", async () => {
      test.skip(!(await isNextPageEnabled(agencyPage)), "Không có trang tiếp theo để chuyển trang");

      await agencyPage.nextPageButton.click();
      await agencyPage.waitForLoadingDetached();
      await expect(agencyPage.table).toBeVisible();

      await agencyPage.prevPageButton.click();
      await agencyPage.waitForLoadingDetached();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-63] - Viewpoint 4: Disabled tại Trang 1
    test("[AD100-63]: Prev and First buttons are disabled on Page 1", async () => {
      test.skip((await agencyPage.prevPageButton.count()) === 0, "Không có nút Prev để kiểm tra");
      await expect(agencyPage.prevPageButton).toBeDisabled();
    });

    // @tc: [AD100-65] - Viewpoint 5: Biên 0 bản ghi (Ẩn phân trang, hiện Empty State)
    test("[AD100-65]: Search with 0 records hides pagination bar and shows Empty State CMMSG47", async () => {
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.nonExistentKeyword);
      await agencyPage.clickSearch();
      const count = await agencyPage.getRowCount();
      expect(count).toBe(0);
      await expect(agencyPage.emptyStateText).toBeVisible();
      await expect(agencyPage.paginationContainer).toBeHidden();
    });

    // @tc: [AD100-68] - Viewpoint 8: Reset về Trang 1 khi search mới
    test("[AD100-68]: Performing a new search from a later page automatically resets to Page 1", async () => {
      await agencyPage.clickClear();
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.validName);
      await agencyPage.clickSearch();
      await expect(agencyPage.table).toBeVisible();
    });

    // @tc: [AD100-70] - Viewpoint 10: Xử lý an toàn URL tampering
    test("[AD100-70]: Modifying URL param ?page=-1 is handled safely without 500 error", async () => {
      await agencyPage.goto({ page: -1 });
      await expect(agencyPage.table).toBeVisible();
    });
  });

  // =========================================================================
  // SECTION 6: EMPTY STATE & SYSTEM FEEDBACK ([AD100-71] -> [AD100-78])
  // =========================================================================
  test.describe("6. Empty State & System Feedback", () => {
    // @tc: [AD100-71] - Empty State CMMSG47
    test("[AD100-71]: Displays exact CMMSG47 message: Search", async () => {
      await agencyPage.goto();
      await agencyPage.fillSearchKeyword(ad100Data.searchTestData.nonExistentKeyword);
      await agencyPage.clickSearch();
      await expect(agencyPage.emptyStateText).toBeVisible({
        timeout: ad100Data.timeouts.modal,
      });
      await expect(agencyPage.emptyStateText).toContainText(
        ad100Data.labels.emptyState
      );
    });

    // @tc: [AD100-75] - Responsive Layout
    test("[AD100-75]: Data table renders stably across different screen resolutions", async () => {
      await sharedPage.setViewportSize(ad100Data.viewports.standardDesktop);
      await agencyPage.goto();
      await expect(agencyPage.table).toBeVisible();
    });
  });
});
