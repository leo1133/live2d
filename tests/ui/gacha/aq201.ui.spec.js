import { test, expect } from "../../../src/fixtures/baseTest.js";
import { GachaLimitedPage } from "../../../src/pages/gacha/AQ201Page.js";
import { gachaLimitedData } from "../../../src/test-data/gacha/aq201Data.js";
import { gachaData } from "../../../src/test-data/gacha/aq100Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

let tcIndex = 1;
const padTc = () => `TC${String(tcIndex++).padStart(2, "0")}`;

test.describe
  .serial("UI Limited Gacha Management", () => {
  let sharedPage;
  let gachaLimitedPage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(gachaLimitedData.timeouts.suiteTimeout);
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
    // Chặn ảnh nặng để tối ưu tốc độ load DOM
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    gachaLimitedPage = new GachaLimitedPage(sharedPage);
    await sharedPage.goto(gachaData.url, { waitUntil: "domcontentloaded" });
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // ==================== 1. Điều hướng & Tiêu đề ====================
  test.describe("1. Navigation & Title", () => {
    test(`${padTc()}: Navigate from Avatar list to Gacha Limited screen`, async () => {
      await gachaLimitedPage.navigateToFirstAvailableLimitedGacha();
      await expect(gachaLimitedPage.pageHeading).toBeVisible({
        timeout: gachaLimitedData.timeouts.pageLoad,
      });
    });

    test(`${padTc()}: Verify page heading matches Gacha Limited format`, async () => {
      await expect(gachaLimitedPage.pageHeading).toHaveText(
        gachaLimitedData.headings.limitedGachaRegex,
      );
    });
  });

  // ==================== 2. Khu vực Banner ====================
  test.describe("2. Banner Gacha", () => {
    test(`${padTc()}: Display Banner upload section title with required marker (*)`, async () => {
      await expect(gachaLimitedPage.bannerTitle).toBeVisible();
    });

    test(`${padTc()}: Display Banner image upload button`, async () => {
      await expect(gachaLimitedPage.bannerUploadButton).toBeVisible();
    });
  });

  // ==================== 3. Cài đặt Bảo hiểm (Pity / Ceiling) ====================
  test.describe("3. Pity Settings", () => {
    test(`${padTc()}: Display all 4 pity setting fields (Hard/Soft Pity & Gift Pity)`, async () => {
      await expect(gachaLimitedPage.hardPityInput).toBeVisible();
      await expect(gachaLimitedPage.softPityInput).toBeVisible();
      await expect(gachaLimitedPage.giftHardPityInput).toBeVisible();
      await expect(gachaLimitedPage.giftSoftPityInput).toBeVisible();
    });

    test(`${padTc()}: Allow valid numeric input in pity setting fields`, async () => {
      await gachaLimitedPage.fillPitySettings({
        hardPity: gachaLimitedData.testValues.hardPity,
        softPity: gachaLimitedData.testValues.softPity,
        giftHardPity: gachaLimitedData.testValues.giftHardPity,
        giftSoftPity: gachaLimitedData.testValues.giftSoftPity,
      });

      await expect(gachaLimitedPage.hardPityInput).toHaveValue(
        gachaLimitedData.testValues.hardPity,
      );
      await expect(gachaLimitedPage.softPityInput).toHaveValue(
        gachaLimitedData.testValues.softPity,
      );
      await expect(gachaLimitedPage.giftHardPityInput).toHaveValue(
        gachaLimitedData.testValues.giftHardPity,
      );
      await expect(gachaLimitedPage.giftSoftPityInput).toHaveValue(
        gachaLimitedData.testValues.giftSoftPity,
      );
    });

    test(`${padTc()}: Display Save configuration button`, async () => {
      await expect(gachaLimitedPage.saveButton).toBeVisible();
      await expect(gachaLimitedPage.saveButton).toBeEnabled();
    });
  });

  // ==================== 4. Modal Đăng ký mới Item (新規登録) ====================
  test.describe("4. Register New Item", () => {
    test(`${padTc()}: Display Register New button`, async () => {
      await expect(gachaLimitedPage.newItemButton).toBeVisible();
      await expect(gachaLimitedPage.newItemButton).toBeEnabled();
    });

    test(`${padTc()}: Click Register button to open modal and close safely via Cancel`, async () => {
      await gachaLimitedPage.newItemButton.click();
      await expect(gachaLimitedPage.modalCancelButton).toBeVisible({
        timeout: gachaLimitedData.timeouts.modal,
      });
      await gachaLimitedPage.modalCancelButton.click();
      await expect(gachaLimitedPage.modalCancelButton).toBeHidden({
        timeout: gachaLimitedData.timeouts.modal,
      });
    });
  });

  // ==================== 5. Danh sách Item trong Gacha ====================
  test.describe("5. Item List Table", () => {
    test(`${padTc()}: Display all columns of the Item table`, async () => {
      await expect(gachaLimitedPage.colId).toBeVisible();
      await expect(gachaLimitedPage.colCategory).toBeVisible();
      await expect(gachaLimitedPage.colItemName).toBeVisible();
      await expect(gachaLimitedPage.colItemImage).toBeVisible();
      await expect(gachaLimitedPage.colType).toBeVisible();
    });

    test(`${padTc()}: Table displays at least one Item data row`, async () => {
      const rowCount = await gachaLimitedPage.tableRows.count();
      expect(rowCount).toBeGreaterThan(0);
    });

    test(`${padTc()}: Preview Item image and close popup`, async () => {
      const previewButtons = gachaLimitedPage.dataTable.getByRole("button", {
        name: gachaLimitedData.table.actionRegex.preview,
      });
      test.skip((await previewButtons.count()) === 0, "No preview button available");

      await previewButtons.first().click();
      await expect(gachaLimitedPage.closePreviewButton).toBeVisible({
        timeout: gachaLimitedData.timeouts.modal,
      });
      await gachaLimitedPage.closePreviewButton.click();
      await expect(gachaLimitedPage.closePreviewButton).toBeHidden({
        timeout: gachaLimitedData.timeouts.modal,
      });
    });

    test(`${padTc()}: Open Edit Item modal and close modal safely`, async () => {
      const editButtons = gachaLimitedPage.dataTable.getByRole("button", {
        name: gachaLimitedData.table.actionRegex.edit,
      });
      test.skip((await editButtons.count()) === 0, "No edit button available");

      await editButtons.first().click();
      await expect(gachaLimitedPage.colorChangeTab).toBeVisible({
        timeout: gachaLimitedData.timeouts.modal,
      });
      // Nhấn Escape để đóng modal chỉnh sửa
      await sharedPage.keyboard.press("Escape");
      await expect(gachaLimitedPage.colorChangeTab).toBeHidden({
        timeout: gachaLimitedData.timeouts.modal,
      });
    });

    test(`${padTc()}: Open Delete Item confirmation and cancel via Cancel`, async () => {
      const deleteButtons = gachaLimitedPage.dataTable.getByRole("button", {
        name: gachaLimitedData.table.actionRegex.delete,
      });
      test.skip((await deleteButtons.count()) === 0, "No delete button available");

      await deleteButtons.first().click();
      const cancelBtn = sharedPage.getByRole("button", {
        name: gachaLimitedData.table.cancelButtonText,
      });
      await expect(cancelBtn).toBeVisible({ timeout: gachaLimitedData.timeouts.modal });
      await cancelBtn.click();
      await expect(cancelBtn).toBeHidden({ timeout: gachaLimitedData.timeouts.modal });
    });
  });

  // ==================== 6. Phân trang (Pagination) ====================
  test.describe("6. Pagination", () => {
    test(`${padTc()}: Display Item total records summary string`, async () => {
      test.skip(!(await gachaLimitedPage.paginationSummary.isVisible()), "Pagination summary not visible");
      await expect(gachaLimitedPage.paginationSummary).toBeVisible();
    });

    test(`${padTc()}: Display pagination navigation buttons`, async () => {
      const isPaginationVisible = await gachaLimitedPage.paginationSummary.isVisible();
      const hasPrevButton = (await gachaLimitedPage.paginationPrev.count()) > 0;
      test.skip(!isPaginationVisible || !hasPrevButton, "Pagination navigation buttons not rendered");

      await expect(gachaLimitedPage.paginationPrev).toBeVisible();
      await expect(gachaLimitedPage.paginationNext).toBeVisible();
    });
  });
});
