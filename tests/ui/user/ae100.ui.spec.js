import { test, expect } from "../../../src/fixtures/baseTest.js";
import { UserPage } from "../../../src/pages/user/AE100Page.js";
import { userData } from "../../../src/test-data/user/ae100Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

let tcIndex = 1;

async function verifySearchResultState(sharedPage, userPage, expectData) {
  if (expectData) {
    await expect(userPage.tableRows.first()).toBeVisible();
  } else {
    const noDataCell = sharedPage.getByRole("cell").filter({ hasText: userData.labels.noDataMessage });
    await expect(noDataCell).toBeVisible();
  }
  return true;
}

async function closeOpenListbox(sharedPage, userPage) {
  await sharedPage.keyboard.press("Escape");
  if (await sharedPage.getByRole("listbox").isVisible()) {
    await userPage.pageHeading.click();
  }
}

async function verifySecondPagePaginationIfMultiPage(userPage, totalRecords) {
  if (totalRecords <= 10) return;
  await userPage.paginationNextPageButton.click();
  await expect(userPage.paginationSummary).toContainText(userData.secondPageRangePrefix);

  const textPage2 = await userPage.paginationSummary.innerText();
  const matchPage2 = textPage2.match(userData.pagination.summaryRegex);

  const startRecord2 = parseInt(matchPage2[2].replace(/,/g, ""), 10);
  const endRecord2 = parseInt(matchPage2[3].replace(/,/g, ""), 10);

  expect(startRecord2).toBe(11);
  expect(endRecord2).toBe(Math.min(20, totalRecords));

  // Trở về trang 1
  await userPage.paginationPrevPageButton.click();
  await expect(userPage.paginationSummary).toContainText(userData.pagination.firstPagePrefix);
}

