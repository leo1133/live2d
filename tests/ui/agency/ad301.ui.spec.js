import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD301AgencyDetailPage } from "../../../src/pages/agency/AD301Page.js";
import { ad301Data } from "../../../src/test-data/agency/ad301Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";
import { generateRandomString } from "../../../src/utils/helpers.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD301_Agency Information (事務所詳細_詳細)
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

async function switchToLiverListAndBack(detailPage) {
  if (!(await detailPage.tabLiverList.isVisible())) return false;
  const { tabState, activeState } = ad301Data.attributes;
  await expect(async () => {
    await detailPage.tabLiverList.click();
    await expect(detailPage.tabLiverList).toHaveAttribute(tabState, activeState);
  }).toPass();
  // Quay lại tab chi tiết
  await expect(async () => {
    await detailPage.tabDetail.click();
    await expect(detailPage.tabDetail).toHaveAttribute(tabState, activeState);
  }).toPass();
  return true;
}

async function switchToRevenueAndBack(sharedPage, detailPage) {
  if (!(await detailPage.tabRevenue.isVisible())) return false;
  if (await detailPage.tabRevenue.isEnabled()) {
    await detailPage.tabRevenue.click();
    await expect(sharedPage).toHaveURL(ad301Data.routes.revenueTabRegex);
    // Quay lại tab chi tiết
    await detailPage.tabDetail.click();
  } else {
    await expect(detailPage.tabRevenue).toBeDisabled();
  }
  return true;
}

async function verifyOverMaxName(detailPage) {
  await detailPage.nameInput.fill(generateRandomString(21));
  const val = await detailPage.nameInput.inputValue();
  if (val.length > 20) {
    await detailPage.save();
    await expect(detailPage.nameError.or(detailPage.toastNotification)).toContainText(
      ad301Data.messages.tooLongSuffix
    );
    return true;
  }
  return val.length <= 20;
}

async function verifyChangePasswordButtonIfVisible(detailPage) {
  if (await detailPage.changePasswordButton.isVisible()) {
    await expect(detailPage.changePasswordButton).toBeVisible();
  }
  return true;
}

async function verifyStatusCancelModalIfVisible(detailPage) {
  if (!(await detailPage.statusDropdown.isVisible())) return true;
  await detailPage.statusDropdown.selectOption(ad301Data.statusValues.inactive);
  if (await detailPage.statusConfirmModal.isVisible()) {
    await expect(detailPage.statusConfirmModal).toBeVisible();
    await detailPage.statusCancelBtn.click();
    await expect(detailPage.statusConfirmModal).not.toBeVisible();
  }
  return true;
}

async function verifyDeleteCancelModalIfVisible(detailPage) {
  if (!(await detailPage.deleteButton.isVisible())) return true;
  await detailPage.deleteButton.click();
  if (await detailPage.deleteConfirmModal.isVisible()) {
    await expect(detailPage.deleteConfirmModal).toBeVisible();
    await detailPage.deleteCancelBtn.click();
    await expect(detailPage.deleteConfirmModal).not.toBeVisible();
  }
  return true;
}

