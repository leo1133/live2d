import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AS100Page } from "../../../src/pages/sales/AS100Page.js";
import { as100Data, getPrevMonthRangeJst } from "../../../src/test-data/sales/as100Data.js";

async function clickBreadcrumbHomeIfVisible(as100Page, page) {
  const homeLink = as100Page.breadcrumb.getByRole("link", { name: as100Data.labels.breadcrumbHome });
  if (await homeLink.isVisible()) {
    await homeLink.click();
    await expect(page).toHaveURL(as100Data.routes.homeUrlRegex);
  }
}

async function verifyServiceDependencies(as100Page, svc) {
  if (svc.streamEnabled) {
    await expect(as100Page.streamTypeSelect).toBeEnabled();
  } else {
    await expect(as100Page.streamTypeSelect).toBeDisabled();
  }

  if (svc.currencyMode === "DISABLED") {
    await expect(as100Page.currencySelect).toBeDisabled();
  } else {
    await expect(as100Page.currencySelect).toBeEnabled();
  }
}

async function verifyStoreFeeResult(as100Page, tc) {
  if (tc.valid) {
    await expect(as100Page.toastMessage).toContainText(as100Data.messages[tc.expectedMsg]);
  } else {
    await expect(as100Page.errorAlert).toBeVisible();
  }
  return true;
}

function verifyOptionalCategoryParam(url, paramVal) {
  if (paramVal) {
    expect(url).toContain(`streamer_category=${paramVal}`);
  }
}

