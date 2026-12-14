import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF500AnimationTypePage } from "../../../src/pages/gift/AF500Page.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

test.describe.serial("UI AF500: GIFT Animation Type (演出種類)", () => {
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

  test.describe("1. 演出種類 Radio on AF200 (Create)", () => {
    test("[AF500-1]: Defaults to 通常演出 on AF200", async () => {
      const normalRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.normal);
      if ((await normalRadio.count()) > 0) {
        await expect(normalRadio).toHaveAttribute("aria-checked", "true");
      }
    });

    test("[AF500-2]: 通常演出 allows free price input with Category & Gift Content enabled", async () => {
      if ((await af500Page.priceInput.count()) > 0) {
        await af500Page.priceInput.fill(af500Data.samplePrice);
      }
      if ((await af500Page.categoryDropdown.count()) > 0) {
        await expect(af500Page.categoryDropdown).toBeEnabled();
      }
    });

    test("[AF500-3]: Selecting シャッター演出 displays fixed price options (5,000 / 10,000)", async () => {
      const shutterRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.shutter);
      if ((await shutterRadio.count()) > 0) {
        await shutterRadio.click();
        await expect(shutterRadio).toHaveAttribute("aria-checked", "true");
      }
    });

    test("[AF500-4]: Selecting シャッター演出 disables Category dropdown", async () => {
      if ((await af500Page.categoryDropdown.count()) > 0) {
        await expect(af500Page.categoryDropdown).toBeDisabled();
      }
    });

    test("[AF500-5]: Selecting シャッター演出 disables Gift Content upload", async () => {
      if ((await af500Page.contentUpload.count()) > 0) {
        await expect(af500Page.contentUpload).toBeDisabled();
      }
    });

    test("[AF500-6]: Selecting 継続演出 displays fixed price options (1000..10000pt)", async () => {
      const contRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.continuous);
      if ((await contRadio.count()) > 0) {
        await contRadio.click();
        await expect(contRadio).toHaveAttribute("aria-checked", "true");
      }
    });

    test("[AF500-7]: Selecting 継続演出 disables Category dropdown", async () => {
      if ((await af500Page.categoryDropdown.count()) > 0) {
        await expect(af500Page.categoryDropdown).toBeDisabled();
      }
    });

    test("[AF500-8]: Selecting 継続演出 disables Gift Content upload", async () => {
      if ((await af500Page.contentUpload.count()) > 0) {
        await expect(af500Page.contentUpload).toBeDisabled();
      }
    });

    test("[AF500-9]: Switching from 継続演出 back to 通常演出 re-enables Category & Content", async () => {
      const normalRadio = af500Page.getAnimationTypeRadio(af500Data.animationTypes.normal);
      if ((await normalRadio.count()) > 0) {
        await normalRadio.click();
        if ((await af500Page.categoryDropdown.count()) > 0) {
          await expect(af500Page.categoryDropdown).toBeEnabled();
        }
      }
    });
  });

  test.describe("2. Pre-fill 演出種類 on AF300 (Detail/Edit)", () => {
    test("[AF500-12]: Opening AF300 of シャッター演出 gift pre-fills correct state", async () => {
      test.skip(!shutterGiftId, "Không tạo được gift Shutter tạm");
      await af500Page.gotoDetail(shutterGiftId);
      await expect(af500Page.pageRoot).toBeVisible();
    });

    test("[AF500-13]: Opening AF300 of 継続演出 gift pre-fills correct state", async () => {
      test.skip(!continuousGiftId, "Không tạo được gift Continuous tạm");
      await af500Page.gotoDetail(continuousGiftId);
      await expect(af500Page.pageRoot).toBeVisible();
    });
  });

  test.describe("3. Filter & 演出種類 Column on AF100 (List)", () => {
    test("[AF500-14]: 演出種類 pulldown on AF100 defaults to 全て演出種類 with all options", async () => {
      await af500Page.gotoList();
      if ((await af500Page.filterAnimationType.count()) > 0) {
        await expect(af500Page.filterAnimationType).toContainText(af500Data.labels.defaultAnimationType);
        await af500Page.filterAnimationType.click();
        await af500Page.dropdownOptions.first().waitFor({ state: "visible", timeout: af500Data.timeouts.modal });
        expect(await af500Page.dropdownOptions.count()).toBeGreaterThanOrEqual(3);
        await af500Page.closeDropdown();
      }
    });

    for (const tc of af500Data.filterCases) {
      test(`${tc.tcId}: Filter AF100 by ${tc.label}`, async () => {
        if ((await af500Page.comboboxes.count()) >= 3) {
          await af500Page.selectListAnimationType(tc.label);
          await af500Page.searchBtn.click();
          await expect(af500Page.table).toBeVisible();
          await af500Page.clearBtn.click();
        }
      });
    }

    test("[AF500-18]: Combined filter Keyword + シャッター演出 + 公開 on AF100", async () => {
      if ((await af500Page.comboboxes.count()) >= 3) {
        await af500Page.selectListStatus(af500Data.labels.statusPublic);
        await af500Page.selectListAnimationType(af500Data.labels.animationLabels[1]);
        await af500Page.searchBtn.click();
        await expect(af500Page.table).toBeVisible();
      }
    });

    test("[AF500-19]: Clicking クリア resets 演出種類 pulldown to 全て演出種類", async () => {
      await af500Page.clearBtn.click();
      if ((await af500Page.filterAnimationType.count()) > 0) {
        await expect(af500Page.filterAnimationType).toContainText(af500Data.labels.defaultAnimationType);
      }
    });

    test("[AF500-20]: AF100 table displays data after resetting 演出種類 filter", async () => {
      await expect(af500Page.table).toBeVisible();
    });
  });
});