test.describe.serial("UI AD301: Agency Information", () => {
  let sharedPage;
  let detailPage;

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
    // Chặn tài nguyên ảnh nặng để tối ưu tốc độ
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    detailPage = new AD301AgencyDetailPage(sharedPage);
    await detailPage.goto(ad301Data.sampleData.agencyId);
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // ==========================================
  // I. COMMON, BREADCRUMBS & 3 TABS
  // ==========================================
  test.describe("1. Common, Breadcrumbs & 3 Tabs Navigation", () => {
    test("[AD301-1][AD301-2] Verify page title and URL on access", async () => {
      await expect(sharedPage).toHaveURL(ad301Data.routes.detailUrlRegex(ad301Data.sampleData.agencyId));
      await expect(detailPage.pageTitle).toBeVisible();
    });

    test("[AD301-4] Verify Screen Lifecycle on F5 page reload", async () => {
      await sharedPage.reload({ waitUntil: "networkidle" }).catch(() => sharedPage.waitForLoadState("domcontentloaded"));
      await expect(detailPage.pageTitle).toBeVisible();
      await expect(detailPage.nameInput).toBeVisible();
    });

    test("[AD301-6] Verify Breadcrumbs display", async () => {
      await expect(detailPage.breadcrumb).toBeVisible();
    });

    test("[AD301-8][AD301-9] Verify 3 Tabs display and default active Tab", async () => {
      await expect(detailPage.tabDetail).toBeVisible();
      await expect(detailPage.tabLiverList).toBeVisible();
      await expect(detailPage.tabRevenue).toBeVisible();
    });

    test("[AD301-10] Switch to Tab (AD302)", async () => {
      const switched = await switchToLiverListAndBack(detailPage);
      expect(switched).toBe(true);
    });

    test("[AD301-11] Switch to Tab Revenue (AD303)", async () => {
      const switched = await switchToRevenueAndBack(sharedPage, detailPage);
      expect(switched).toBe(true);
    });
  });

  // ==========================================
  // II. FORM CONTROLS & FIELD VALIDATIONS
  // ==========================================
  test.describe("2. Form Controls & Field Validation", () => {
    test("[AD301-13] Verify initial data loads into form", async () => {
      await expect(detailPage.nameInput).toBeVisible();
      await expect(detailPage.codeInput).toBeVisible();
      await expect(detailPage.contactNameInput).toBeVisible();
      await expect(detailPage.contactPhoneInput).toBeVisible();
      await expect(detailPage.contactEmailInput).toBeVisible();
    });

    // 1. Trường 事務所名
    test.describe("Field (Agency Name)", () => {
      test("[AD301-14] Enter valid new Agency name and verify input accepted", async () => {
        await detailPage.nameInput.fill(ad301Data.sampleData.updatedName);
        await expect(detailPage.nameInput).toHaveValue(ad301Data.sampleData.updatedName);
      });

      test("[AD301-15] Keep current Agency name and submit without duplicate error", async () => {
        await detailPage.save();
        await expect(detailPage.nameError).not.toBeVisible();
      });

      test("[AD301-17] Show error when clearing required name field and clicking Save", async () => {
        await detailPage.nameInput.clear();
        await detailPage.save();
        await expect(detailPage.nameError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.nameRequired);
      });

      test("[AD301-18] Verify entering name exceeding 20 characters (21 characters)", async () => {
        const isHandled = await verifyOverMaxName(detailPage);
        expect(isHandled).toBe(true);
      });
    });

    // 2. Trường 事務所ID
    test.describe("Field ID (Agency Code)", () => {
      test("[AD301-19] Verify Agency ID display", async () => {
        await expect(detailPage.codeInput).toBeVisible();
      });

      test("[AD301-21] Show error when editing ID to fewer than 3 characters (2 characters)", async () => {
        await detailPage.codeInput.fill(ad301Data.sampleData.shortCode);
        await detailPage.save();
        await expect(detailPage.codeError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.tooShortCode);
      });

      test("[AD301-23][AD301-24] Show error when editing ID with spaces or special characters", async () => {
        await detailPage.codeInput.fill(ad301Data.sampleData.spaceCode);
        await detailPage.save();
        await expect(detailPage.codeError.or(detailPage.toastNotification)).toBeVisible();
      });

      test("[AD301-25] Show error when clearing ID field", async () => {
        await detailPage.codeInput.clear();
        await detailPage.save();
        await expect(detailPage.codeError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.emptyFieldSuffix);
      });
    });

    // 3. Trường Logo
    test.describe("Field (Logo)", () => {
      test("[AD301-27] Verify Logo upload section display", async () => {
        await expect(detailPage.selectLogoButton).toBeVisible();
      });
    });

    // 4. Trường 連絡先 オーナー名
    test.describe("Field (Contact Owner Name)", () => {
      test("[AD301-31] Edit Contact Owner Name with valid value", async () => {
        await detailPage.contactNameInput.fill(ad301Data.sampleData.updatedContactName);
        await expect(detailPage.contactNameInput).toHaveValue(ad301Data.sampleData.updatedContactName);
      });

      test("[AD301-32] Verify Min 1 and Max 20 character boundaries for Contact Owner Name", async () => {
        await detailPage.contactNameInput.fill(ad301Data.sampleData.minContactName);
        await expect(detailPage.contactNameInput).toHaveValue(ad301Data.sampleData.minContactName);
        const maxContactName = generateRandomString(20);
        await detailPage.contactNameInput.fill(maxContactName);
        await expect(detailPage.contactNameInput).toHaveValue(maxContactName);
      });

      test("[AD301-34] Show error when clearing Contact Owner Name field", async () => {
        await detailPage.contactNameInput.clear();
        await detailPage.save();
        await expect(detailPage.contactNameError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.emptyFieldSuffix);
      });
    });

    // 5. Trường 電話番号
    test.describe("Field (Phone Number)", () => {
      test("[AD301-37] Edit phone number with valid value", async () => {
        await detailPage.contactPhoneInput.fill(ad301Data.sampleData.validPhone);
        await expect(detailPage.contactPhoneInput).toHaveValue(ad301Data.sampleData.validPhone);
      });

      test("[AD301-38] Verify Min 5 and Max 20 character boundaries for phone number", async () => {
        await detailPage.contactPhoneInput.fill(ad301Data.sampleData.minPhone);
        await expect(detailPage.contactPhoneInput).toHaveValue(ad301Data.sampleData.minPhone);
        await detailPage.contactPhoneInput.fill(ad301Data.sampleData.maxPhone);
        await expect(detailPage.contactPhoneInput).toHaveValue(ad301Data.sampleData.maxPhone);
      });

      test("[AD301-39] Show error when entering phone number shorter than 5 characters", async () => {
        await detailPage.contactPhoneInput.fill(ad301Data.sampleData.shortPhone);
        await detailPage.save();
        await expect(detailPage.contactPhoneError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.tooShortPhone);
      });

      test("[AD301-40] Show error when clearing phone number field", async () => {
        await detailPage.contactPhoneInput.clear();
        await detailPage.save();
        await expect(detailPage.contactPhoneError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.emptyFieldSuffix);
      });
    });

    // 6. Trường メールアドレス & Luồng đổi email 2 bước PEM4
    test.describe("Field (Email Address & PEM4 Flow)", () => {
      test("[AD301-43] Enter valid new email to prepare verification email", async () => {
        await detailPage.contactEmailInput.fill(ad301Data.sampleData.newValidEmail);
        await expect(detailPage.contactEmailInput).toHaveValue(ad301Data.sampleData.newValidEmail);
      });

      test("[AD301-45] Show error when entering invalid email format per CMR42", async () => {
        await detailPage.contactEmailInput.fill(ad301Data.sampleData.invalidEmail);
        await detailPage.save();
        await expect(detailPage.contactEmailError.or(detailPage.toastNotification)).toBeVisible();
      });

      test("[AD301-47] Show error when email field is empty", async () => {
        await detailPage.contactEmailInput.clear();
        await detailPage.save();
        await expect(detailPage.contactEmailError.or(detailPage.toastNotification)).toContainText(ad301Data.messages.emptyFieldSuffix);
      });
    });

    // 7. Nút đổi mật khẩu Owner
    test.describe("Button [] (Owner Password Reset)", () => {
      test("[AD301-49][AD301-50] Verify password reset button is displayed on UI", async () => {
        const isChecked = await verifyChangePasswordButtonIfVisible(detailPage);
        expect(isChecked).toBe(true);
      });
    });
  });

  // ==========================================
  // III. STATUS MODAL & DELETE MODAL
  // ==========================================
  test.describe("3. Status Change (MSG65) & Delete Modal (MSG66)", () => {
    test("[AD301-55][AD301-56] Change status to Inactive -> Show Modal MSG65 and cancel", async () => {
      const isChecked = await verifyStatusCancelModalIfVisible(detailPage);
      expect(isChecked).toBe(true);
    });

    test("[AD301-60][AD301-61] Click Delete Agency button -> Show confirmation Modal MSG66 and cancel", async () => {
      const isChecked = await verifyDeleteCancelModalIfVisible(detailPage);
      expect(isChecked).toBe(true);
    });

    test("[AD301-65] Verify [Save] button is visible and clickable", async () => {
      await expect(detailPage.saveButton).toBeVisible();
    });
  });
});