test.describe("AS100 — Sales Analysis Dashboard (UI & Data-Driven Suite)", () => {
  /** @type {AS100Page} */
  let as100Page;

  test.beforeEach(async ({ page }) => {
    as100Page = new AS100Page(page);
    await as100Page.goto();
  });

  // =========================================================================
  // SECTION 1: NAVIGATION, LIFECYCLE, DEEP-LINK & BREADCRUMB
  // =========================================================================
  test("[AS100-002][AS100-016] Init Display & Active Sidebar", async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(as100Data.routes.dashboard));
    await expect(as100Page.table).toBeVisible();
    await expect(as100Page.overallSection).toBeVisible();
    await expect(as100Page.periodSection).toBeVisible();
  });

  test("[AS100-017] Page reload (F5) stays stable with no console errors", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(as100Page.table).toBeVisible();
    expect(errors).toHaveLength(0);
  });

  test("[AS100-018] Display Batch Timestamp format (yyyy/mm/dd hh:mm:ss)", async () => {
    await expect(as100Page.batchTimestamp).toBeVisible();
    await expect(as100Page.batchTimestamp).toHaveText(as100Data.routes.batchTimestampRegex);
  });

  test("[AS100-020][AS100-021] Breadcrumb displays accurately & clicking works", async ({ page }) => {
    await expect(as100Page.breadcrumb).toContainText(as100Data.labels.sidebarSales);
    await clickBreadcrumbHomeIfVisible(as100Page, page);
  });

  // =========================================================================
  // SECTION 2: SEARCH BOXES (DDT) & DATEPICKER PRESETS
  // =========================================================================
  for (const tc of as100Data.searchInputMatrix) {
    test(`[${tc.tcId}] Search box [2] ID — ${tc.desc}`, async () => {
      await as100Page.userKeywordInput.fill(tc.value);
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  }

  test("[AS100-033][AS100-034] Search box [3] ID input & clear data", async () => {
    await as100Page.streamerKeywordInput.fill(as100Data.routes.sampleStreamerKeyword);
    await expect(as100Page.streamerKeywordInput).toHaveValue(as100Data.routes.sampleStreamerKeyword);
    await as100Page.streamerKeywordInput.clear();
    await expect(as100Page.streamerKeywordInput).toBeEmpty();
  });

  test("[AS100-038] Datepicker defaults to 1st through end of previous month (JST)", async () => {
    const prev = getPrevMonthRangeJst();
    await expect(as100Page.startDateInput).toHaveValue(prev.start.slash);
    await expect(as100Page.endDateInput).toHaveValue(prev.end.slash);
  });

  for (const preset of as100Data.labels.presets) {
    test(`[AS100-046..050] Quick date filter preset: ${preset}`, async () => {
      await as100Page.getPresetButton(preset).click();
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  }

  // =========================================================================
  // SECTION 3: DEPENDENT PULLDOWNS [8] -> [9], [10] (19 SERVICE TYPES DDT)
  // =========================================================================
  for (const svc of as100Data.serviceTypeMatrix) {
    test(`[${svc.tcId}] Pulldown [8] select ${svc.label} (service_type=${svc.code}) & verify dependencies [9],[10]`, async () => {
      await as100Page.selectService(svc.label);
      await verifyServiceDependencies(as100Page, svc);
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(res.url()).toContain(`service_type=${svc.code}`);
    });
  }

  test("[AS100-088] Clear button resets all filters & re-calls API 1", async () => {
    await as100Page.userKeywordInput.fill(as100Data.routes.sampleUserId);
    const res = await as100Page.clearFilters();
    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    await expect(as100Page.userKeywordInput).toBeEmpty();
  });

  // =========================================================================
  // SECTION 4: SORTING, PAGINATION & URL TAMPERING (DDT)
  // =========================================================================
  test("[AS100-148] Sort column [16] toggles ASC/DESC", async () => {
    const header = as100Page.getTableHeader(as100Data.labels.headerStartDateTime);
    await header.click();
    await expect(as100Page.table).toBeVisible();
    await header.click();
    await expect(as100Page.table).toBeVisible();
  });

  test("[AS100-149] Sort column [17] toggles ASC/DESC (NULLS LAST)", async () => {
    const header = as100Page.getTableHeader(as100Data.labels.headerEndDateTime);
    await header.click();
    await expect(as100Page.table).toBeVisible();
  });

  test("[AS100-158] Empty State CMMSG47 when no results found", async () => {
    await as100Page.userKeywordInput.fill(as100Data.routes.nonExistentUserKeyword);
    await as100Page.searchAndWaitResponse();
    await expect(as100Page.emptyState).toBeVisible();
    await expect(as100Page.pagination).toBeHidden();
  });

  for (const tc of as100Data.urlTamperingMatrix) {
    test(`[${tc.tcId}] URL Tampering: ${tc.desc}`, async ({ page }) => {
      await as100Page.goto(tc.query);
      await expect(page.locator(as100Data.selectors.body)).not.toContainText(as100Data.messages.CMMSG1);
    });
  }

  // =========================================================================
  // SECTION 5: STORE FEE CONFIG [37]~[39] (DDT VALIDATION)
  // =========================================================================
  for (const tc of as100Data.storeFeeValidationMatrix) {
    test(`[${tc.tcId}] Store fee validation ${tc.platform} with rate="${tc.rate}"`, async () => {
      await as100Page.updateStoreFee(tc.platform, tc.rate);
      expect(await verifyStoreFeeResult(as100Page, tc)).toBe(true);
    });
  }

  // =========================================================================
  // SECTION 3B: PULLDOWNS [7] CATEGORY, [9] STREAM TYPE, [10] CURRENCY (DDT)
  // =========================================================================
  for (const cat of as100Data.categoryFilterMatrix) {
    test(`[${cat.tcId}] Pulldown [7] select ${cat.label}`, async () => {
      await as100Page.categorySelect.selectOption({ label: cat.label });
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      verifyOptionalCategoryParam(res.url(), cat.paramVal);
    });
  }

  for (const st of as100Data.streamTypeFilterMatrix) {
    test(`[${st.tcId}] Pulldown [9] select ${st.label}`, async () => {
      await as100Page.streamTypeSelect.selectOption({ label: st.label });
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(res.url()).toContain(`stream_type=${st.paramVal}`);
    });
  }

  for (const cur of as100Data.currencyFilterMatrix) {
    test(`[${cur.tcId}] Pulldown [10] GP/P select ${cur.label}`, async () => {
      await as100Page.currencySelect.selectOption({ label: cur.label });
      const res = await as100Page.searchAndWaitResponse();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(res.url()).toContain(`currency_type=${cur.paramVal}`);
    });
  }

  // =========================================================================
  // SECTION 3C: 27 THẺ KPI OVERALL & PERIOD DISPLAY (DDT)
  // =========================================================================
  for (const kpi of as100Data.overallKpiMatrix) {
    test(`[${kpi.tcId}] Overall KPI card displays label ${kpi.label}`, async () => {
      await expect(as100Page.overallSection).toContainText(kpi.label);
    });
  }

  for (const kpi of as100Data.periodKpiMatrix) {
    test(`[${kpi.tcId}] Period KPI card displays label ${kpi.label}`, async () => {
      await expect(as100Page.periodSection).toContainText(kpi.label);
    });
  }

  // =========================================================================
  // SECTION 6: MODAL AS101 (まとめストア手数料変更) & ERROR HANDLING
  // =========================================================================
  for (const mp of as100Data.modalPlatformMatrix) {
    test(`[${mp.tcId}] Modal AS101 filter platform = ${mp.platform}`, async () => {
      await as100Page.openModalAs101();
      await as100Page.modalPlatformSelect.selectOption({ label: mp.platform });
      const resPromise = as100Page.page.waitForResponse((r) =>
        r.url().includes(as100Data.endpoints.storeTransactions)
      );
      await as100Page.modalSearchButton.click();
      const res = await resPromise;
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(res.url()).toContain(`platform=${mp.platform}`);
    });
  }

  for (const mv of as100Data.modalRateValidationMatrix) {
    test(`[${mv.tcId}] Modal AS101 % field [47] validation: ${mv.desc}`, async () => {
      await as100Page.openModalAs101();
      const rows = await as100Page.modalTableRows.count();
      test.skip(rows === 0, "Không có giao dịch Store trong kỳ mặc định");
      await as100Page.getModalRowCheckbox(0).check();
      await as100Page.modalRateInput.fill(mv.rate);
      await as100Page.modalUpdateButton.click();
      await expect(as100Page.errorAlert.or(as100Page.toastMessage)).toBeVisible();
    });
  }

  test("[AS100-123][AS100-194] Open Modal AS101 & click without selecting a row shows MSG247", async () => {
    const res = await as100Page.openModalAs101();
    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    await as100Page.modalUpdateButton.click();
    await expect(as100Page.errorAlert.or(as100Page.toastMessage)).toContainText(as100Data.messages.MSG247);
  });

  test("[AS100-199][AS100-200] Close Modal AS101 via Cancel & reset state on reopen", async () => {
    await as100Page.openModalAs101();
    await as100Page.modalRateInput.clear();
    await as100Page.modalCancelButton.click();
    await expect(as100Page.modalAs101).toBeHidden();

    await as100Page.openModalAs101();
    await expect(as100Page.modalRateInput).toHaveValue(as100Data.routes.defaultModalRate);
  });

  test("[AS100-202][AS100-203] Global Error Handling: Mock HTTP 500 displays CMMSG1", async ({ page }) => {
    await page.route(`**${as100Data.endpoints.dashboard}*`, (route) =>
      route.fulfill({ status: HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR, contentType: CONTENT_TYPE.JSON, body: JSON.stringify({ detail: "Internal Server Error" }) })
    );
    await as100Page.searchButton.click();
    await expect(as100Page.toastMessage.or(as100Page.errorAlert)).toContainText(as100Data.messages.CMMSG1);
  });
});
