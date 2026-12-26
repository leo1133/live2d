import { test, expect } from "../../../src/fixtures/baseTest.js";
import { GachaPage } from "../../../src/pages/gacha/AQ100Page.js";
import { GachaAPI } from "../../../src/api/gacha/AQ100API.js";
import { gachaData } from "../../../src/test-data/gacha/aq100Data.js";
import { apiGachaData } from "../../../src/test-data/gacha/apiAq100Data.js";
import { METHODS, HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { ENDPOINTS, getUiSessionFile } from "../../../src/config/endpoint.js";

function verifySummaryTotalCount(summaryText, expectedTotal) {
  if (!summaryText || !gachaData.pagination.summaryRegex.test(summaryText)) return;
  const match = summaryText.match(gachaData.pagination.summaryRegex);
  const uiTotalCount = parseInt(match[1].replace(/,/g, ""), 10);
  expect(uiTotalCount).toBe(expectedTotal);
}

function getExpectedStatusLabel(status) {
  return status === apiGachaData.filterParams.status.public
    ? gachaData.filterOptions.status[1]
    : gachaData.filterOptions.status[2];
}

test.describe.serial("E2E Gacha Management", () => {
  let sharedPage;
  let gachaPage;
  let gachaApi;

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
    // Chặn tải hình ảnh tĩnh nặng (3D previews, avatars) để giảm tải mạng
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());
    gachaPage = new GachaPage(sharedPage);
    await sharedPage.goto(gachaData.url, { waitUntil: "domcontentloaded" });
    await gachaPage.searchInput.waitFor({ state: "visible", timeout: gachaData.timeouts.elementVisible });
  });

  test.beforeEach(async ({ authenticatedRequest }) => {
    test.setTimeout(60000);
    gachaApi = new GachaAPI(authenticatedRequest);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  async function ensureGachaPage() {
    if (!sharedPage.url().includes(gachaData.url)) {
      await sharedPage.goto(gachaData.url, { waitUntil: "domcontentloaded" });
    } else {
      await gachaPage.clearFilters();
    }
    await gachaPage.searchInput.waitFor({ state: "visible", timeout: gachaData.timeouts.elementVisible });
  }

  async function fetchGachaApi(extraParams = {}) {
    const apiResponse = await gachaApi.getGachas({
      method: METHODS.GET,
      queryParams: {
        page: apiGachaData.defaultParams.page,
        items_per_page: apiGachaData.defaultParams.items_per_page,
        ...extraParams,
      },
    });
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.OK);
    return await apiResponse.json();
  }

  async function executeWithApiResponse(action) {
    const [_, actionResult] = await Promise.all([
      sharedPage.waitForResponse(
        (resp) =>
          resp.url().includes(ENDPOINTS.GACHA.GET_LIST) &&
          resp.status() === HTTP_STATUS_CODE.OK,
      ),
      action(),
    ]);
    return actionResult;
  }

  test("TC01: Sync Total Count & Table Rows (UI vs API)", async () => {
    await ensureGachaPage();

    const body = await fetchGachaApi();

    const summaryText = await gachaPage.paginationSummary
      .innerText()
      .catch(() => "");
    verifySummaryTotalCount(summaryText, body.total_count);

    await expect(gachaPage.tableRows).toHaveCount(body.data.length);
  });

  test("TC02: Sync row-by-row Table data (UI vs API)", async () => {
    await ensureGachaPage();

    const body = await fetchGachaApi();

    const rowsCount = await gachaPage.tableRows.count();
    expect(rowsCount).toBe(body.data.length);

    for (let i = 0; i < body.data.length; i++) {
      const item = body.data[i];
      const row = gachaPage.tableRows.nth(i);

      await expect(row).toContainText(item.id.toString());
      await expect(row).toContainText(item.name);

      await expect(row).toContainText(getExpectedStatusLabel(item.status));
    }
  });

  test("TC03: Sync Keyword search (UI vs API)", async () => {
    await ensureGachaPage();

    const listBody = await fetchGachaApi();
    const keyword = listBody.data[0]?.name ?? apiGachaData.filterParams.keyword.valid;

    await executeWithApiResponse(() => gachaPage.searchModel(keyword));

    const searchBody = await fetchGachaApi({ keyword });

    await expect(gachaPage.tableRows).toHaveCount(searchBody.data.length);

    test.skip(searchBody.data.length === 0, "Không có kết quả tìm kiếm để đối chiếu dòng đầu tiên");
    const firstRow = gachaPage.tableRows.first();
    await expect(firstRow).toContainText(keyword);
  });

  test("TC04: Sync Status filter (UI vs API)", async () => {
    await ensureGachaPage();

    await gachaPage.statusFilterDropdown.click();
    await sharedPage
      .getByText(gachaData.filterOptions.status[1], { exact: true })
      .last()
      .click();

    await executeWithApiResponse(() => gachaPage.searchButton.click());

    const publicBody = await fetchGachaApi({
      status: apiGachaData.filterParams.status.public,
    });

    await expect(gachaPage.tableRows).toHaveCount(publicBody.data.length);
  });

  test("TC05: Sync No Data search (UI vs API)", async () => {
    await ensureGachaPage();

    const invalidKeyword = apiGachaData.filterParams.keyword.invalid;

    await executeWithApiResponse(() => gachaPage.searchModel(invalidKeyword));

    const body = await fetchGachaApi({ keyword: invalidKeyword });

    expect(body.data).toHaveLength(0);
    expect(body.total_count).toBe(0);

    await expect(
      sharedPage.getByText(gachaData.labels.noDataMessage),
    ).toBeVisible();
  });

  test("TC06: Clear Filter restores synced data (UI vs API)", async () => {
    await ensureGachaPage();

    await gachaPage.searchInput.fill(apiGachaData.filterParams.keyword.invalid);
    await executeWithApiResponse(() => gachaPage.searchButton.click());
    await executeWithApiResponse(() => gachaPage.clearFilters());

    const body = await fetchGachaApi();

    await expect(gachaPage.tableRows).toHaveCount(body.data.length);
  });
});
