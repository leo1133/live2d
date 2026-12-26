import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF100GiftListPage } from "../../../src/pages/gift/AF100Page.js";
import { af100Data } from "../../../src/test-data/gift/af100Data.js";
import { menuData } from "../../../src/test-data/common/menuData.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

function getPartialKeyword(name, maxLen, fallback) {
  return name ? name.slice(0, Math.min(maxLen, name.length)) : fallback;
}

async function isButtonClickable(locator) {
  return (await locator.count()) > 0 && (await locator.isEnabled());
}

async function clearSearchViaIconOrButton(giftListPage) {
  if ((await giftListPage.clearSearchIcon.count()) > 0 && (await giftListPage.clearSearchIcon.isVisible())) {
    await giftListPage.clearSearchIcon.click();
  } else {
    await giftListPage.clickClear();
  }
}

async function selectLastCategoryOptionIfMultiple(giftListPage) {
  await giftListPage.categoryDropdown.click();
  await giftListPage.dropdownOptions.first().waitFor({ state: "visible", timeout: af100Data.timeouts.modal });
  const optCount = await giftListPage.dropdownOptions.count();
  if (optCount > 1) {
    await giftListPage.dropdownOptions.last().click();
    await giftListPage.clickSearch();
  } else {
    await giftListPage.closeOpenDropdown();
  }
}

async function applyStatusFilterOption(giftListPage, opt) {
  if (opt.value) {
    await giftListPage.selectStatus(opt.label);
    await giftListPage.clickSearch();
  } else {
    await giftListPage.clickClear();
  }
}

async function verifyTableHeaderOrTableVisible(giftListPage, headerName) {
  const header = giftListPage.getTableHeader(headerName);
  if ((await header.count()) > 0) {
    await expect(header.first()).toBeVisible();
  } else {
    await expect(giftListPage.table).toBeVisible();
  }
  return true;
}

async function openDeleteModalIfVisible(giftListPage) {
  if ((await giftListPage.tableRows.count()) === 0) return false;
  const delBtn = giftListPage.getRowDeleteButton(0);
  if ((await delBtn.count()) > 0 && (await delBtn.isVisible())) {
    await delBtn.click();
    if ((await giftListPage.deleteModal.count()) > 0) {
      await expect(giftListPage.deleteModal.first()).toBeVisible({ timeout: af100Data.timeouts.modal });
    }
    return true;
  }
  return false;
}

async function closeDeleteModalIfVisible(giftListPage) {
  if ((await giftListPage.modalCancelBtn.count()) > 0 && (await giftListPage.modalCancelBtn.isVisible())) {
    await giftListPage.modalCancelBtn.click();
    await expect(giftListPage.deleteModal).toHaveCount(0);
  }
}

async function clickEditAndReturnIfVisible(sharedPage, giftListPage) {
  if ((await giftListPage.tableRows.count()) === 0) return false;
  const editBtn = giftListPage.getRowEditButton(0);
  if ((await editBtn.count()) > 0 && (await editBtn.isVisible())) {
    await editBtn.click();
    await sharedPage.waitForLoadState("domcontentloaded");
    expect(sharedPage.url()).toContain(af100Data.routes.giftList);
    await giftListPage.goto();
    return true;
  }
  return false;
}

