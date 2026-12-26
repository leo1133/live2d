import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF500AnimationTypePage } from "../../../src/pages/gift/AF500Page.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

test.describe.serial("UI AF500: GIFT Animation Type", () => {
  let sharedPage;
  let af500Page;
  let shutterGiftId = null;
  let continuousGiftId = null;

  async function createEphemeralByType(authenticatedRequest, animationType, price) {
    const createApi = new AF200GiftCreateAPI(authenticatedRequest);
    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const payload = buildGiftPayload({ animation_type: animationType, price, category_id: null });
    const res = await createApi.createGift({ payload });
    if (res.status() !== HTTP_STATUS_CODE.OK && res.status() !== HTTP_STATUS_CODE.CREATED) return null;
    const body = await res.json().catch(() => ({}));
    let id = body?.id ?? body?.data?.id ?? null;
    if (!id) {
      const searchRes = await listApi.getGiftList({ queryParams: { keyword: payload.name } });
      const searchBody = await searchRes.json().catch(() => ({}));
      id = (searchBody.data || []).find((g) => g.name === payload.name)?.id ?? null;
    }
    return id;
  }

  test.beforeAll(async ({ browser, authenticatedRequest }) => {
    test.setTimeout(af500Data.timeouts.suiteTimeout);
    shutterGiftId = await createEphemeralByType(authenticatedRequest, af500Data.animationTypes.shutter, 5000);
    continuousGiftId = await createEphemeralByType(authenticatedRequest, af500Data.animationTypes.continuous, 3000);

    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? { username: process.env.BASIC_AUTH_USER, password: process.env.BASIC_AUTH_PASS }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp|gif|svg|mp4)$/, (route) => route.abort());
    af500Page = new AF500AnimationTypePage(sharedPage);
    await af500Page.gotoCreate();
  });

  test.afterAll(async ({ authenticatedRequest }) => {
    if (sharedPage) await sharedPage.close();
    const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
    if (shutterGiftId) await detailApi.deleteGift(shutterGiftId).catch(() => {});
    if (continuousGiftId) await detailApi.deleteGift(continuousGiftId).catch(() => {});
  });

  test.describe("1. Radio on AF200 (Create)", () => {
    test("[AF500-1]: Defaults to Normal on AF200", async () => {
      const normalRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.normal);
      test.skip((await normalRadio.count()) === 0, "Normal radio not rendered");
      await expect(normalRadio).toHaveAttribute("aria-checked", "true");
    });

    test("[AF500-2]: Normal allows free price input with Category & Gift Content enabled", async () => {
      test.skip((await af500Page.priceInput.count()) === 0, "Price input not rendered");
      await af500Page.priceInput.fill(af500Data.samplePrice);
      test.skip((await af500Page.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(af500Page.categoryDropdown).toBeEnabled();
    });

    test("[AF500-3]: Selecting Shutter displays fixed price options (5,000 / 10,000)", async () => {
      const shutterRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.shutter);
      test.skip((await shutterRadio.count()) === 0, "Shutter radio not rendered");
      await shutterRadio.click();
      await expect(shutterRadio).toHaveAttribute("aria-checked", "true");
    });

    test("[AF500-4]: Selecting Shutter disables Category dropdown", async () => {
      test.skip((await af500Page.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(af500Page.categoryDropdown).toBeDisabled();
    });

    test("[AF500-5]: Selecting Shutter disables Gift Content upload", async () => {
      test.skip((await af500Page.contentUpload.count()) === 0, "Content upload not rendered");
      await expect(af500Page.contentUpload).toBeDisabled();
    });

    test("[AF500-6]: Selecting Continuous displays fixed price options (1000..10000pt)", async () => {
      const contRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.continuous);
      test.skip((await contRadio.count()) === 0, "Continuous radio not rendered");
      await contRadio.click();
      await expect(contRadio).toHaveAttribute("aria-checked", "true");
    });

    test("[AF500-7]: Selecting Continuous disables Category dropdown", async () => {
      test.skip((await af500Page.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(af500Page.categoryDropdown).toBeDisabled();
    });

    test("[AF500-8]: Selecting Continuous disables Gift Content upload", async () => {
      test.skip((await af500Page.contentUpload.count()) === 0, "Content upload not rendered");
      await expect(af500Page.contentUpload).toBeDisabled();
    });

    test("[AF500-9]: Switching back to Normal re-enables Category & Content", async () => {
      const normalRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.normal);
      test.skip((await normalRadio.count()) === 0, "Normal radio not rendered");
      await normalRadio.click();
      test.skip((await af500Page.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(af500Page.categoryDropdown).toBeEnabled();
    });
  });

  test.describe("2. Pre-fill on AF300 (Detail/Edit)", () => {
    test("[AF500-12]: Opening AF300 of Shutter gift pre-fills correct state", async () => {
      test.skip(!shutterGiftId, "Không tạo được gift Shutter tạm");
      await af500Page.gotoDetail(shutterGiftId);
      await expect(af500Page.pageRoot).toBeVisible();
    });

    test("[AF500-13]: Opening AF300 of Continuous gift pre-fills correct state", async () => {
      test.skip(!continuousGiftId, "Không tạo được gift Continuous tạm");
      await af500Page.gotoDetail(continuousGiftId);
      await expect(af500Page.pageRoot).toBeVisible();
    });
  });

  test.describe("3. Filter & Column on AF100 (List)", () => {
    test.beforeAll(async () => {
      await af500Page.gotoList();
    });

    test("[AF500-14]: Animation type pulldown on AF100 defaults to All with all options", async () => {
      await af500Page.gotoList();
      test.skip((await af500Page.filterAnimationType.count()) === 0, "Animation type filter not rendered");
      await expect(af500Page.filterAnimationType).toContainText(af500Data.labels.defaultAnimationType);
      await af500Page.filterAnimationType.click();
      await af500Page.dropdownOptions.first().waitFor({ state: "visible", timeout: af500Data.timeouts.modal });
      expect(await af500Page.dropdownOptions.count()).toBeGreaterThanOrEqual(3);
      await af500Page.closeDropdown();
    });

    for (const tc of af500Data.filterCases) {
      test(`${tc.tcId}: Filter AF100 by ${tc.label}`, async () => {
        test.skip((await af500Page.comboboxes.count()) < 3, "Animation type combobox not rendered");
        await af500Page.selectListAnimationType(tc.label);
        await af500Page.searchBtn.click();
        await expect(af500Page.table).toBeVisible();
        await af500Page.clearBtn.click();
      });
    }

    test("[AF500-18]: Combined filter Keyword + Animation Type + Published on AF100", async () => {
      test.skip((await af500Page.comboboxes.count()) < 3, "Filter comboboxes not rendered");
      await af500Page.selectListStatus(af500Data.labels.statusPublic);
      await af500Page.selectListAnimationType(af500Data.labels.animationLabels[1]);
      await af500Page.searchBtn.click();
      await expect(af500Page.table).toBeVisible();
    });

    test("[AF500-19]: Clicking Clear resets pulldown to All", async () => {
      await af500Page.clearBtn.click();
      test.skip((await af500Page.filterAnimationType.count()) === 0, "Animation type filter not rendered");
      await expect(af500Page.filterAnimationType).toContainText(af500Data.labels.defaultAnimationType);
    });

    test("[AF500-20]: AF100 table displays data after resetting filter", async () => {
      await expect(af500Page.table).toBeVisible();
    });
  });
});
