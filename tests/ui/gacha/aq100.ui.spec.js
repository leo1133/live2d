import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AQ100Page, AQ100GachaListPage, GachaPage } from "../../../src/pages/gacha/AQ100Page.js";
import { AA000Page, LoginPage } from "../../../src/pages/login/AA000Page.js";
import { aa000Data, loginData } from "../../../src/test-data/login/aa000Data.js";
import { aq100Data, gachaData } from "../../../src/test-data/gacha/aq100Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

let tcIndex = 1;
const padTc = () => `TC${String(tcIndex++).padStart(2, "0")}`;

test.describe.serial("UI Gacha Management", () => {
  let sharedPage;
  let gachaPage;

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
    // Chặn tải hình ảnh nặng (3D previews, avatars) để tăng tốc độ tải và render bảng
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());
    gachaPage = new GachaPage(sharedPage);
    await sharedPage.goto(gachaData.dashboardUrl, {
      waitUntil: "domcontentloaded",
    });
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  async function ensureGachaPage() {
    if (!sharedPage.url().includes(gachaData.url)) {
      await sharedPage.goto(gachaData.url, { waitUntil: "domcontentloaded" });
    }
    await gachaPage.searchInput.waitFor({ state: "visible", timeout: gachaData.timeouts.elementVisible });
  }

  // ==================== 1. Sidebar & Breadcrumb ====================
  test.describe("1. Sidebar & Breadcrumb", () => {
    test(`${padTc()}: Display Sidebar menu`, async () => {
      await gachaPage.navigateToGachaList();
      await expect(gachaPage.toggleSidebarButton).toBeVisible();
      await expect(gachaPage.gachaListLink).toBeVisible();
    });

    test(`${padTc()}: Navigate to Gacha page`, async () => {
      await expect(sharedPage).toHaveURL(new RegExp(gachaData.url));
      await expect(gachaPage.pageHeading).toBeVisible();
    });

    test(`${padTc()}: Display Breadcrumb`, async () => {
      await expect(gachaPage.breadcrumbNav).toContainText(
        gachaData.labels.pageHeading,
      );
    });

    test(`${padTc()}: Click Home Breadcrumb to return to Dashboard`, async () => {
      await Promise.all([
        sharedPage.waitForURL(/\/$/, { waitUntil: "domcontentloaded" }),
        gachaPage.clickBreadcrumbHome(),
      ]);
      await expect(sharedPage).toHaveURL(gachaData.dashboardUrlRegex);
      await gachaPage.navigateToGachaList();
    });
  });

  // ==================== 2. Search box ====================
  test.describe("2. Search box", () => {
    test.beforeEach(async () => {
      await ensureGachaPage();
    });

    test(`${padTc()}: Display search box`, async () => {
      await expect(gachaPage.searchInput).toBeVisible();
      await expect(gachaPage.searchInput).toHaveAttribute(
        "placeholder",
        gachaData.labels.modelNameInput,
      );
    });

    for (const t of gachaData.searchTestCases) {
      test(`${padTc()}: Input ${t.type}`, async () => {
        await gachaPage.searchInput.fill(t.val);
        await expect(gachaPage.searchInput).toHaveValue(t.val);
      });
    }

    test(`${padTc()}: Clear search box input`, async () => {
      await gachaPage.searchInput.fill(gachaData.testInputs.textToDelete);
      await gachaPage.searchInput.clear();
      await expect(gachaPage.searchInput).toBeEmpty();
      await expect(gachaPage.searchInput).toHaveAttribute(
        "placeholder",
        gachaData.labels.modelNameInput,
      );
    });
  });

  // ==================== 3. Dropdown Status ====================
  test.describe("3. Dropdown Status", () => {
    test.beforeEach(async () => {
      await ensureGachaPage();
    });

    test(`${padTc()}: Default value is "${gachaData.filterOptions.status[0]}"`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await expect(statusDropdown).toBeVisible();
      await expect(statusDropdown).toHaveText(
        new RegExp(gachaData.filterOptions.status[0]),
      );
    });

    test(`${padTc()}: Select "${gachaData.filterOptions.status[1]}"`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[1], { exact: true })
        .last()
        .click();
      await expect(statusDropdown).toHaveText(
        new RegExp(gachaData.filterOptions.status[1]),
      );
    });

    test(`${padTc()}: Select "${gachaData.filterOptions.status[2]}"`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[2], { exact: true })
        .last()
        .click();
      await expect(statusDropdown).toHaveText(
        new RegExp(gachaData.filterOptions.status[2]),
      );
    });
  });

  // ==================== 4. Button Tìm kiếm ====================
  test.describe("4. Search Button", () => {
    test.beforeEach(async () => {
      await ensureGachaPage();
    });

    test.afterEach(async () => {
      await gachaPage.clearFilters();
    });

    test(`${padTc()}: Verify hover state on button`, async () => {
      await gachaPage.searchButton.hover();
      await expect(gachaPage.searchButton).toBeVisible();
      const cursor = await gachaPage.searchButton.evaluate(
        (el) => window.getComputedStyle(el).cursor,
      );
      expect(cursor).toBe("pointer");
    });

    test(`${padTc()}: Verify button state`, async () => {
      await expect(gachaPage.searchButton).toBeVisible();
      await expect(gachaPage.searchButton).toBeEnabled();
    });

    test(`${padTc()}: Verify search with empty input`, async () => {
      await gachaPage.clearFilters();
      await gachaPage.searchButton.click();
      await expect(gachaPage.tableRows.first()).toBeVisible();
    });

    test(`${padTc()}: Verify search with partial model name`, async () => {
      const firstRowName = await gachaPage.getCellText(
        0,
        gachaData.columnIndices.modelName,
      );
      if (firstRowName && firstRowName.length > 2) {
        const partialKeyword = firstRowName.substring(
          0,
          Math.min(3, firstRowName.length),
        );
        await gachaPage.searchModel(partialKeyword);
        await expect(gachaPage.tableRows.first()).toBeVisible();
      }
    });

    test(`${padTc()}: Verify search with exact model name`, async () => {
      const firstRowName = await gachaPage.getCellText(
        0,
        gachaData.columnIndices.modelName,
      );
      if (firstRowName) {
        await gachaPage.searchModel(firstRowName);
        await expect(gachaPage.tableRows.first()).toBeVisible();
        const searchResultName = await gachaPage.getCellText(
          0,
          gachaData.columnIndices.modelName,
        );
        expect(searchResultName).toContain(firstRowName);
      }
    });

    test(`${padTc()}: Verify search with non-existent model name`, async () => {
      await gachaPage.searchModel(gachaData.testInputs.invalidModelName);
      await expect(
        sharedPage.getByText(gachaData.labels.noDataMessage),
      ).toBeVisible();
    });

    test(`${padTc()}: Verify search with status = All`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[0], { exact: true })
        .last()
        .click();
      await gachaPage.searchButton.click();
      await expect(gachaPage.tableRows.first()).toBeVisible();
    });

    test(`${padTc()}: Verify search with status = Published`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[1], { exact: true })
        .last()
        .click();
      await gachaPage.searchButton.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.filterSettle);
      if ((await gachaPage.tableRows.count()) > 0) {
        const firstRowStatusCell = gachaPage.tableRows
          .first()
          .locator(gachaData.selectors.tableCell)
          .nth(gachaData.columnIndices.status);
        await expect(firstRowStatusCell).toContainText(
          gachaData.filterOptions.status[1],
        );
      }
    });

    test(`${padTc()}: Verify search with status = Published`, async () => {
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[2], { exact: true })
        .last()
        .click();
      await gachaPage.searchButton.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.filterSettle);
      if ((await gachaPage.tableRows.count()) > 0) {
        const firstRowStatusCell = gachaPage.tableRows
          .first()
          .locator(gachaData.selectors.tableCell)
          .nth(gachaData.columnIndices.status);
        await expect(firstRowStatusCell).toContainText(
          gachaData.filterOptions.status[2],
        );
      }
    });

    test(`${padTc()}: Verify combined search with status`, async () => {
      await gachaPage.searchInput.fill(gachaData.testInputs.invalidModelName);
      const statusDropdown = sharedPage.getByRole("combobox").first();
      await statusDropdown.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.uiDebounce);
      await sharedPage
        .getByText(gachaData.filterOptions.status[1], { exact: true })
        .last()
        .click();
      await gachaPage.searchButton.click();
      await expect(
        sharedPage.getByText(gachaData.labels.noDataMessage),
      ).toBeVisible();
    });
  });

  // ==================== 5. Button Clear ====================
  test.describe("5. Button Clear", () => {
    test.beforeEach(async () => {
      await ensureGachaPage();
    });

    test(`${padTc()}: Reset search filters to default`, async () => {
      await gachaPage.searchInput.fill(gachaData.testInputs.textToDelete);
      await gachaPage.clearFilters();
      await expect(gachaPage.searchInput).toBeEmpty();
    });
  });

  // ==================== 6. Table & Icons ====================
  test.describe("6. Table & Icons", () => {
    test.beforeEach(async () => {
      await ensureGachaPage();
    });

    test(`${padTc()}: Display ID column`, async () => {
      await gachaPage.searchButton.click();
      await expect(
        sharedPage.getByText(gachaData.labels.idColumn, { exact: true }),
      ).toBeVisible();
    });

    test(`${padTc()}: Display column`, async () => {
      await gachaPage.searchButton.click();
      await expect(
        sharedPage.getByText(gachaData.labels.modelNameColumn, { exact: true }),
      ).toBeVisible();
    });

    test(`${padTc()}: Display Status column`, async () => {
      await gachaPage.searchButton.click();
      await expect(gachaPage.columnStatus).toBeVisible();
    });

    test(`${padTc()}: Display ${gachaData.labels.limitedColumn} column`, async () => {
      await gachaPage.searchButton.click();
      await expect(
        sharedPage.getByText(gachaData.labels.limitedColumn, { exact: true }),
      ).toBeVisible();
    });

    test(`${padTc()}: Display ${gachaData.labels.normalColumn} column`, async () => {
      await gachaPage.searchButton.click();
      await expect(
        sharedPage.getByText(gachaData.labels.normalColumn, { exact: true }),
      ).toBeVisible();
    });

    test(`${padTc()}: Display Edit icon in ${gachaData.labels.limitedColumn} and ${gachaData.labels.normalColumn} columns`, async () => {
      await gachaPage.searchButton.click();
      if ((await gachaPage.tableRows.count()) > 0) {
        const firstRow = gachaPage.tableRows.first();
        const cells = firstRow.locator(gachaData.selectors.tableCell);

        // Icon Edit tại cột 期間限定
        const editLimitedIcon = cells
          .nth(gachaData.columnIndices.limited)
          .locator(gachaData.selectors.editIcon)
          .first();
        await expect(editLimitedIcon).toBeVisible();
        await expect(editLimitedIcon).toBeEnabled();

        // Icon Edit tại cột ノーマル
        const editNormalIcon = cells
          .nth(gachaData.columnIndices.normal)
          .locator(gachaData.selectors.editIcon)
          .first();
        await expect(editNormalIcon).toBeVisible();
        await expect(editNormalIcon).toBeEnabled();
      }
    });

    test(`${padTc()}: Click Edit icon in ${gachaData.labels.limitedColumn} column to open edit screen`, async () => {
      await gachaPage.searchButton.click();
      const rows = gachaPage.tableRows;
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const editLimitedLink = row
          .locator(gachaData.selectors.tableCell)
          .nth(gachaData.columnIndices.limited)
          .getByRole("link", { name: gachaData.editAriaLabels.limitedRegex });

        if (
          (await editLimitedLink.count()) > 0 &&
          (await editLimitedLink.isEnabled())
        ) {
          await editLimitedLink.click();
          await expect(
            sharedPage.getByRole("heading", {
              name: gachaData.editHeadings.limitedRegex,
            }),
          ).toBeVisible();

          // Quay lại màn hình danh sách
          await sharedPage
            .getByRole("link", { name: gachaData.labels.pageHeading })
            .click();
          await expect(gachaPage.pageHeading).toBeVisible();
          break;
        }
      }
    });

    test(`${padTc()}: Click Edit icon in ${gachaData.labels.normalColumn} column to open edit screen`, async () => {
      await gachaPage.searchButton.click();
      const rows = gachaPage.tableRows;
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const editNormalLink = row
          .locator(gachaData.selectors.tableCell)
          .nth(gachaData.columnIndices.normal)
          .getByRole("link", { name: gachaData.editAriaLabels.normalRegex });

        if (
          (await editNormalLink.count()) > 0 &&
          (await editNormalLink.isEnabled())
        ) {
          await editNormalLink.click();
          await expect(
            sharedPage.getByRole("heading", {
              name: gachaData.editHeadings.normalRegex,
            }),
          ).toBeVisible();

          // Quay lại màn hình danh sách
          await sharedPage
            .getByRole("link", { name: gachaData.labels.pageHeading })
            .click();
          await expect(gachaPage.pageHeading).toBeVisible();
          break;
        }
      }
    });
  });

  // ==================== 7. Phân trang (Pagination) ====================
  test.describe("7. Pagination", () => {
    const pageSize = gachaData.pagination.defaultPageSize || 10;

    test.beforeEach(async () => {
      await ensureGachaPage();
      await gachaPage.clearFilters();
      if (await gachaPage.paginationFirstPageButton.isEnabled()) {
        await gachaPage.paginationFirstPageButton.click();
        await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.paginationFirstPagePrefix);
      }
    });

    test(`${padTc()}: Verify Pagination Summary display`, async () => {
      const summary = gachaPage.paginationSummary;
      await expect(summary).toBeVisible();

      const summaryText = await summary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);
      expect(match).not.toBeNull();

      const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
      const startRecord = parseInt(match[2].replace(/,/g, ""), 10);
      const endRecord = parseInt(match[3].replace(/,/g, ""), 10);

      expect(totalRecords).toBeGreaterThanOrEqual(0);
      test.skip(totalRecords === 0, "No gacha records available to verify pagination range");

      expect(startRecord).toBe(1);
      expect(endRecord).toBe(Math.min(pageSize, totalRecords));
    });

    test(`${padTc()}: Verify default records per page (<= ${pageSize})`, async () => {
      const rowsCount = await gachaPage.tableRows.count();
      expect(rowsCount).toBeLessThanOrEqual(pageSize);
    });

    test(`${padTc()}: Navigate to Next Page`, async () => {
      const summaryText = await gachaPage.paginationSummary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);

      if (match) {
        const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
        if (totalRecords > pageSize) {
          await gachaPage.paginationNextPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(
            gachaData.formatRangeStart(pageSize + 1),
          );

          const textPage2 = await gachaPage.paginationSummary.innerText();
          const matchPage2 = textPage2.match(gachaData.pagination.summaryRegex);
          expect(matchPage2).not.toBeNull();

          const startRecord2 = parseInt(matchPage2[2].replace(/,/g, ""), 10);
          const endRecord2 = parseInt(matchPage2[3].replace(/,/g, ""), 10);

          expect(startRecord2).toBe(pageSize + 1);
          expect(endRecord2).toBe(Math.min(pageSize * 2, totalRecords));
        }
      }
    });

    test(`${padTc()}: Navigate to Previous Page`, async () => {
      const summaryText = await gachaPage.paginationSummary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);

      if (match) {
        const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
        if (totalRecords > pageSize) {
          // Đến trang 2 trước
          await gachaPage.paginationNextPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(
            gachaData.formatRangeStart(pageSize + 1),
          );

          // Bấm lùi lại trang 1
          await gachaPage.paginationPrevPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.paginationFirstPagePrefix);

          const textPrev = await gachaPage.paginationSummary.innerText();
          const matchPrev = textPrev.match(gachaData.pagination.summaryRegex);
          expect(matchPrev).not.toBeNull();

          const startRecord = parseInt(matchPrev[2].replace(/,/g, ""), 10);
          expect(startRecord).toBe(1);
        }
      }
    });

    test(`${padTc()}: Navigate to Last Page`, async () => {
      const summaryText = await gachaPage.paginationSummary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);

      if (match) {
        const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
        if (totalRecords > pageSize) {
          await gachaPage.paginationLastPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(
            gachaData.labels.formatRangeSuffix(totalRecords),
          );

          const textLast = await gachaPage.paginationSummary.innerText();
          const matchLast = textLast.match(gachaData.pagination.summaryRegex);
          expect(matchLast).not.toBeNull();

          const endRecordLast = parseInt(matchLast[3].replace(/,/g, ""), 10);
          expect(endRecordLast).toBe(totalRecords);
        }
      }
    });

    test(`${padTc()}: Navigate to First Page`, async () => {
      const summaryText = await gachaPage.paginationSummary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);

      if (match) {
        const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
        if (totalRecords > pageSize) {
          // Đến trang cuối
          await gachaPage.paginationLastPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(
            gachaData.labels.formatRangeSuffix(totalRecords),
          );

          // Bấm về trang đầu
          await gachaPage.paginationFirstPageButton.click();
          await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.paginationFirstPagePrefix);

          const textFirst = await gachaPage.paginationSummary.innerText();
          const matchFirst = textFirst.match(gachaData.pagination.summaryRegex);
          expect(matchFirst).not.toBeNull();

          const startRecord = parseInt(matchFirst[2].replace(/,/g, ""), 10);
          expect(startRecord).toBe(1);
        }
      }
    });

    test(`${padTc()}: Verify consistency between Total records and page number buttons`, async () => {
      const summaryText = await gachaPage.paginationSummary.innerText();
      const match = summaryText.match(gachaData.pagination.summaryRegex);

      if (match) {
        const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
        const expectedTotalPages = Math.ceil(totalRecords / pageSize);

        if (expectedTotalPages > 1) {
          // Kiểm tra hiển thị đủ các nút số trang từ 1 đến expectedTotalPages (vd: 1, 2...)
          for (
            let pageNum = 1;
            pageNum <= Math.min(expectedTotalPages, 5);
            pageNum++
          ) {
            const pageButton = sharedPage
              .getByRole("listitem")
              .filter({ hasText: String(pageNum) });
            await expect(pageButton).toBeVisible();
          }
        }
      }
    });

    test(`${padTc()}: Verify Total records updates accurately when searching by Keyword`, async () => {
      const firstRowName = await gachaPage.getCellText(
        0,
        gachaData.columnIndices.modelName,
      );
      if (firstRowName) {
        await gachaPage.searchModel(firstRowName);

        const searchSummaryText = await gachaPage.paginationSummary.innerText();
        const matchSearch = searchSummaryText.match(
          gachaData.pagination.summaryRegex,
        );
        expect(matchSearch).not.toBeNull();

        const searchTotalRecords = parseInt(
          matchSearch[1].replace(/,/g, ""),
          10,
        );
        expect(searchTotalRecords).toBeGreaterThan(0);

        // Số dòng trong bảng phải bằng min(searchTotalRecords, pageSize)
        const currentRowsCount = await gachaPage.tableRows.count();
        expect(currentRowsCount).toBe(Math.min(searchTotalRecords, pageSize));
      }
    });

    test(`${padTc()}: Verify Total records restores to initial count when clearing filters`, async () => {
      // 1. Lấy tổng số bản ghi ban đầu
      const initialSummaryText = await gachaPage.paginationSummary.innerText();
      const initialMatch = initialSummaryText.match(
        gachaData.pagination.summaryRegex,
      );
      const initialTotalRecords = initialMatch
        ? parseInt(initialMatch[1].replace(/,/g, ""), 10)
        : 0;

      // 2. Search keyword làm thay đổi total count
      await gachaPage.searchModel("string");

      // 3. Bấm Clear Filters
      await gachaPage.clearFilters();
      await gachaPage.searchButton.click();
      await sharedPage.waitForTimeout(gachaData.timeouts.filterSettle);

      // 4. Kiểm tra tổng số bản ghi khôi phục về giá trị ban đầu
      const resetSummaryText = await gachaPage.paginationSummary.innerText();
      const resetMatch = resetSummaryText.match(
        gachaData.pagination.summaryRegex,
      );
      expect(resetMatch).not.toBeNull();

      const resetTotalRecords = parseInt(resetMatch[1].replace(/,/g, ""), 10);
      expect(resetTotalRecords).toBe(initialTotalRecords);
    });
  });
});
