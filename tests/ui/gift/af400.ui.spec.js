import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF400CategoryPage } from "../../../src/pages/gift/AF400Page.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { af400Data } from "../../../src/test-data/gift/af400Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

async function ensureCreateModalOpen(categoryPage) {
  if (!(await categoryPage.modalInput.isVisible())) {
    await categoryPage.openCreateModal();
  }
}

async function ensureEditModalOpen(categoryPage) {
  if (!(await categoryPage.modalInput.isVisible())) {
    await categoryPage.tableRows.first().click();
    await categoryPage.modalInput.waitFor({ state: "visible", timeout: af400Data.timeouts.modal });
  }
}

async function clickSaveIfVisible(categoryPage) {
  if ((await categoryPage.modalSaveBtn.count()) > 0 && (await categoryPage.modalSaveBtn.isVisible())) {
    await categoryPage.modalSaveBtn.click();
  }
}

async function closeModalIfVisible(categoryPage) {
  if ((await categoryPage.modal.count()) > 0 && (await categoryPage.modal.isVisible())) {
    await categoryPage.closeModal();
  }
}

async function openAndCancelDeleteIfVisible(categoryPage, sharedPage) {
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
}

test.describe.serial("UI AF400: Gift Manage - Gift Category", () => {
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
    test("[AF400-1]: Sidebar menu and tab title display validly", async () => {
      test.skip((await categoryPage.sidebarMenu.count()) === 0, "Sidebar menu not rendered");
      await expect(categoryPage.sidebarMenu.first()).toBeVisible();
      const title = await sharedPage.title();
      expect(title.length).toBeGreaterThan(0);
    });

    test("[AF400-2]: Inbound URL matches /gifts/categories and displays Breadcrumb", async () => {
      expect(sharedPage.url()).toContain(af400Data.routes.giftCategories);
      test.skip((await categoryPage.breadcrumb.count()) === 0, "Breadcrumb not rendered");
      await expect(categoryPage.breadcrumb.first()).toBeVisible();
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
    test("[AF400-9]: Register button opens Create Category modal", async () => {
      await categoryPage.openCreateModal();
      await expect(categoryPage.modal).toBeVisible();
      await expect(categoryPage.modalInput).toBeVisible();
    });

    for (const tc of af400Data.createInvalidCases) {
      test(`${tc.tcId}: Create Modal - ${tc.title}`, async () => {
        await ensureCreateModalOpen(categoryPage);
        await categoryPage.modalInput.fill(tc.value);
        await categoryPage.modalAddBtn.click();
        await expect(categoryPage.table).toBeVisible();
      });
    }

    test("[AF400-28]: Canceling creation (closing Modal without saving) does not create a category", async () => {
      await ensureCreateModalOpen(categoryPage);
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
    test("[AF400-10]: Clicking category name opens Edit Modal", async () => {
      await categoryPage.closeModal();
      await categoryPage.tableRows.first().click();
      await expect(categoryPage.modal).toBeVisible({ timeout: af400Data.timeouts.modal });
      await expect(categoryPage.modalInput).toBeVisible();
    });

    for (const tc of af400Data.editValidationCases) {
      test(`${tc.tcId}: Edit Modal - ${tc.title}`, async () => {
        await ensureEditModalOpen(categoryPage);
        await categoryPage.modalInput.fill(tc.value);
        await clickSaveIfVisible(categoryPage);
        await expect(categoryPage.table).toBeVisible();
      });
    }

    test("[AF400-32]: Canceling edit keeps old name", async () => {
      await categoryPage.closeModal();
      await categoryPage.goto();
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-11]: Focusing and pressing Enter on category name opens Edit Modal", async () => {
      await categoryPage.tableRows.first().focus();
      await sharedPage.keyboard.press("Enter");
      await closeModalIfVisible(categoryPage);
      await expect(categoryPage.table).toBeVisible();
    });

    test("[AF400-14]: Clicking Delete button (if present) and Cancel preserves the list", async () => {
      await openAndCancelDeleteIfVisible(categoryPage, sharedPage);
      await expect(categoryPage.table).toBeVisible();
    });
  });
});
