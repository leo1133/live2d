import { test, expect } from "../../../src/fixtures/baseTest.js";
import { UserPage } from "../../../src/pages/user/AE100Page.js";
import { userData } from "../../../src/test-data/user/ae100Data.js";
import { ENDPOINTS, getUiSessionFile } from "../../../src/config/endpoint.js";
import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";

test.describe("E2E User List Suite: UI + API Integration", () => {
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
    userPage = new UserPage(sharedPage);
    await sharedPage.goto(userData.url, { waitUntil: "domcontentloaded" });
    await userPage.searchInput.waitFor({ state: "visible", timeout: userData.timeouts.elementVisible });
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  test("TC_E2E_01: Verify Total Count sync between UI and API", async ({
    authenticatedRequest,
  }) => {
    const summaryText = await userPage.paginationSummary.innerText();
    const match = summaryText.match(userData.pagination.summaryRegex);
    expect(match).not.toBeNull();
    const uiTotalCount = parseInt(match[1].replace(/,/g, ""), 10);

    const apiResponse = await authenticatedRequest.get(ENDPOINTS.USER.GET_LIST, {
      params: {
        page: 1,
        items_per_page: userData.pagination.defaultItemsPerPage,
      },
    });

    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.OK);

    const body = await apiResponse.json();
    const apiTotalCount = body.total_count;

    expect(uiTotalCount).toBe(apiTotalCount);

    test.skip(apiTotalCount === 0, "Không có user nào để đối chiếu số dòng bảng");
    const rowsCount = await userPage.tableRows.count();
    expect(rowsCount).toBe(body.data.length);
  });
});