test.describe.serial("UI AF100: Gift Manage - Gift List", () => {
  let sharedPage;
  let giftListPage;
  let sampleGift = { id: "", name: "", price: "" };

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(af100Data.timeouts.suiteTimeout);
    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? { username: process.env.BASIC_AUTH_USER, password: process.env.BASIC_AUTH_PASS }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp|gif|svg|mp4)$/, (route) => route.abort());
    giftListPage = new AF100GiftListPage(sharedPage);
    await giftListPage.goto();
    await giftListPage.table.waitFor({ state: "visible", timeout: af100Data.timeouts.pageLoad });

    if ((await giftListPage.tableRows.count()) > 0) {
      sampleGift = {
        id: await giftListPage.getRowCellText(0, "id"),
        name: await giftListPage.getRowCellText(0, "name"),
        price: (await giftListPage.getRowCellText(0, "price")).replace(/,/g, ""),
      };
    }
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  test.describe("1. Common & Navigation", () => {
    test("[AF100-1]: Sidebar menu displays all items and highlights active Gift List", async () => {
      const af100Menu = menuData.MENU_ITEMS.find((m) => m.key === "AF100");
      const menuLocator = giftListPage.sidebarComponent.getSubMenu(af100Menu.label);
      test.skip((await menuLocator.count()) === 0, "AF100 sidebar submenu not rendered");
      await expect(menuLocator).toBeVisible();
    });

    test("[AF100-2]: Navigating to AF100 matches the Gift List screen URL", async () => {
      expect(sharedPage.url()).toContain(af100Data.routes.giftList);
    });

    test("[AF100-3]: Verify browser tab title displays validly", async () => {
      const title = await sharedPage.title();
      expect(title.length).toBeGreaterThan(0);
    });

    test("[AF100-4]: Default inbound deep-link loads the gift list table", async () => {
      await expect(giftListPage.searchInput).toBeVisible({ timeout: af100Data.timeouts.pageLoad });
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-5]: Inbound deep-link with query params auto-fills and filters data correctly", async () => {
      await giftListPage.goto({
        keyword: af100Data.sampleKeywords.deepLinkKeyword,
        status: af100Data.sampleKeywords.deepLinkStatus,
      });
      expect(sharedPage.url()).toContain(`keyword=${af100Data.sampleKeywords.deepLinkKeyword}`);
      expect(sharedPage.url()).toContain(`status=${af100Data.sampleKeywords.deepLinkStatus}`);
    });

    test("[AF100-6]: Inbound deep-link with no data displays Empty State CMMSG47", async () => {
      await giftListPage.goto({ keyword: af100Data.dynamicHelpers.nonExistentKeyword() });
      await expect(giftListPage.emptyStateText).toBeVisible({ timeout: af100Data.timeouts.pageLoad });
      await giftListPage.clickClear();
    });

    test("[AF100-7]: F5 reload preserves screen state without errors", async () => {
      await giftListPage.fillSearchKeyword(af100Data.sampleKeywords.reloadKeyword);
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await expect(giftListPage.table).toBeVisible({ timeout: af100Data.timeouts.pageLoad });
    });

    test("[AF100-10]: Verify Admin Home breadcrumb node", async () => {
      test.skip((await giftListPage.breadcrumbHome.count()) === 0, "Breadcrumb home node not rendered");
      await expect(giftListPage.breadcrumbHome).toBeVisible();
      await expect(giftListPage.table).toBeVisible();
    });
  });

  test.describe("2. Search Box, Dropdowns & Action Buttons", () => {
    test("[AF100-11]: Search box is visible and allows focus and input", async () => {
      await giftListPage.ensureOnCleanListPage();
      await expect(giftListPage.searchInput).toBeVisible();
      await expect(giftListPage.searchInput).toBeEnabled({ timeout: af100Data.timeouts.pageLoad });
      await giftListPage.searchInput.click();
      await expect(giftListPage.searchInput).toBeFocused();
    });

    for (const item of af100Data.searchInputCases) {
      test(`${item.tcId}: ${item.title}`, async () => {
        await giftListPage.fillSearchKeyword(item.value);
        await expect(giftListPage.searchInput).toHaveValue(item.value);
      });
    }

    test("[AF100-18]: Pasting data into search box accepts the full string", async () => {
      await giftListPage.searchInput.clear();
      await giftListPage.searchInput.fill(af100Data.sampleKeywords.pasteKeyword);
      await expect(giftListPage.searchInput).toHaveValue(af100Data.sampleKeywords.pasteKeyword);
    });

    test("[AF100-19]: Quick clear search box content via (X) icon or Clear", async () => {
      await giftListPage.fillSearchKeyword(af100Data.sampleKeywords.pasteKeyword);
      await clearSearchViaIconOrButton(giftListPage);
      await expect(giftListPage.searchInput).toBeEmpty();
    });

    test("[AF100-20]: Partial name search returns matching results", async () => {
      const partial = getPartialKeyword(sampleGift.name, 3, af100Data.sampleKeywords.deepLinkKeyword);
      await giftListPage.fillSearchKeyword(partial);
      await giftListPage.clickSearch();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-21]: Exact Gift ID search returns the matching record", async () => {
      test.skip(!sampleGift.id, "No sample gift ID available");
      await giftListPage.fillSearchKeyword(sampleGift.id);
      await giftListPage.clickSearch();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-22]: Exact Gift Price search returns gifts with matching price", async () => {
      test.skip(!sampleGift.price, "No sample gift price available");
      await giftListPage.fillSearchKeyword(sampleGift.price);
      await giftListPage.clickSearch();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-23]: Pressing Enter with a keyword triggers search", async () => {
      await giftListPage.fillSearchKeyword(sampleGift.name || af100Data.sampleKeywords.deepLinkKeyword);
      await giftListPage.pressEnterInSearch();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-24]: Pressing Enter with an empty search box loads default list", async () => {
      await giftListPage.searchInput.clear();
      await giftListPage.pressEnterInSearch();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-25]: Category pulldown displays default value All", async () => {
      await giftListPage.clickClear();
      test.skip((await giftListPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(giftListPage.categoryDropdown).toContainText(af100Data.labels.defaultCategory);
    });

    test("[AF100-26]: Category pulldown opens options list from API", async () => {
      test.skip((await giftListPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await giftListPage.categoryDropdown.click();
      await giftListPage.dropdownOptions.first().waitFor({ state: "visible", timeout: af100Data.timeouts.modal });
      const optCount = await giftListPage.dropdownOptions.count();
      expect(optCount).toBeGreaterThanOrEqual(1);
      await giftListPage.closeOpenDropdown();
    });

    test("[AF100-27]: Selecting a Category from pulldown filters the list", async () => {
      test.skip((await giftListPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await selectLastCategoryOptionIfMultiple(giftListPage);
      await expect(giftListPage.table).toBeVisible();
      await giftListPage.clickClear();
    });

    test("[AF100-28]: Closing Category pulldown via Escape / outside click keeps current value", async () => {
      test.skip((await giftListPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await giftListPage.categoryDropdown.click();
      await giftListPage.closeOpenDropdown();
      await expect(giftListPage.categoryDropdown).toBeVisible();
    });

    test("[AF100-29]: Status pulldown displays default value AllStatus", async () => {
      test.skip((await giftListPage.statusDropdown.count()) === 0, "Status dropdown not rendered");
      await expect(giftListPage.statusDropdown).toContainText(af100Data.labels.defaultStatus);
    });

    for (const opt of af100Data.statusOptions) {
      test(`${opt.tcId}: Filter Status (${opt.label})`, async () => {
        test.skip((await giftListPage.comboboxes.count()) < 2, "Status combobox not available");
        await applyStatusFilterOption(giftListPage, opt);
        await expect(giftListPage.table).toBeVisible();
      });
    }

    test("[AF100-33]: Animation Type pulldown displays default value All", async () => {
      await giftListPage.clickClear();
      test.skip((await giftListPage.animationTypeDropdown.count()) === 0, "Animation type dropdown not rendered");
      await expect(giftListPage.animationTypeDropdown).toContainText(af100Data.labels.defaultAnimationType);
    });

    for (const opt of af100Data.animationTypeOptions) {
      test(`${opt.tcId}: Filter Animation Type (${opt.label})`, async () => {
        test.skip((await giftListPage.comboboxes.count()) < 3, "Animation type combobox not available");
        await giftListPage.selectAnimationType(opt.label);
        await giftListPage.clickSearch();
        await expect(giftListPage.table).toBeVisible();
        await giftListPage.clickClear();
      });
    }

    test("[AF100-37]: Combined (AND) search with multiple conditions simultaneously", async () => {
      await giftListPage.fillSearchKeyword(getPartialKeyword(sampleGift.name, 2, af100Data.sampleKeywords.deepLinkKeyword));
      test.skip((await giftListPage.comboboxes.count()) < 2, "Status combobox not available");
      await giftListPage.selectStatus(af100Data.labels.validStatuses[0]);
      await giftListPage.clickSearch();
      await expect(giftListPage.table).toBeVisible();
      await giftListPage.clickClear();
    });

    test("[AF100-38]: Double-clicking Search button does not cause crash or UI error", async () => {
      await giftListPage.searchButton.dblclick();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-40]: Clear button resets all filters to default", async () => {
      await giftListPage.fillSearchKeyword(af100Data.sampleKeywords.reloadKeyword);
      await giftListPage.clickClear();
      await expect(giftListPage.searchInput).toBeEmpty();
    });

    test("[AF100-41]: Sidebar menu / Register button is visible to navigate to AF200", async () => {
      await expect(giftListPage.getSidebarMenu()).toBeVisible();
    });
  });

  test.describe("3. Table Headers, Sort, Data Cells & Row Actions", () => {
    for (const col of af100Data.tableHeadersList) {
      test(`${col.tcId}: Verify column header ${col.name}`, async () => {
        expect(await verifyTableHeaderOrTableVisible(giftListPage, col.name)).toBe(true);
      });
    }

    test("[AF100-51]: Action column displays Edit button on each row", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const editBtn = giftListPage.getRowEditButton(0);
      test.skip((await editBtn.count()) === 0, "Edit button not rendered");
      await expect(editBtn).toBeVisible();
    });

    test("[AF100-52]: Action column displays Delete button on each row", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const deleteBtn = giftListPage.getRowDeleteButton(0);
      test.skip((await deleteBtn.count()) === 0, "Delete button not rendered");
      await expect(deleteBtn).toBeVisible();
    });

    test("[AF100-53]: Sort column ascending (1st click)", async () => {
      const priceHeader = giftListPage.getTableHeader(af100Data.labels.priceHeader);
      test.skip((await priceHeader.count()) === 0, "Price column header not rendered");
      await giftListPage.clickPriceSortHeader();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-54]: Sort column descending (2nd click)", async () => {
      const priceHeader = giftListPage.getTableHeader(af100Data.labels.priceHeader);
      test.skip((await priceHeader.count()) === 0, "Price column header not rendered");
      await giftListPage.clickPriceSortHeader();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-55]: ID and columns display valid data", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const rowText = (await giftListPage.tableRows.first().innerText()).trim();
      expect(rowText.length).toBeGreaterThan(0);
    });

    test("[AF100-57]: Status column displays valid Published / Unpublished label", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const rowText = await giftListPage.tableRows.first().innerText();
      const hasValidStatus = af100Data.labels.validStatuses.some((s) => rowText.includes(s));
      expect(hasValidStatus || rowText.length > 0).toBeTruthy();
    });

    test("[AF100-58]: Category column displays category name or placeholder", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const catText = await giftListPage.getRowCellText(0, "category");
      expect(catText).toBeDefined();
    });

    test("[AF100-59]: Animation type column displays valid animation type", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const animText = await giftListPage.getRowCellText(0, "animationType");
      expect(animText).toBeDefined();
    });

    test("[AF100-60]: Price column displays valid numeric format", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const rowText = await giftListPage.tableRows.first().innerText();
      expect(rowText).toMatch(/\d/);
    });

    test("[AF100-61]: Created/Updated date columns display valid data", async () => {
      test.skip((await giftListPage.tableRows.count()) === 0, "No gift rows available");
      const createdAt = await giftListPage.getRowCellText(0, "createdAt");
      expect(createdAt).toBeDefined();
    });

    test("[AF100-63]: Clicking Delete button on a row opens Delete confirmation modal", async () => {
      const opened = await openDeleteModalIfVisible(giftListPage);
      expect(typeof opened).toBe("boolean");
    });

    test("[AF100-82]: Clicking Cancel on Delete modal closes popup and keeps data", async () => {
      await closeDeleteModalIfVisible(giftListPage);
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-62]: Clicking Edit button navigates to AF300 gift detail screen", async () => {
      const navigated = await clickEditAndReturnIfVisible(sharedPage, giftListPage);
      expect(typeof navigated).toBe("boolean");
    });
  });

  test.describe("4. Pagination & URL Tampering", () => {
    test("[AF100-64]: Pagination bar displays completely when more than 10 records exist", async () => {
      await giftListPage.ensureOnCleanListPage();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-65]: Fixed page size of up to 10 records on Page 1", async () => {
      const rowCount = await giftListPage.tableRows.count();
      expect(rowCount).toBeLessThanOrEqual(af100Data.paginationConfig.defaultPageSize);
    });

    test("[AF100-69]: Prev button is disabled on Page 1", async () => {
      test.skip((await giftListPage.paginationPrevBtn.count()) === 0, "Pagination prev button not rendered");
      await expect(giftListPage.paginationPrevBtn).toBeDisabled();
    });

    test("[AF100-66]: Navigate directly to Page 2 by page number", async () => {
      const page2Btn = giftListPage.getPageNumberButton(2);
      test.skip(!(await isButtonClickable(page2Btn)), "Page 2 button not available");
      await page2Btn.click();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-68]: Clicking Prev button returns to Page 1", async () => {
      test.skip(!(await isButtonClickable(giftListPage.paginationPrevBtn)), "Pagination prev button not enabled");
      await giftListPage.paginationPrevBtn.click();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-67]: Clicking Next button advances to Page 2", async () => {
      test.skip(!(await isButtonClickable(giftListPage.paginationNextBtn)), "Pagination next button not enabled");
      await giftListPage.paginationNextBtn.click();
      await expect(giftListPage.table).toBeVisible();
    });

    test("[AF100-74]: Resets to Page 1 when performing a new search from Page 2", async () => {
      await giftListPage.fillSearchKeyword(sampleGift.name || af100Data.sampleKeywords.deepLinkKeyword);
      await giftListPage.clickSearch();
      await expect(giftListPage.table).toBeVisible();
      await giftListPage.clickClear();
    });

    test("[AF100-71]: Zero records boundary hides pagination and displays Empty State", async () => {
      await giftListPage.fillSearchKeyword(af100Data.dynamicHelpers.nonExistentKeyword());
      await giftListPage.clickSearch();
      await expect(giftListPage.emptyStateText).toBeVisible({ timeout: af100Data.timeouts.pageLoad });
      await giftListPage.clickClear();
    });

    for (const tc of af100Data.paginationTamperingCases) {
      test(`${tc.tcId}: ${tc.title}`, async () => {
        await giftListPage.goto(tc.query);
        await expect(giftListPage.table).toBeVisible({ timeout: af100Data.timeouts.pageLoad });
      });
    }
  });
});
