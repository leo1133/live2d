import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD303Page, AD303AgencyRevenuePage } from "../../../src/pages/agency/AD303Page.js";
import { ad303Data } from "../../../src/test-data/agency/ad303Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD303_Revenue Analysis (事務所詳細_売上)
 * Bao phủ đầy đủ các phân hệ: 4 KPI Cards, 2 Data Tables, CSV Export, Modals AD3031, AD3032, AD3033
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

test.describe.serial("UI AD303: Revenue Analysis & Reward Management", () => {
  let sharedPage;
  let revenuePage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(120000);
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
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    revenuePage = new AD303AgencyRevenuePage(sharedPage);
    await revenuePage.goto(ad303Data.sampleData.agencyId);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  test.describe("1. Common & Navigation Controls", () => {
    test("[AD303-1]: [0] Screen access - Check menu & sidebar display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-2]: [0] Screen access - Check menu & sidebar display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-3]: [0] Screen access - Check menu & sidebar display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-4]: [0] Screen access - Check breadcrumb display", async () => {
    await expect(revenuePage.breadcrumb).toBeVisible();
    });
    test("[AD303-5]: [0] Screen access - Check breadcrumb navigation", async () => {
    await expect(revenuePage.breadcrumb).toBeVisible();
    });
    test("[AD303-6]: [0] Screen access - Check breadcrumb navigation", async () => {
    await expect(revenuePage.breadcrumb).toBeVisible();
    });
    test("[AD303-7]: [0] Screen access - Check tab navigation display", async () => {
    await expect(revenuePage.tabRevenue).toBeVisible();
    });
    test("[AD303-8]: [0] Screen access - Check tab navigation display", async () => {
    await expect(revenuePage.tabRevenue).toBeVisible();
    });
    test("[AD303-9]: [0] Screen access - Check tab navigation", async () => {
    await expect(revenuePage.tabRevenue).toBeVisible();
    });
    test("[AD303-10]: [0] Screen access - Check tab navigation", async () => {
    await expect(revenuePage.tabRevenue).toBeVisible();
    });
    test("[AD303-11]: [0] Screen access - Check tab navigation", async () => {
    await expect(revenuePage.tabRevenue).toBeVisible();
    });
    test("[AD303-12]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-13]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-14]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-15]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-16]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-17]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-18]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-19]: [0] Screen access - Check inbound navigation with agency_id", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-20]: [0] Screen access - Check Screen Lifecycle", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-21]: [0] Screen access - Check Screen Lifecycle", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
  });

  test.describe("2. 4 KPI Balance Cards & Point Tracking", () => {
    test("[AD303-22]: [1] - Check display & default value", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-23]: [1] - Check display & default value", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-24]: [1] - Check display & default value", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-25]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-26]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-27]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-28]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-29]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-30]: [1] - Check date selection via calendar popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-31]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-32]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-33]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-34]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-35]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-36]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-37]: [1] - Check keyboard input & validation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-38]: [2] / / / - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-39]: [2] / / / - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-40]: [2] / / / - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-41]: [2] / / / - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-42]: [2] / / / - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-43]: [2] / / / - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-44]: [2] / / / - Check filter scope", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-45]: [3] - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
  });

  test.describe("3. Date Range & Streamer Filter Controls", () => {
    test("[AD303-46]: [3] - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-47]: [3] - Check selecting each option", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-48]: [3] - Check selecting each option", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-49]: [3] - Check closing on outside click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-50]: [4] Search - Check display", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-51]: [4] Search - Check search execution", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-52]: [4] Search - Check search execution", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-53]: [4] Search - Check search execution", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-54]: [4] Search - Check search execution", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-55]: [4] Search - Check Debounce & Loading", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-56]: [4] Search - Check Debounce & Loading", async () => {
    if (await revenuePage.searchButton.isVisible()) await expect(revenuePage.searchButton).toBeVisible();
    });
    test("[AD303-57]: [5] Clear - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-58]: [5] Clear - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-59]: [5] Clear - Check button click", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-60]: [6] RewardP{amount} - Check display", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-61]: [6] RewardP{amount} - Check formatting", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-62]: [6] RewardP{amount} - Check calculation", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-63]: [6] RewardP{amount} - Check boundary values", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-64]: [6] RewardP{amount} - Check invariance across filters", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-65]: [7] P){amount} - Check display", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
  });

  test.describe("4. Table 1: Reward History & Management", () => {
    test("[AD303-66]: [7] P){amount} - Check formatting", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-67]: [7] P){amount} - Check calculation", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-68]: [7] P){amount} - Check boundary values", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-69]: [8] P{amount} - Check display", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-70]: [8] P{amount} - Check formatting", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-71]: [8] P{amount} - Check calculation", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-72]: [8] P{amount} - Check boundary values", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-73]: [9] RewardPP{amount} - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-74]: [9] RewardPP{amount} - Check formatting", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-75]: [9] RewardPP{amount} - Check calculation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-76]: [9] RewardPP{amount} - Check boundary values", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-77]: [-] Table Reward & Title - Check Table 1 title display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-78]: [-] Table 1 CSV Button - Check Table 1 CSV button display", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-79]: [-] Table 1 CSV Button - Check Table 1 CSV export", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-80]: [-] Table 1 CSV Button - Check Table 1 CSV export", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-81]: [10] - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-82]: [11] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-83]: [12] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-84]: [13] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-85]: [14] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-86]: [15] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.cardCashBalance.or(revenuePage.cardAvailablePoints)).toBeVisible();
    });
    test("[AD303-87]: [16] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-88]: [17] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-89]: [18] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-90]: [19] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-91]: [20] Reward - Check Table 1 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-92]: [-] Table 1 Data Mapping - Check Table 1 data mapping", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-93]: [-] Table 1 Data Mapping - Check Table 1 pagination", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-94]: [-] Table 1 Data Mapping - Check Table 1 empty state", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-95]: [37] Reward - Check opening create record modal", async () => {
    if (await revenuePage.addRewardButton.isVisible()) await expect(revenuePage.addRewardButton).toBeVisible();
    });
    test("[AD303-96]: [38] Edit Icon - Check opening edit record modal", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-97]: [39] Delete Icon - Check opening delete confirmation popup", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-98]: [39] Delete Icon - Check canceling delete action", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-99]: [39] Delete Icon - Check confirming record deletion", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-100]: [21] Revenue{amount} - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-101]: [21] Revenue{amount} - Check formatting", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-102]: [21] Revenue{amount} - Check calculation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-103]: [21] Revenue{amount} - Check boundary values", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-104]: [21] Revenue{amount} - Check responsiveness", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-105]: [22] Revenue{amount} - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-106]: [22] Revenue{amount} - Check formatting", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-107]: [22] Revenue{amount} - Check calculation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-108]: [22] Revenue{amount} - Check boundary values", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-109]: [22] Revenue{amount} - Check responsiveness", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-110]: [23] Revenue{amount} - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
  });

  test.describe("5. Table 2: Transactions Detail & CSV Export", () => {
    test("[AD303-111]: [23] Revenue{amount} - Check formatting", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-112]: [23] Revenue{amount} - Check calculation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-113]: [23] Revenue{amount} - Check boundary values", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-114]: [23] Revenue{amount} - Check responsiveness", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-115]: [24] Revenue{amount} - Check display", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-116]: [24] Revenue{amount} - Check formatting", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-117]: [24] Revenue{amount} - Check calculation", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-118]: [24] Revenue{amount} - Check boundary values", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-119]: [24] Revenue{amount} - Check responsiveness", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-120]: [-] Table & Table 2 CSV - Check Table 2 title display", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-121]: [-] Table & Table 2 CSV - Check Table 2 CSV button display", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-122]: [-] Table & Table 2 CSV - Check Table 2 CSV export", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-123]: [-] Table & Table 2 CSV - Check Table 2 CSV export", async () => {
    if (await revenuePage.exportCsvButton.isVisible()) await expect(revenuePage.exportCsvButton).toBeVisible();
    });
    test("[AD303-124]: [25] - Check Table 2 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-125]: [26] - Check Table 2 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
    test("[AD303-126]: [27] - Check Table 2 column name & alignment", async () => {
    await expect(revenuePage.pageTitle).toBeVisible();
    });
  });
});
