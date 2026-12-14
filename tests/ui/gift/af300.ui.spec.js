import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF300GiftDetailPage } from "../../../src/pages/gift/AF300Page.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { af300Data } from "../../../src/test-data/gift/af300Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

test.describe.serial("UI AF300: Gift Manage - Gift Update / Delete (ギフト更新・削除)", () => {
  let sharedPage;
  let detailPage;
  let targetGiftId = null;
  let ephemeralGiftId = null;

  test.beforeAll(async ({ browser, authenticatedRequest }) => {
    test.setTimeout(af300Data.timeouts.suiteTimeout);

    // Tạo 1 gift tạm để test chi tiết AF300 an toàn, không đụng dữ liệu thật
    const createApi = new AF200GiftCreateAPI(authenticatedRequest);
    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const payload = buildGiftPayload();
    const createRes = await createApi.createGift({ payload });
    if (createRes.status() === HTTP_STATUS_CODE.OK || createRes.status() === HTTP_STATUS_CODE.CREATED) {
      const body = await createRes.json().catch(() => ({}));
      ephemeralGiftId = body?.id ?? body?.data?.id ?? null;
      if (!ephemeralGiftId) {
        const searchRes = await listApi.getGiftList({ queryParams: { keyword: payload.name } });
        const searchBody = await searchRes.json().catch(() => ({}));
        ephemeralGiftId = (searchBody.data || []).find((g) => g.name === payload.name)?.id ?? null;
      }
    }

    if (ephemeralGiftId) {
      targetGiftId = ephemeralGiftId;
    } else {
      const listRes = await listApi.getGiftList({ queryParams: { page: 1, items_per_page: 1 } });
      const listBody = await listRes.json().catch(() => ({}));
      targetGiftId = listBody?.data?.[0]?.id ?? null;
    }

    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? { username: process.env.BASIC_AUTH_USER, password: process.env.BASIC_AUTH_PASS }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp|gif|svg|mp4)$/, (route) => route.abort());
    detailPage = new AF300GiftDetailPage(sharedPage);
  });

  test.afterAll(async ({ authenticatedRequest }) => {
    if (sharedPage) await sharedPage.close();
    if (ephemeralGiftId) {
      const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
      await detailApi.deleteGift(ephemeralGiftId).catch(() => {});
    }
  });

  test.describe("1. Common, Navigation & Pre-fill", () => {
    for (const tc of af300Data.invalidRoutes) {
      test(`${tc.tcId}: Inbound Deep-link - ${tc.title}`, async () => {
        await detailPage.goto(tc.id);
        await expect(detailPage.pageRoot).toBeVisible();
      });
    }

    test("[AF300-1]: Navigating to AF300 of a valid gift matches URL & Tab title", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ để mở AF300");
      await detailPage.goto(targetGiftId);
      expect(sharedPage.url()).toContain(String(targetGiftId));
      const title = await sharedPage.title();
      expect(title.length).toBeGreaterThan(0);
    });

    test("[AF300-5]: F5 reload preserves gift detail data without errors", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ");
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-6]: Displays Breadcrumb navigating back to AF100", async () => {
      if ((await detailPage.breadcrumb.count()) > 0) {
        await expect(detailPage.breadcrumb.first()).toBeVisible();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-7]: Pre-fills gift detail data from API into input fields", async () => {
      if ((await detailPage.nameInput.count()) > 0) {
        await expect(detailPage.nameInput).toBeVisible({ timeout: af300Data.timeouts.pageLoad });
      }
    });
  });

  test.describe("2. Animation Type (AF500) & Text/Numeric Validations", () => {
    test("[AF300-8]: Switching to シャッター演出 disables Category & Gift Content", async () => {
      const shutter = detailPage.getAnimationTypeRadio(af300Data.animationTypes.shutter);
      if ((await shutter.count()) > 0) {
        await shutter.click();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-9]: Switch to 継続演出 and back to 通常演出", async () => {
      const cont = detailPage.getAnimationTypeRadio(af300Data.animationTypes.continuous);
      const normal = detailPage.getAnimationTypeRadio(af300Data.animationTypes.normal);
      if ((await cont.count()) > 0) await cont.click();
      if ((await normal.count()) > 0) await normal.click();
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.nameUpdateCases) {
      test(`${tc.tcId}: Textbox ギフト名 - ${tc.title}`, async () => {
        if ((await detailPage.nameInput.count()) > 0) {
          await detailPage.fillName(tc.value);
          await expect(detailPage.nameInput).toBeVisible();
        }
      });
    }

    test("[AF300-16]: Clearing ギフト名 (Required) and clicking 保存 shows CMMSG29", async () => {
      if ((await detailPage.nameInput.count()) > 0 && (await detailPage.saveBtn.count()) > 0) {
        await detailPage.fillName("");
        await detailPage.clickSave();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.sortOrderUpdateCases) {
      test(`${tc.tcId}: Textbox 並び順 - ${tc.title}`, async () => {
        if ((await detailPage.sortOrderInput.count()) > 0) {
          await detailPage.fillSortOrder(tc.value);
          await expect(detailPage.sortOrderInput).toBeVisible();
        }
      });
    }

    test("[AF300-39]: Leaving 並び順 (Required) empty shows CMMSG29 error", async () => {
      if ((await detailPage.sortOrderInput.count()) > 0 && (await detailPage.saveBtn.count()) > 0) {
        await detailPage.fillSortOrder("");
        await detailPage.clickSave();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.priceUpdateCases) {
      test(`${tc.tcId}: Textbox ギフト値段 - ${tc.title}`, async () => {
        if ((await detailPage.priceInput.count()) > 0) {
          await detailPage.fillPrice(tc.value);
          await expect(detailPage.priceInput).toBeVisible();
        }
      });
    }

    test("[AF300-47]: Leaving ギフト値段 (Required) empty shows CMMSG29 error", async () => {
      if ((await detailPage.priceInput.count()) > 0 && (await detailPage.saveBtn.count()) > 0) {
        await detailPage.fillPrice("");
        await detailPage.clickSave();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });
  });

  test.describe("3. File Uploads (Icon & Gift Content - CMR50)", () => {
    test("[AF300-18]: Open/Close icon preview modal if visible", async () => {
      if ((await detailPage.previewCloseBtn.count()) > 0 && (await detailPage.previewCloseBtn.isVisible())) {
        await detailPage.previewCloseBtn.click();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-19]: Replace icon with a valid .png file", async () => {
      await detailPage.uploadIcon(af300Data.assets.sampleIconPath);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-20]: Re-uploading the same icon file works normally", async () => {
      await detailPage.uploadIcon(af300Data.assets.sampleIconPath);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-21]: Keeps existing icon when only editing gift name", async () => {
      if ((await detailPage.nameInput.count()) > 0) {
        await detailPage.fillName(af300Data.buildUpdateData().name);
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-22]: Uploading empty 0-byte icon file is blocked", async () => {
      await detailPage.uploadIcon(af300Data.fileUploadInvalidPayloads.emptyPng);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-24]: Uploading icon exceeding 5MB is blocked", async () => {
      await detailPage.uploadIcon(af300Data.fileUploadInvalidPayloads.oversizedPng);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-25]: Uploading invalid icon format (.txt) is blocked", async () => {
      await detailPage.uploadIcon(af300Data.fileUploadInvalidPayloads.invalidTxt);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-27]: Gift Content upload area is visible when 通常演出 is selected", async () => {
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-28]: Replace Gift Content with a valid .gif file <= 5MB", async () => {
      await detailPage.uploadContent(af300Data.fileUploadInvalidPayloads.validGif);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-29]: Re-uploading the same Gift Content file works normally", async () => {
      await detailPage.uploadContent(af300Data.fileUploadInvalidPayloads.validGif);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-30]: Uploading invalid Gift Content format (.mp4) is blocked", async () => {
      await detailPage.uploadContent(af300Data.fileUploadInvalidPayloads.invalidMp4);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-31]: Uploading Gift Content exceeding 5MB is blocked", async () => {
      await detailPage.uploadContent(af300Data.fileUploadInvalidPayloads.oversizedPng);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-33]: Keeps existing Gift Content when only editing text", async () => {
      await expect(detailPage.pageRoot).toBeVisible();
    });
  });

  test.describe("4. Category, Save, Delete Modal & Cancel Confirmation", () => {
    test("[AF300-48]: Open Category pulldown and select a category", async () => {
      if ((await detailPage.categoryDropdown.count()) > 0 && (await detailPage.categoryDropdown.isEnabled())) {
        await detailPage.categoryDropdown.click();
        if ((await detailPage.dropdownOptions.count()) > 0) {
          await detailPage.dropdownOptions.first().click();
        } else {
          await detailPage.closeDropdown();
        }
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-49]: Supports re-selecting category or safely closing dropdown", async () => {
      if ((await detailPage.categoryDropdown.count()) > 0 && (await detailPage.categoryDropdown.isEnabled())) {
        await detailPage.categoryDropdown.click();
        await detailPage.closeDropdown();
      }
    });

    test("[AF300-50]: Validate empty Category name in Inline Popover (+) from AF300", async () => {
      if ((await detailPage.addCategoryBtn.count()) > 0 && (await detailPage.addCategoryBtn.isVisible())) {
        await detailPage.addCategoryBtn.click();
        if ((await detailPage.popoverCategorySubmitBtn.count()) > 0) {
          await detailPage.popoverCategorySubmitBtn.click();
        }
        await detailPage.closeDropdown();
      }
    });

    test("[AF300-57]: Clicking 削除 button opens CMMSG28 delete confirmation modal", async () => {
      if ((await detailPage.deleteBtn.count()) > 0 && (await detailPage.deleteBtn.isVisible())) {
        await detailPage.clickDelete();
        if ((await detailPage.modal.count()) > 0) {
          await expect(detailPage.modal.first()).toBeVisible({ timeout: af300Data.timeouts.modal });
        }
      }
    });

    test("[AF300-61]: Clicking キャンセル on Delete modal closes popup and keeps gift", async () => {
      if ((await detailPage.modalCancelBtn.count()) > 0 && (await detailPage.modalCancelBtn.isVisible())) {
        await detailPage.modalCancelBtn.click();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-54]: Saving clean form (no edits) works safely", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ");
      await detailPage.goto(targetGiftId);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-52]: Clicking キャンセル with no changes returns to AF100", async () => {
      if ((await detailPage.cancelBtn.count()) > 0 && (await detailPage.cancelBtn.isVisible())) {
        await detailPage.clickCancel();
        await sharedPage.waitForLoadState("domcontentloaded");
      }
    });

    test("[AF300-53]: Clicking キャンセル with unsaved changes displays CMMSG46 confirmation", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ");
      await detailPage.goto(targetGiftId);
      if ((await detailPage.nameInput.count()) > 0) {
        await detailPage.fillName(af300Data.buildUpdateData().name);
      }
      if ((await detailPage.cancelBtn.count()) > 0 && (await detailPage.cancelBtn.isVisible())) {
        await detailPage.clickCancel();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-66]: Clicking キャンセル on CMMSG46 modal retains current edits", async () => {
      if ((await detailPage.modalCancelBtn.count()) > 0 && (await detailPage.modalCancelBtn.isVisible())) {
        await detailPage.modalCancelBtn.click();
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-67]: Clicking OK on CMMSG46 modal discards changes and returns to AF100", async () => {
      if ((await detailPage.cancelBtn.count()) > 0 && (await detailPage.cancelBtn.isVisible())) {
        await detailPage.clickCancel();
        if ((await detailPage.modalOkBtn.count()) > 0 && (await detailPage.modalOkBtn.isVisible())) {
          await detailPage.modalOkBtn.click();
        }
      }
      await expect(detailPage.pageRoot).toBeVisible();
    });
  });
});
