import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD100AgencyListPage } from "../../../src/pages/agency/AD100Page.js";
import { AD100AgencyAPI } from "../../../src/api/agency/AD100API.js";
import { ad100Data } from "../../../src/test-data/agency/ad100Data.js";
import { apiAd100Data } from "../../../src/test-data/agency/apiAd100Data.js";
import { ENDPOINTS } from "../../../src/config/endpoint.js";

function verifyFirstAgencyRow(firstUiRow, firstApiItem) {
  if (firstApiItem.agency_code) {
    expect(firstUiRow.agencyCode).toContain(firstApiItem.agency_code);
  }
  if (firstApiItem.name) {
    expect(firstUiRow.name).toContain(firstApiItem.name);
  }
}

test.describe("E2E AD100: Triple-Layer Data Consistency (UI <-> API)", () => {
  let agencyPage;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(ad100Data.timeouts.suiteTimeout);
    await page.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());
    agencyPage = new AD100AgencyListPage(page);
  });

  // @tc: [AD100-E2E-01]
  test("TC_E2E_01: Reconcile Agency list data consistency between Backend API and UI", async ({
    authenticatedRequest,
  }) => {
    const api = new AD100AgencyAPI(authenticatedRequest);
    const apiResponse = await api.getAgencyList({
      method: METHODS.POST,
      payload: apiAd100Data.defaultParams,
    });

    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.OK);
    const apiData = await apiResponse.json();

    await agencyPage.goto();
    await expect(agencyPage.table).toBeVisible({
      timeout: ad100Data.timeouts.pageLoad,
    });

    const apiList = apiData.data || apiData.items || [];
    const expectedCount = Math.min(
      apiList.length,
      ad100Data.pagination.defaultItemsPerPage,
    );
    await expect(agencyPage.tableRows).toHaveCount(expectedCount, {
      timeout: ad100Data.timeouts.pageLoad,
    });

    test.skip(expectedCount === 0, "Không có Agency nào để đối chiếu dòng đầu tiên");
    const firstUiRow = await agencyPage.getRowData(0);
    verifyFirstAgencyRow(firstUiRow, apiList[0]);
  });

  // @tc: [AD100-E2E-02]
  test("TC_E2E_02: Keyword search on UI triggers matching API payload parameters", async ({
    page,
  }) => {
    await agencyPage.goto();

    const searchKeyword = ad100Data.searchTestData.kanjiKeyword;
    await agencyPage.fillSearchKeyword(searchKeyword);

    const [request] = await Promise.all([
      page.waitForRequest(
        (req) => req.url().includes(ENDPOINTS.AGENCY.GET_LIST) && req.method() === METHODS.POST,
      ),
      agencyPage.searchButton.click(),
    ]);

    const postData = request.postDataJSON();
    expect(postData).toBeTruthy();
    expect(postData.q).toBe(searchKeyword);

    await agencyPage.waitForLoadingDetached();
    await expect(agencyPage.table).toBeVisible();
  });
});