test.describe.serial("UI User Management Suite", () => {
  let sharedPage;
  let userPage;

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
    // Chặn tải hình ảnh nặng (avatars/previews) để tăng tốc độ tải và render bảng
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());
    userPage = new UserPage(sharedPage);
    await sharedPage.goto(userData.dashboardUrl, {
      waitUntil: "domcontentloaded",
    });
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  async function ensureUserPage() {
    if (!sharedPage.url().includes(userData.url)) {
      await sharedPage.goto(userData.url, { waitUntil: "domcontentloaded" });
    }
    await userPage.searchInput.waitFor({ state: "visible", timeout: userData.timeouts.elementVisible });
    await expect(userPage.tableRows.first()).toBeVisible({ timeout: userData.timeouts.elementVisible });
  }

  test.describe("1. Screen Access", () => {
    test(`TC${tcIndex++} - Verify successful navigation to User Management screen`, async () => {
      await expect(sharedPage).toHaveURL(userData.dashboardUrlRegex);
      await userPage.navigateToUser();
      await expect(sharedPage).toHaveURL(new RegExp(userData.url));

      await expect(userPage.pageHeading).toBeVisible();
      await expect(userPage.searchInput).toBeVisible();
      await expect(userPage.searchButton).toBeVisible();
      await expect(userPage.userTable).toBeVisible();
    });

    test(`TC${tcIndex++} - Verify Sidebar toggle functionality (Toggle Sidebar)`, async () => {
      await userPage.navigateToUser();

      await expect(userPage.toggleSidebarButton).toBeVisible();
      await userPage.toggleSidebar();
      await userPage.toggleSidebar();
    });
  });

  test.describe("2. Breadcrumb", () => {
    test(`TC${tcIndex++} - Verify and interact with Breadcrumb`, async () => {
      await userPage.navigateToUser();
      await expect(sharedPage).toHaveURL(new RegExp(userData.url));

      await expect(userPage.breadcrumbNav).toBeVisible();
      await expect(userPage.breadcrumbItems).toHaveText([
        userData.labels.homeBreadcrumb,
        userData.labels.pageHeading,
      ]);

      await Promise.all([
        sharedPage.waitForURL(/\/$/, { waitUntil: "domcontentloaded" }),
        userPage.clickBreadcrumbHome(),
      ]);
      await expect(sharedPage).toHaveURL(userData.dashboardUrlRegex);
    });
  });

  test.describe("3. Search", () => {
    test.beforeEach(async () => {
      await ensureUserPage();
    });

    test.afterEach(async () => {
      await userPage.clearFilters();
    });

    for (const tc of userData.searchTestCases) {
      test(`TC${tcIndex++} - Searchbox: ${tc.desc}`, async () => {
        await userPage.searchUsers({ usernameOrId: tc.input });
        expect(await verifySearchResultState(sharedPage, userPage, tc.expectData)).toBe(true);
      });
    }

    test(`TC${tcIndex++} - Pulldown: Verify default display and option list`, async () => {
      await expect(userPage.statusFilterDropdown).toHaveText(
        userData.filterOptions.status[0],
      );
      await expect(userPage.affiliationFilterDropdown).toHaveText(
        userData.filterOptions.affiliation[0],
      );
      await expect(userPage.liverTypeFilterDropdown).toHaveText(
        userData.filterOptions.liverType[0],
      );
    });

    test(`TC${tcIndex++} - Pulldown: Select 1 value and search (With data)`, async () => {
      await userPage.searchUsers({
        statusOption: userData.filterOptions.status[1],
      });
      await expect(userPage.tableRows.first()).toBeVisible();
    });

    test(`TC${tcIndex++} - Pulldown: Select value resulting in no data`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.testKeywords.notFoundPulldown,
        statusOption: userData.filterOptions.status[3],
      });
      const noDataCell = sharedPage
        .getByRole("cell")
        .filter({ hasText: userData.labels.noDataMessage });
      await expect(noDataCell).toBeVisible();
    });

    test(`TC${tcIndex++} - Combined: Searchbox + Multiple Pulldowns simultaneously (With data)`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.testKeywords.validAdmin,
        statusOption: userData.filterOptions.status[1],
        affiliationOption: userData.filterOptions.affiliation[1],
        liverTypeOption: userData.filterOptions.liverType[1],
      });
      await expect(userPage.tableRows.first()).toBeVisible();
    });

    test(`TC${tcIndex++} - Combined: Searchbox + Pulldown (No data)`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.searchTestCases[9].input,
        statusOption: userData.filterOptions.status[1],
      });
      const noDataCell = sharedPage
        .getByRole("cell")
        .filter({ hasText: userData.labels.noDataMessage });
      await expect(noDataCell).toBeVisible();
    });

    test(`TC${tcIndex++} - Clear: Click button without entering any input`, async () => {
      await expect(userPage.searchInput).toBeEmpty();
      await expect(userPage.statusFilterDropdown).toHaveText(
        userData.filterOptions.status[0],
      );
      await expect(userPage.affiliationFilterDropdown).toHaveText(
        userData.filterOptions.affiliation[0],
      );
      await expect(userPage.liverTypeFilterDropdown).toHaveText(
        userData.filterOptions.liverType[0],
      );

      await userPage.clearFilters();

      await expect(userPage.searchInput).toBeEmpty();
      await expect(userPage.statusFilterDropdown).toHaveText(
        userData.filterOptions.status[0],
      );
      await expect(userPage.affiliationFilterDropdown).toHaveText(
        userData.filterOptions.affiliation[0],
      );
      await expect(userPage.liverTypeFilterDropdown).toHaveText(
        userData.filterOptions.liverType[0],
      );
    });

    test(`TC${tcIndex++} - Clear: Enter data in all fields and click button`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.testKeywords.validAdmin,
        statusOption: userData.filterOptions.status[1],
        affiliationOption: userData.filterOptions.affiliation[1],
        liverTypeOption: userData.filterOptions.liverType[1],
      });

      await userPage.clearFilters();

      await expect(userPage.searchInput).toBeEmpty();
      await expect(userPage.statusFilterDropdown).toHaveText(
        userData.filterOptions.status[0],
      );
      await expect(userPage.affiliationFilterDropdown).toHaveText(
        userData.filterOptions.affiliation[0],
      );
      await expect(userPage.liverTypeFilterDropdown).toHaveText(
        userData.filterOptions.liverType[0],
      );
    });
  });

  const pulldownsToTest = [
    {
      name: "Status",
      getLocator: (pageObj) => pageObj.page.getByRole("combobox").nth(userData.selectors.comboboxIndex.status),
      options: userData.filterOptions.status,
    },
    {
      name: "Affiliation",
      getLocator: (pageObj) => pageObj.page.getByRole("combobox").nth(userData.selectors.comboboxIndex.affiliation),
      options: userData.filterOptions.affiliation,
    },
    {
      name: "Liver Type",
      getLocator: (pageObj) => pageObj.page.getByRole("combobox").nth(userData.selectors.comboboxIndex.liverType),
      options: userData.filterOptions.liverType,
    },
  ];

  pulldownsToTest.forEach(({ name, getLocator, options: dropdownOptions }) => {
    test.describe(`4. Dropdown / Select (Viewpoint Test Cases) - ${name}`, () => {
      let targetDropdown;

      test.beforeEach(async () => {
        await ensureUserPage();
        targetDropdown = getLocator(userPage);
      });

      test.afterEach(async () => {
        await sharedPage.keyboard.press("Escape");
        await userPage.clearFilters();
      });

      test(`TC${tcIndex++} - Verify UI display`, async () => {
        await expect(targetDropdown).toBeVisible();
        await expect(targetDropdown).toBeEnabled();
      });

      test(`TC${tcIndex++} - Verify default value`, async () => {
        await expect(targetDropdown).toHaveText(dropdownOptions[0]);
      });

      test(`TC${tcIndex++} - Verify option list`, async () => {
        await targetDropdown.click();

        const expectedOptions = dropdownOptions.slice(1);

        const options = sharedPage.getByRole("option");
        await expect(options).toHaveCount(expectedOptions.length);
        await expect(options).toHaveText(expectedOptions);
      });

      test(`TC${tcIndex++} - Verify scrolling in option list`, async () => {
        await targetDropdown.click();

        const expectedOptions = dropdownOptions.slice(1);

        const options = sharedPage.getByRole("option");
        const lastOption = options.nth(expectedOptions.length - 1);
        await lastOption.scrollIntoViewIfNeeded();
        await expect(lastOption).toBeVisible();
      });

      test(`TC${tcIndex++} - Verify hovering over each option`, async () => {
        await targetDropdown.click();

        const expectedOptions = dropdownOptions.slice(1);

        const options = sharedPage.getByRole("option");
        for (let i = 0; i < expectedOptions.length; i++) {
          const option = options.nth(i);
          await option.scrollIntoViewIfNeeded();
          await option.hover();
          await expect(option).toBeVisible();
        }
      });

      test(`TC${tcIndex++} - Verify selecting an option`, async () => {
        await targetDropdown.click();

        const targetOptionText = dropdownOptions[1];
        await sharedPage
          .getByRole("option", { name: targetOptionText })
          .click();

        await expect(targetDropdown).toHaveText(targetOptionText);

        await expect(sharedPage.getByRole("listbox")).toBeHidden();
      });

      test(`TC${tcIndex++} - Verify selecting a different option`, async () => {
        await targetDropdown.click();
        await sharedPage
          .getByRole("option", { name: dropdownOptions[1] })
          .click();
        await expect(targetDropdown).toHaveText(dropdownOptions[1]);

        await targetDropdown.click();
        await sharedPage
          .getByRole("option", { name: dropdownOptions[2] })
          .click();

        await expect(targetDropdown).toHaveText(dropdownOptions[2]);
      });

      test(`TC${tcIndex++} - Verify displayed value after reload`, async () => {
        await targetDropdown.click();
        await sharedPage
          .getByRole("option", { name: dropdownOptions[1] })
          .click();
        await expect(targetDropdown).toHaveText(dropdownOptions[1]);

        await sharedPage.reload({ waitUntil: "domcontentloaded" });

        targetDropdown = getLocator(userPage);
        await targetDropdown.waitFor({ state: "visible" });

        await expect(targetDropdown).toHaveText(dropdownOptions[0]);
      });

      test(`TC${tcIndex++} - Verify clicking outside pulldown`, async () => {
        await targetDropdown.click();
        await expect(sharedPage.getByRole("listbox")).toBeVisible();

        // Thao tác đóng dropdown: ấn Escape hoặc click ngoài vùng dropdown
        await closeOpenListbox(sharedPage, userPage);

        await expect(sharedPage.getByRole("listbox")).toBeHidden();
      });

      test(`TC${tcIndex++} - Verify keyboard navigation`, async () => {
        await targetDropdown.click();

        await sharedPage.keyboard.press("ArrowDown");
        await sharedPage.keyboard.press("Enter");

        const currentText = await targetDropdown.innerText();
        await expect(sharedPage.getByRole("listbox")).toBeHidden();
        expect(currentText).toBeTruthy();
      });
    });
  });

  test.describe("5. Pagination", () => {
    test.beforeEach(async () => {
      await userPage.navigateToUser();
    });

    test(`TC${tcIndex++} - Verify Pagination UI display`, async () => {
      await expect(userPage.paginationNextPageButton).toBeVisible();
      await expect(userPage.paginationLastPageButton).toBeVisible();

      await expect(userPage.paginationFirstPageButton).toBeDisabled();
      await expect(userPage.paginationPrevPageButton).toBeDisabled();
    });

    test(`TC${tcIndex++} - Verify display when focused on any page`, async () => {
      const activePageBtn = sharedPage.getByRole("button", {
        name: userData.pagination.page1ButtonRegex,
      });
      await expect(activePageBtn).toHaveAttribute("aria-current", "page");
    });

    test(`TC${tcIndex++} - Verify pagination across data thresholds`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.testKeywords.notFoundForPagination,
      });
      const noDataCell = sharedPage
        .getByRole("cell")
        .filter({ hasText: userData.labels.noDataMessage });
      await expect(noDataCell).toBeVisible();
      await expect(userPage.paginationNextPageButton).toBeHidden();

      await userPage.clearFilters();

      const count = await userPage.tableRows.count();
      expect(count).toBeLessThanOrEqual(10);
      await expect(userPage.paginationNextPageButton).toBeVisible();
    });

    test(`TC${tcIndex++} - Verify < (Previous) icon`, async () => {
      await expect(userPage.paginationPrevPageButton).toBeDisabled();

      await userPage.paginationNextPageButton.click();
      await expect(userPage.paginationPrevPageButton).toBeVisible();
      await expect(userPage.paginationPrevPageButton).toBeEnabled();

      await userPage.paginationPrevPageButton.click();
      await expect(userPage.paginationPrevPageButton).toBeDisabled();
    });

    test(`TC${tcIndex++} - Verify << (First) icon`, async () => {
      await expect(userPage.paginationFirstPageButton).toBeDisabled();

      await userPage.paginationNextPageButton.click();

      await expect(userPage.paginationFirstPageButton).toBeVisible();
      await expect(userPage.paginationFirstPageButton).toBeEnabled();

      await userPage.paginationFirstPageButton.click();
      await expect(userPage.paginationFirstPageButton).toBeDisabled();
    });

    test(`TC${tcIndex++} - Verify > (Next) icon`, async () => {
      await expect(userPage.paginationNextPageButton).toBeVisible();
      await expect(userPage.paginationNextPageButton).toBeEnabled();

      await userPage.paginationNextPageButton.click();
      await expect(userPage.paginationFirstPageButton).toBeVisible();
      await expect(userPage.paginationPrevPageButton).toBeEnabled();

      // Trở về trang 1
      await userPage.paginationPrevPageButton.click();
      await expect(userPage.paginationSummary).toContainText(userData.pagination.firstPagePrefix);
    });

    test(`TC${tcIndex++} - Verify >> (Last) icon`, async () => {
      await expect(userPage.paginationLastPageButton).toBeVisible();
      await expect(userPage.paginationLastPageButton).toBeEnabled();

      await userPage.paginationLastPageButton.click();
      await expect(userPage.paginationLastPageButton).toBeDisabled();
      await expect(userPage.paginationNextPageButton).toBeDisabled();

      // Trở về trang 1
      await userPage.paginationFirstPageButton.click();
      await expect(userPage.paginationSummary).toContainText(userData.pagination.firstPagePrefix);
    });

    test(`TC${tcIndex++} - Verify clicking any page number`, async () => {
      const page2Btn = sharedPage.getByRole("button", {
        name: userData.pagination.page2ButtonRegex,
      });
      await expect(page2Btn).toBeVisible();
      await page2Btn.click();
      await expect(page2Btn).toHaveAttribute("aria-current", "page");

      // Trở về trang 1
      await userPage.paginationFirstPageButton.click();
      await expect(userPage.paginationSummary).toContainText(userData.pagination.firstPagePrefix);
    });

    test(`TC${tcIndex++} - Verify record count summary display (Pagination Summary)`, async () => {
      const summaryText = await userPage.paginationSummary.innerText();

      const match = summaryText.match(userData.pagination.summaryRegex);
      expect(match).not.toBeNull();

      const totalRecords = parseInt(match[1].replace(/,/g, ""), 10);
      const startRecord = parseInt(match[2].replace(/,/g, ""), 10);
      const endRecord = parseInt(match[3].replace(/,/g, ""), 10);

      expect(startRecord).toBe(1);
      expect(endRecord).toBe(Math.min(10, totalRecords));

      const currentRowsCount = await userPage.tableRows.count();
      expect(currentRowsCount).toBe(endRecord - startRecord + 1);

      await verifySecondPagePaginationIfMultiPage(userPage, totalRecords);
    });
  });

  test.describe("6. Table (Data Table)", () => {
    test.beforeEach(async () => {
      await userPage.navigateToUser();
      await userPage.clearFilters();
    });

    test(`TC${tcIndex++} - Verify all Table Header columns display in correct order`, async () => {
      const headers = userPage.userTable.locator(userData.selectors.tableHeaders);
      const count = await headers.count();

      expect(count).toBe(userData.tableHeaders.length);

      for (let i = 0; i < count; i++) {
        const headerText = await headers.nth(i).innerText();
        expect(headerText.trim()).toBe(userData.tableHeaders[i]);
      }
    });

    test(`TC${tcIndex++} - Verify default Data Rows display`, async () => {
      const rowsCount = await userPage.tableRows.count();
      expect(rowsCount).toBeLessThanOrEqual(10);
      test.skip(rowsCount === 0, "No user rows available to verify default data row cell count");

      const firstRowCells = userPage.tableRows.first().locator(userData.selectors.tableCells);
      const cellCount = await firstRowCells.count();
      expect(cellCount).toBe(userData.tableHeaders.length);
    });

    test(`TC${tcIndex++} - Verify Empty State display when table has no data`, async () => {
      await userPage.searchUsers({
        usernameOrId: userData.testKeywords.notFoundForTable,
      });

      const noDataCell = sharedPage
        .getByRole("cell")
        .filter({ hasText: userData.labels.noDataMessage });

      await expect(noDataCell).toBeVisible();
    });

    test(`TC${tcIndex++} - Verify show/hide toggle for Column Group 1 (+4)`, async () => {
      await userPage.clearFilters();
      let headers = userPage.userTable.locator(userData.selectors.tableHeaders);

      const plus4Btn = userPage.userTable
        .locator(userData.selectors.headerCell)
        .filter({ hasText: userData.tableExpandGroups.group1.toggleBtn });
      await plus4Btn.click();

      await expect(headers).toHaveCount(28);

      for (const col of userData.tableExpandGroups.group1.columns) {
        await expect(
          userPage.userTable.locator(userData.selectors.headerCell).filter({ hasText: col }),
        ).toBeVisible();
      }

      await headers.nth(userData.selectors.columnIndex.expandToggle).click();

      await expect(headers).toHaveCount(24);
      await expect(
        userPage.userTable
          .locator(userData.selectors.headerCell)
          .filter({ hasText: userData.tableExpandGroups.group1.columns[0] }),
      ).toBeHidden();
    });

    test(`TC${tcIndex++} - Verify show/hide toggle for Column Group 2 (+6)`, async () => {
      let headers = userPage.userTable.locator(userData.selectors.tableHeaders);

      const plus6Btn = userPage.userTable
        .locator(userData.selectors.headerCell)
        .filter({ hasText: userData.tableExpandGroups.group2.toggleBtn });
      await plus6Btn.click();

      await expect(headers).toHaveCount(30);

      for (const col of userData.tableExpandGroups.group2.columns) {
        await expect(
          userPage.userTable.locator(userData.selectors.headerCell).filter({ hasText: col }),
        ).toBeVisible();
      }

      await headers.nth(userData.selectors.columnIndex.collapseToggle).click();

      await expect(headers).toHaveCount(24);
      await expect(
        userPage.userTable
          .locator(userData.selectors.headerCell)
          .filter({ hasText: userData.tableExpandGroups.group2.columns[0] }),
      ).toBeHidden();
    });
  });
});
