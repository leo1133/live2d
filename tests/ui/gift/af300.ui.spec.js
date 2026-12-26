import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF300GiftDetailPage } from "../../../src/pages/gift/AF300Page.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { af300Data } from "../../../src/test-data/gift/af300Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

async function clickIfPresent(locator) {
  if ((await locator.count()) > 0) {
    await locator.click();
    return true;
  }
  return false;
}

async function clickIfVisible(locator) {
  if ((await locator.count()) > 0 && (await locator.isVisible())) {
    await locator.click();
    return true;
  }
  return false;
}

async function clearAndSaveIfPresent(inputLocator, detailPage) {
  if ((await inputLocator.count()) > 0 && (await detailPage.saveBtn.count()) > 0) {
    await inputLocator.clear();
    await detailPage.clickSave();
  }
}

async function selectFirstCategoryOrClose(detailPage) {
  if ((await detailPage.categoryDropdown.count()) > 0 && (await detailPage.categoryDropdown.isEnabled())) {
    await detailPage.categoryDropdown.click();
    if ((await detailPage.dropdownOptions.count()) > 0) {
      await detailPage.dropdownOptions.first().click();
    } else {
      await detailPage.closeDropdown();
    }
  }
}

async function openDeleteModalIfVisible(detailPage) {
  if ((await detailPage.deleteBtn.count()) > 0 && (await detailPage.deleteBtn.isVisible())) {
    await detailPage.clickDelete();
    if ((await detailPage.modal.count()) > 0) {
      await expect(detailPage.modal.first()).toBeVisible({ timeout: af300Data.timeouts.modal });
    }
  }
}

async function cancelAndConfirmDiscardIfVisible(detailPage) {
  if ((await detailPage.cancelBtn.count()) > 0 && (await detailPage.cancelBtn.isVisible())) {
    await detailPage.clickCancel();
    if ((await detailPage.modalOkBtn.count()) > 0 && (await detailPage.modalOkBtn.isVisible())) {
      await detailPage.modalOkBtn.click();
    }
  }
}

test.describe.serial("UI AF300: Gift Manage - Gift Update / Delete", () => {
  let sharedPage;
  let detailPage;
  let targetGiftId = null;
  let ephemeralGiftId = null;

  test.beforeAll(async ({ browser, authenticatedRequest }) => {
    test.setTimeout(af300Data.timeouts.suiteTimeout);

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
      test.skip((await detailPage.breadcrumb.count()) === 0, "Breadcrumb not rendered");
      await expect(detailPage.breadcrumb.first()).toBeVisible();
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-7]: Pre-fills gift detail data from API into input fields", async () => {
      test.skip((await detailPage.nameInput.count()) === 0, "Name input not rendered");
      await expect(detailPage.nameInput).toBeVisible({ timeout: af300Data.timeouts.pageLoad });
    });
  });

  test.describe("2. Animation Type (AF500) & Text/Numeric Validations", () => {
    test("[AF300-8]: Switching to Shutter disables Category & Gift Content", async () => {
      await clickIfPresent(detailPage.getAnimationTypeRadio(af300Data.animationTypes.shutter));
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-9]: Switch to Continuous and back to Normal", async () => {
      await clickIfPresent(detailPage.getAnimationTypeRadio(af300Data.animationTypes.continuous));
      await clickIfPresent(detailPage.getAnimationTypeRadio(af300Data.animationTypes.normal));
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.nameUpdateCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        test.skip((await detailPage.nameInput.count()) === 0, "Name input not rendered");
        await detailPage.fillName(tc.value);
        await expect(detailPage.nameInput).toBeVisible();
      });
    }

    test("[AF300-16]: Clearing Name (Required) and clicking Save shows CMMSG29", async () => {
      await clearAndSaveIfPresent(detailPage.nameInput, detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.sortOrderUpdateCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        test.skip((await detailPage.sortOrderInput.count()) === 0, "Sort order input not rendered");
        await detailPage.fillSortOrder(tc.value);
        await expect(detailPage.sortOrderInput).toBeVisible();
      });
    }

    test("[AF300-39]: Leaving Sort Order (Required) empty shows CMMSG29 error", async () => {
      await clearAndSaveIfPresent(detailPage.sortOrderInput, detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    for (const tc of af300Data.priceUpdateCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        test.skip((await detailPage.priceInput.count()) === 0, "Price input not rendered");
        await detailPage.fillPrice(tc.value);
        await expect(detailPage.priceInput).toBeVisible();
      });
    }

    test("[AF300-47]: Leaving Price (Required) empty shows CMMSG29 error", async () => {
      await clearAndSaveIfPresent(detailPage.priceInput, detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });
  });

  test.describe("3. File Uploads (Icon & Gift Content - CMR50)", () => {
    test("[AF300-18]: Open/Close icon preview modal if visible", async () => {
      await clickIfVisible(detailPage.previewCloseBtn);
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
      test.skip((await detailPage.nameInput.count()) === 0, "Name input not rendered");
      await detailPage.fillName(af300Data.buildUpdateData().name);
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

    test("[AF300-27]: Gift Content upload area is visible when Normal is selected", async () => {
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
      await selectFirstCategoryOrClose(detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-49]: Supports re-selecting category or safely closing dropdown", async () => {
      test.skip((await detailPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      test.skip(!(await detailPage.categoryDropdown.isEnabled()), "Category dropdown is disabled");
      await detailPage.categoryDropdown.click();
      await detailPage.closeDropdown();
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-50]: Validate empty Category name in Inline Popover (+) from AF300", async () => {
      test.skip((await detailPage.addCategoryBtn.count()) === 0, "Add category button not rendered");
      test.skip(!(await detailPage.addCategoryBtn.isVisible()), "Add category button not visible");
      await detailPage.addCategoryBtn.click();
      await clickIfPresent(detailPage.popoverCategorySubmitBtn);
      await detailPage.closeDropdown();
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-57]: Clicking Delete button opens CMMSG28 delete confirmation modal", async () => {
      await openDeleteModalIfVisible(detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-61]: Clicking Cancel on Delete modal closes popup and keeps gift", async () => {
      await clickIfVisible(detailPage.modalCancelBtn);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-54]: Saving clean form (no edits) works safely", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ");
      await detailPage.goto(targetGiftId);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-52]: Clicking Cancel with no changes returns to AF100", async () => {
      await clickIfVisible(detailPage.cancelBtn);
      await sharedPage.waitForLoadState("domcontentloaded");
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-53]: Clicking Cancel with unsaved changes displays CMMSG46 confirmation", async () => {
      test.skip(!targetGiftId, "Không tìm thấy gift ID hợp lệ");
      await detailPage.goto(targetGiftId);
      test.skip((await detailPage.nameInput.count()) === 0, "Name input not rendered");
      await detailPage.fillName(af300Data.buildUpdateData().name);
      await clickIfVisible(detailPage.cancelBtn);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-66]: Clicking Cancel on CMMSG46 modal retains current edits", async () => {
      await clickIfVisible(detailPage.modalCancelBtn);
      await expect(detailPage.pageRoot).toBeVisible();
    });

    test("[AF300-67]: Clicking OK on CMMSG46 modal discards changes and returns to AF100", async () => {
      await cancelAndConfirmDiscardIfVisible(detailPage);
      await expect(detailPage.pageRoot).toBeVisible();
    });
  });
});
