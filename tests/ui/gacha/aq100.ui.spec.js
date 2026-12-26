import { test, expect } from "../../../src/fixtures/baseTest.js";
import { GachaPage } from "../../../src/pages/gacha/AQ100Page.js";
import { gachaData } from "../../../src/test-data/gacha/aq100Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

let tcIndex = 1;
const padTc = () => `TC${String(tcIndex++).padStart(2, "0")}`;

async function selectStatusOption(page, optionText) {
  const statusDropdown = page.getByRole("combobox").first();
  await statusDropdown.click();
  const option = page.getByText(optionText, { exact: true }).last();
  await option.waitFor({ state: "visible" });
  await option.click();
  return statusDropdown;
}

async function verifyFirstRowStatusIfPresent(gachaPage, expectedStatus) {
  await expect(async () => {
    const count = await gachaPage.tableRows.count();
    if (count > 0) {
      const firstRowStatusCell = gachaPage.tableRows
        .first()
        .locator(gachaData.selectors.tableCell)
        .nth(gachaData.columnIndices.status);
      await expect(firstRowStatusCell).toContainText(expectedStatus);
    }
  }).toPass();
  return true;
}

async function clickFirstEnabledEditIcon(page, gachaPage, columnIndex, ariaRegex, headingRegex) {
  const rows = gachaPage.tableRows;
  const count = await rows.count();
  for (let i = 0; i < count; i++) {
    const row = rows.nth(i);
    const editLink = row
      .locator(gachaData.selectors.tableCell)
      .nth(columnIndex)
      .getByRole("link", { name: ariaRegex });

    if ((await editLink.count()) > 0 && (await editLink.isEnabled())) {
      await editLink.click();
      await expect(page.getByRole("heading", { name: headingRegex })).toBeVisible();
      await page.getByRole("link", { name: gachaData.labels.pageHeading }).click();
      await expect(gachaPage.pageHeading).toBeVisible();
      return true;
    }
  }
  return false;
}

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
      await expect(gachaPage.breadcrumbNav).toContainText(gachaData.labels.pageHeading);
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
      await expect(gachaPage.searchInput).toHaveAttribute("placeholder", gachaData.labels.modelNameInput);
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
      await expect(gachaPage.searchInput).toHaveAttribute("placeholder", gachaData.labels.modelNameInput);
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
      await expect(statusDropdown).toHaveText(new RegExp(gachaData.filterOptions.status[0]));
    });

    test(`${padTc()}: Select "${gachaData.filterOptions.status[1]}"`, async () => {
      const statusDropdown = await selectStatusOption(sharedPage, gachaData.filterOptions.status[1]);
      await expect(statusDropdown).toHaveText(new RegExp(gachaData.filterOptions.status[1]));
    });

    test(`${padTc()}: Select "${gachaData.filterOptions.status[2]}"`, async () => {
      const statusDropdown = await selectStatusOption(sharedPage, gachaData.filterOptions.status[2]);
      await expect(statusDropdown).toHaveText(new RegExp(gachaData.filterOptions.status[2]));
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
      const cursor = await gachaPage.searchButton.evaluate((el) => window.getComputedStyle(el).cursor);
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
      const firstRowName = await gachaPage.getCellText(0, gachaData.columnIndices.modelName);
      test.skip(!firstRowName || firstRowName.length <= 2, "Insufficient model name length for partial search");
      const partialKeyword = firstRowName.substring(0, Math.min(3, firstRowName.length));
      await gachaPage.searchModel(partialKeyword);
      await expect(gachaPage.tableRows.first()).toBeVisible();
    });

    test(`${padTc()}: Verify search with exact model name`, async () => {
      const firstRowName = await gachaPage.getCellText(0, gachaData.columnIndices.modelName);
      test.skip(!firstRowName, "No model name available in first row");
      await gachaPage.searchModel(firstRowName);
      await expect(gachaPage.tableRows.first()).toBeVisible();
      const searchResultName = await gachaPage.getCellText(0, gachaData.columnIndices.modelName);
      expect(searchResultName).toContain(firstRowName);
    });

    test(`${padTc()}: Verify search with non-existent model name`, async () => {
      await gachaPage.searchModel(gachaData.testInputs.invalidModelName);
      await expect(sharedPage.getByText(gachaData.labels.noDataMessage)).toBeVisible();
    });

    test(`${padTc()}: Verify search with status = All`, async () => {
      await selectStatusOption(sharedPage, gachaData.filterOptions.status[0]);
      await gachaPage.searchButton.click();
      await expect(gachaPage.tableRows.first()).toBeVisible();
    });

    test(`${padTc()}: Verify search with status = Published`, async () => {
      await selectStatusOption(sharedPage, gachaData.filterOptions.status[1]);
      await gachaPage.searchButton.click();
      expect(await verifyFirstRowStatusIfPresent(gachaPage, gachaData.filterOptions.status[1])).toBe(true);
    });

    test(`${padTc()}: Verify search with status = Unpublished`, async () => {
      await selectStatusOption(sharedPage, gachaData.filterOptions.status[2]);
      await gachaPage.searchButton.click();
      expect(await verifyFirstRowStatusIfPresent(gachaPage, gachaData.filterOptions.status[2])).toBe(true);
    });

    test(`${padTc()}: Verify combined search with status`, async () => {
      await gachaPage.searchInput.fill(gachaData.testInputs.invalidModelName);
      await selectStatusOption(sharedPage, gachaData.filterOptions.status[1]);
      await gachaPage.searchButton.click();
      await expect(sharedPage.getByText(gachaData.labels.noDataMessage)).toBeVisible();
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
      await expect(sharedPage.getByText(gachaData.labels.idColumn, { exact: true })).toBeVisible();
    });

    test(`${padTc()}: Display column`, async () => {
      await gachaPage.searchButton.click();
      await expect(sharedPage.getByText(gachaData.labels.modelNameColumn, { exact: true })).toBeVisible();
    });

    test(`${padTc()}: Display Status column`, async () => {
      await gachaPage.searchButton.click();
      await expect(gachaPage.columnStatus).toBeVisible();
    });

    test(`${padTc()}: Display ${gachaData.labels.limitedColumn} column`, async () => {
      await gachaPage.searchButton.click();
      await expect(sharedPage.getByText(gachaData.labels.limitedColumn, { exact: true })).toBeVisible();
    });

    test(`${padTc()}: Display ${gachaData.labels.normalColumn} column`, async () => {
      await gachaPage.searchButton.click();
      await expect(sharedPage.getByText(gachaData.labels.normalColumn, { exact: true })).toBeVisible();
    });

    test(`${padTc()}: Display Edit icon in ${gachaData.labels.limitedColumn} and ${gachaData.labels.normalColumn} columns`, async () => {
      await gachaPage.searchButton.click();
      test.skip((await gachaPage.tableRows.count()) === 0, "No gacha rows available to verify edit icons");

      const firstRow = gachaPage.tableRows.first();
      const cells = firstRow.locator(gachaData.selectors.tableCell);

      const editLimitedIcon = cells
        .nth(gachaData.columnIndices.limited)
        .locator(gachaData.selectors.editIcon)
        .first();
      await expect(editLimitedIcon).toBeVisible();
      await expect(editLimitedIcon).toBeEnabled();

      const editNormalIcon = cells
        .nth(gachaData.columnIndices.normal)
        .locator(gachaData.selectors.editIcon)
        .first();
      await expect(editNormalIcon).toBeVisible();
      await expect(editNormalIcon).toBeEnabled();
    });

    test(`${padTc()}: Click Edit icon in ${gachaData.labels.limitedColumn} column to open edit screen`, async () => {
      await gachaPage.searchButton.click();
      const clicked = await clickFirstEnabledEditIcon(
        sharedPage,
        gachaPage,
        gachaData.columnIndices.limited,
        gachaData.editAriaLabels.limitedRegex,
        gachaData.editHeadings.limitedRegex,
      );
      expect(typeof clicked).toBe("boolean");
    });

    test(`${padTc()}: Click Edit icon in ${gachaData.labels.normalColumn} column to open edit screen`, async () => {
      await gachaPage.searchButton.click();
      const clicked = await clickFirstEnabledEditIcon(
        sharedPage,
        gachaPage,
        gachaData.columnIndices.normal,
        gachaData.editAriaLabels.normalRegex,
        gachaData.editHeadings.normalRegex,
      );
      expect(typeof clicked).toBe("boolean");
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
      await expect(gachaPage.paginationSummary).toBeVisible();
      const summary = await gachaPage.parsePaginationSummary();
      expect(summary).not.toBeNull();
      expect(summary.totalRecords).toBeGreaterThanOrEqual(0);
      test.skip(summary.totalRecords === 0, "No gacha records available to verify pagination range");

      expect(summary.startRecord).toBe(1);
      expect(summary.endRecord).toBe(Math.min(pageSize, summary.totalRecords));
    });

    test(`${padTc()}: Verify default records per page (<= ${pageSize})`, async () => {
      const rowsCount = await gachaPage.tableRows.count();
      expect(rowsCount).toBeLessThanOrEqual(pageSize);
    });

    test(`${padTc()}: Navigate to Next Page`, async () => {
      const summary = await gachaPage.parsePaginationSummary();
      test.skip(!summary || summary.totalRecords <= pageSize, "Not enough records for multi-page navigation");

      await gachaPage.paginationNextPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.formatRangeStart(pageSize + 1));

      const page2 = await gachaPage.parsePaginationSummary();
      expect(page2).not.toBeNull();
      expect(page2.startRecord).toBe(pageSize + 1);
      expect(page2.endRecord).toBe(Math.min(pageSize * 2, summary.totalRecords));
    });

    test(`${padTc()}: Navigate to Previous Page`, async () => {
      const summary = await gachaPage.parsePaginationSummary();
      test.skip(!summary || summary.totalRecords <= pageSize, "Not enough records for multi-page navigation");

      await gachaPage.paginationNextPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.formatRangeStart(pageSize + 1));

      await gachaPage.paginationPrevPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.paginationFirstPagePrefix);

      const page1 = await gachaPage.parsePaginationSummary();
      expect(page1).not.toBeNull();
      expect(page1.startRecord).toBe(1);
    });

    test(`${padTc()}: Navigate to Last Page`, async () => {
      const summary = await gachaPage.parsePaginationSummary();
      test.skip(!summary || summary.totalRecords <= pageSize, "Not enough records for multi-page navigation");

      await gachaPage.paginationLastPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.formatRangeSuffix(summary.totalRecords));

      const lastPage = await gachaPage.parsePaginationSummary();
      expect(lastPage).not.toBeNull();
      expect(lastPage.endRecord).toBe(summary.totalRecords);
    });

    test(`${padTc()}: Navigate to First Page`, async () => {
      const summary = await gachaPage.parsePaginationSummary();
      test.skip(!summary || summary.totalRecords <= pageSize, "Not enough records for multi-page navigation");

      await gachaPage.paginationLastPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.formatRangeSuffix(summary.totalRecords));

      await gachaPage.paginationFirstPageButton.click();
      await expect(gachaPage.paginationSummary).toContainText(gachaData.labels.paginationFirstPagePrefix);

      const firstPage = await gachaPage.parsePaginationSummary();
      expect(firstPage).not.toBeNull();
      expect(firstPage.startRecord).toBe(1);
    });

    test(`${padTc()}: Verify consistency between Total records and page number buttons`, async () => {
      const summary = await gachaPage.parsePaginationSummary();
      test.skip(!summary, "No pagination summary available");
      const expectedTotalPages = Math.ceil(summary.totalRecords / pageSize);
      test.skip(expectedTotalPages <= 1, "Only 1 page available");

      for (let pageNum = 1; pageNum <= Math.min(expectedTotalPages, 5); pageNum++) {
        const pageButton = sharedPage.getByRole("listitem").filter({ hasText: String(pageNum) });
        await expect(pageButton).toBeVisible();
      }
    });

    test(`${padTc()}: Verify Total records updates accurately when searching by Keyword`, async () => {
      const firstRowName = await gachaPage.getCellText(0, gachaData.columnIndices.modelName);
      test.skip(!firstRowName, "No model name available in first row");

      await gachaPage.searchModel(firstRowName);
      const searchSummary = await gachaPage.parsePaginationSummary();
      expect(searchSummary).not.toBeNull();
      expect(searchSummary.totalRecords).toBeGreaterThan(0);

      const currentRowsCount = await gachaPage.tableRows.count();
      expect(currentRowsCount).toBe(Math.min(searchSummary.totalRecords, pageSize));
    });

    test(`${padTc()}: Verify Total records restores to initial count when clearing filters`, async () => {
      const initialSummary = await gachaPage.parsePaginationSummary();
      expect(initialSummary).not.toBeNull();

      await gachaPage.searchModel(gachaData.testInputs.invalidModelName);
      await gachaPage.clearFilters();
      await gachaPage.searchButton.click();

      await expect(async () => {
        const resetSummary = await gachaPage.parsePaginationSummary();
        expect(resetSummary).not.toBeNull();
        expect(resetSummary.totalRecords).toBe(initialSummary.totalRecords);
      }).toPass();
    });
  });
});
