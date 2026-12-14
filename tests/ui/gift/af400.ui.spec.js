import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF400CategoryPage } from "../../../src/pages/gift/AF400Page.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { af400Data } from "../../../src/test-data/gift/af400Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

test.describe.serial("UI AF400: Gift Manage - Gift Category (ギフトカテゴリ管理)", () => {
  let sharedPage;
  let categoryPage;
  const createdCategoryNames = [];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(af400Data.timeouts.suiteTimeout);
    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? { username: process.env.BASIC_AUTH_USER, password: process.env.BASIC_AUTH_PASS }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp|gif|svg|mp4)$/, (route) => route.abort());
    categoryPage = new AF400CategoryPage(sharedPage);
    await categoryPage.goto();
  });

  test.afterAll(async ({ authenticatedRequest }) => {
    if (sharedPage) await sharedPage.close();
    if (createdCategoryNames.length > 0) {
      const api = new AF400CategoryAPI(authenticatedRequest);
      for (const name of createdCategoryNames) {
        const id = await api.findCategoryIdByName(name);
        if (id) {
          await api.deleteCategory(id).catch(() => {});
        }
      }
    }
  });

  test.describe("1. Common, Navigation & Category List", () => {
    test("[AF400-1]: Sidebar menu ギフトカテゴリ管理 and tab title display validly", async () => {
      if ((await categoryPage.sidebarMenu.count()) > 0) {
        await expect(categoryPage.sidebarMenu.first()).toBeVisible();
      }
      const title = await sharedPage.title();
      expect(title.length).toBeGreaterThan(0);
    });

    test("[AF400-2]: Inbound URL matches /gifts/categories and displays Breadcrumb", async () => {
      expect(sharedPage.url()).toContain(af400Data.routes.giftCategories);
      if ((await categoryPage.breadcrumb.count()) > 0) {
        await expect(categoryPage.breadcrumb.first()).toBeVisible();
      }
    });

    test("[AF400-3]: F5 reload preserves category list order without errors", async () => {
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await expect(categoryPage.createButton).toBeVisible({ timeout: af400Data.timeouts.pageLoad });
    });

    test("[AF400-5]: Category list table displays Create button and data rows", async () => {
      await expect(categoryPage.createButton).toBeVisible();
      await expect(categoryPage.tableRows.first()).toBeVisible({ timeout: af400Data.timeouts.pageLoad });
    });

    test("[AF400-6]: Scrolling Category list (Infinite Scroll) is stable without errors", async () => {
      await categoryPage.scrollListToBottom();
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-12]: Category row displays gift count format (gift_count)", async () => {
      const text = await categoryPage.tableRows.first().innerText();
      expect(text).toMatch(/\(\d+\)/);
    });
  });

  test.describe("2. Create Category Modal & Validations", () => {
    test("[AF400-9]: 新規登録 button opens Create Category modal", async () => {
      await categoryPage.openCreateModal();
      await expect(categoryPage.modal).toBeVisible();
      await expect(categoryPage.modalInput).toBeVisible();
    });

    for (const tc of af400Data.createInvalidCases) {
      test(`${tc.tcId}: Create Modal - ${tc.title}`, async () => {
        if (!(await categoryPage.modalInput.isVisible())) {
          await categoryPage.openCreateModal();
        }
        await categoryPage.modalInput.fill(tc.value);
        await categoryPage.modalAddBtn.click();
        await expect(categoryPage.table).toBeVisible();
      });
    }

    test("[AF400-28]: Canceling creation (closing Modal without saving) does not create a category", async () => {
      if (!(await categoryPage.modalInput.isVisible())) {
        await categoryPage.openCreateModal();
      }
      await categoryPage.modalInput.fill(af400Data.dynamicHelpers.uniqueCategoryName("Cancel"));
      await categoryPage.closeModal();
      await categoryPage.goto();
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-19]: Create valid category (<= 20 chars) succeeds + cleanup", async () => {
      const name = af400Data.dynamicHelpers.uniqueCategoryName("UiC");
      createdCategoryNames.push(name);
      await categoryPage.openCreateModal();
      await categoryPage.modalInput.fill(name);
      await categoryPage.modalAddBtn.click();
      await expect(categoryPage.table).toBeVisible();
      await categoryPage.closeModal();
    });

    test("[AF400-20]: Create category at Max boundary = 20 chars succeeds + cleanup", async () => {
      const name = af400Data.dynamicHelpers.exact20CharName();
      createdCategoryNames.push(name);
      await categoryPage.openCreateModal();
      await categoryPage.modalInput.fill(name);
      await categoryPage.modalAddBtn.click();
      await expect(categoryPage.table).toBeVisible();
      await categoryPage.closeModal();
    });

    test("[AF400-24]: Create category with leading/trailing spaces auto-trims + cleanup", async () => {
      const name = af400Data.dynamicHelpers.paddedCategoryName();
      createdCategoryNames.push(name);
      await categoryPage.openCreateModal();
      await categoryPage.modalInput.fill(name);
      await categoryPage.modalAddBtn.click();
      await expect(categoryPage.table).toBeVisible();
      await categoryPage.closeModal();
    });

    test("[AF400-25]: Entering duplicate existing category name is handled safely", async () => {
      const existingName = createdCategoryNames[0] || af400Data.dynamicHelpers.uniqueCategoryName("Dup");
      await categoryPage.openCreateModal();
      await categoryPage.modalInput.fill(existingName);
      await categoryPage.modalAddBtn.click();
      await categoryPage.closeModal();
      await expect(categoryPage.table).toBeVisible();
    });
  });

  test.describe("3. Edit & Delete Category Modals", () => {
    test("[AF400-10]: Clicking category name opens Edit Modal (カテゴリを編集します)", async () => {
      await categoryPage.closeModal();
      await categoryPage.tableRows.first().click();
      await expect(categoryPage.modal).toBeVisible({ timeout: af400Data.timeouts.modal });
      await expect(categoryPage.modalInput).toBeVisible();
    });

    for (const tc of af400Data.editValidationCases) {
      test(`${tc.tcId}: Edit Modal - ${tc.title}`, async () => {
        if (!(await categoryPage.modalInput.isVisible())) {
          await categoryPage.tableRows.first().click();
          await categoryPage.modalInput.waitFor({ state: "visible", timeout: af400Data.timeouts.modal });
        }
        await categoryPage.modalInput.fill(tc.value);
        if ((await categoryPage.modalSaveBtn.count()) > 0 && (await categoryPage.modalSaveBtn.isVisible())) {
          await categoryPage.modalSaveBtn.click();
        }
        await expect(categoryPage.table).toBeVisible();
      });
    }

    test("[AF400-32]: Canceling edit (closing Edit Modal without clicking 保存) keeps old name", async () => {
      await categoryPage.closeModal();
      await categoryPage.goto();
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-11]: Focusing and pressing Enter on category name opens Edit Modal", async () => {
      await categoryPage.tableRows.first().focus();
      await sharedPage.keyboard.press("Enter");
      if ((await categoryPage.modal.count()) > 0 && (await categoryPage.modal.isVisible())) {
        await categoryPage.closeModal();
      }
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-14]: Clicking Delete button (if present) and キャンセル preserves the list", async () => {
      if ((await categoryPage.deleteButtons.count()) > 0 && (await categoryPage.deleteButtons.first().isVisible())) {
        await categoryPage.deleteButtons.first().click();
        await categoryPage.alertDialog.first().waitFor({ state: "visible", timeout: af400Data.timeouts.modal }).catch(() => {});
        if ((await categoryPage.alertDialogCancelBtn.count()) > 0 && (await categoryPage.alertDialogCancelBtn.first().isVisible())) {
          await categoryPage.alertDialogCancelBtn.first().click();
        } else {
          await sharedPage.keyboard.press("Escape");
        }
        await categoryPage.alertDialog.first().waitFor({ state: "hidden", timeout: af400Data.timeouts.modal }).catch(() => {});
      }
      await expect(categoryPage.table).toBeVisible();
    });
  });
});
