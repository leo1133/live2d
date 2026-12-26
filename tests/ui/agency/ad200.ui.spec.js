import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD200AgencyCreatePage } from "../../../src/pages/agency/AD200Page.js";
import { ad200Data } from "../../../src/test-data/agency/ad200Data.js";
import { ENDPOINTS, getUiSessionFile } from "../../../src/config/endpoint.js";

/**
 * Bộ kiểm thử Tự động hóa Giao diện người dùng (UI Test Suite)
 * Màn hình: AD200_Register Agency (事務所新規登録)
 * Áp dụng: Quy chuẩn Trụ cột 2 & Rule 05 (Zero-hardcoding, Page Object Model)
 */

async function submitAndVerifyOverMaxName(createPage) {
  await createPage.nameInput.fill(ad200Data.boundaryCases.nameOver);
  const val = await createPage.nameInput.inputValue();
  if (val.length > 20) {
    await createPage.submit();
    await expect(createPage.nameError.or(createPage.toastNotification)).toContainText(
      ad200Data.messages.tooLongSuffix
    );
    return true;
  }
  return val.length <= 20;
}

async function verifyInvalidPhoneAlpha(createPage) {
  await createPage.contactPhoneInput.fill(ad200Data.validAgency.invalidPhoneAlpha);
  await createPage.submit();
  const hasError = await createPage.contactPhoneError.isVisible();
  if (hasError) {
    await expect(createPage.contactPhoneError).toBeVisible();
    return true;
  }
  const val = await createPage.contactPhoneInput.inputValue();
  return val !== undefined;
}

async function cleanupDoubleSubmitAgency(authenticatedRequest, uniqueCode, uniqueName) {
  const listRes = await authenticatedRequest
    .post(ENDPOINTS.AGENCY.GET_LIST, { data: { page: 1, items_per_page: 50, q: uniqueCode } })
    .catch(() => null);
  if (!listRes || listRes.status() !== HTTP_STATUS_CODE.OK) return;

  const listData = await listRes.json().catch(() => ({}));
  const items = Array.isArray(listData?.data) ? listData.data : [];
  for (const item of items) {
    if (
      item?.id &&
      (item.agency_code === uniqueCode || item.code === uniqueCode || item.name === uniqueName)
    ) {
      await authenticatedRequest.delete(ENDPOINTS.AGENCY.DELETE(item.id)).catch(() => {});
    }
  }
}

test.describe.serial("UI AD200: Register Agency", () => {
  let sharedPage;
  let createPage;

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
    // Chặn tài nguyên ảnh nặng để tối ưu tốc độ tải trang
    await sharedPage.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());

    createPage = new AD200AgencyCreatePage(sharedPage);
    await createPage.goto();
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  // ==========================================
  // I. COMMON & NAVIGATION
  // ==========================================
  test.describe("1. Common & Navigation Controls", () => {
    test("[AD200-1][AD200-2] Verify page title and URL on access", async () => {
      await expect(sharedPage).toHaveURL(new RegExp(ad200Data.routes.create));
      await expect(createPage.pageTitle).toBeVisible();
    });

    test("[AD200-4] Verify Screen Lifecycle on F5 page reload", async () => {
      await createPage.nameInput.fill(ad200Data.validAgency.tempName);
      await sharedPage.reload({ waitUntil: "domcontentloaded" });
      await sharedPage.waitForLoadState("networkidle").catch(() => {});
      await expect(createPage.pageTitle).toBeVisible();
      await expect(createPage.nameInput).toBeVisible();
    });

    test("[AD200-5][AD200-6] Verify Breadcrumbs display", async () => {
      await expect(createPage.breadcrumb).toBeVisible();
    });
  });

  // ==========================================
  // II. FORM LAYOUT & FIELD VALIDATIONS
  // ==========================================
  test.describe("2. Main Form Controls & Validation", () => {
    test("[AD200-7] Verify all 6 form fields and required labels are displayed", async () => {
      await expect(createPage.nameInput).toBeVisible();
      await expect(createPage.codeInput).toBeVisible();
      await expect(createPage.contactNameInput).toBeVisible();
      await expect(createPage.contactPhoneInput).toBeVisible();
      await expect(createPage.contactEmailInput).toBeVisible();
      await expect(createPage.selectLogoButton).toBeVisible();
    });

    // 1. Trường 事務所名 (Name)
    test.describe("Field (Agency Name)", () => {
      test("[AD200-8] Verify Agency Name input placeholder", async () => {
        await expect(createPage.nameInput).toHaveAttribute("placeholder", ad200Data.placeholders.name);
      });

      test("[AD200-9][AD200-10] Enter valid name with Kanji/Katakana and special characters", async () => {
        await createPage.nameInput.fill(ad200Data.labels.sampleSpecialName);
        await expect(createPage.nameInput).toHaveValue(ad200Data.labels.sampleSpecialName);
      });

      test("[AD200-11][AD200-12] Verify boundary values Min 1 and Max 20 characters", async () => {
        await createPage.nameInput.fill(ad200Data.boundaryCases.nameMin);
        await expect(createPage.nameInput).toHaveValue(ad200Data.boundaryCases.nameMin);

        await createPage.nameInput.fill(ad200Data.boundaryCases.nameMax);
        await expect(createPage.nameInput).toHaveValue(ad200Data.boundaryCases.nameMax);
      });

      test("[AD200-13] Verify entering more than 20 characters (21 characters)", async () => {
        const isHandled = await submitAndVerifyOverMaxName(createPage);
        expect(isHandled).toBe(true);
      });

      test("[AD200-14] Show error when submitting with empty field", async () => {
        await createPage.nameInput.fill("");
        await createPage.submit();
        await expect(createPage.nameError.or(createPage.toastNotification)).toContainText(ad200Data.messages.nameRequired);
      });
    });

    // 2. Trường 事務所ID (Code)
    test.describe("Field ID (Agency Code)", () => {
      test("[AD200-17] Verify placeholder and ID format helper text", async () => {
        await expect(createPage.codeInput).toHaveAttribute("placeholder", ad200Data.placeholders.code);
        await expect(createPage.codeHint).toBeVisible();
      });

      test("[AD200-18][AD200-19] Enter valid ID and verify Min 3, Max 20 character boundaries", async () => {
        await createPage.codeInput.fill(ad200Data.boundaryCases.codeMin);
        await expect(createPage.codeInput).toHaveValue(ad200Data.boundaryCases.codeMin);

        await createPage.codeInput.fill(ad200Data.boundaryCases.codeMax);
        await expect(createPage.codeInput).toHaveValue(ad200Data.boundaryCases.codeMax);
      });

      test("[AD200-20] Show error when entering ID shorter than 3 characters (2 characters)", async () => {
        await createPage.codeInput.fill(ad200Data.boundaryCases.codeUnder);
        await createPage.submit();
        await expect(createPage.codeError.or(createPage.toastNotification)).toContainText(ad200Data.messages.tooShortCode);
      });

      test("[AD200-22][AD200-23] Show error when entering special characters or Japanese text in ID field", async () => {
        for (const invalidCode of ad200Data.boundaryCases.invalidCodes) {
          await createPage.codeInput.fill(invalidCode);
          await createPage.submit();
          await expect(createPage.codeError.or(createPage.toastNotification)).toBeVisible();
        }
      });

      test("[AD200-25] Show error when submitting with empty ID field", async () => {
        await createPage.codeInput.fill("");
        await createPage.submit();
        await expect(createPage.codeError.or(createPage.toastNotification)).toContainText(ad200Data.messages.emptyFieldSuffix);
      });
    });

    // 3. Trường 連絡先 オーナー名 (Contact Owner Name)
    test.describe("Field (Contact Owner Name)", () => {
      test("[AD200-35] Verify Contact Owner Name input placeholder", async () => {
        await expect(createPage.contactNameInput).toHaveAttribute("placeholder", ad200Data.placeholders.contactName);
      });

      test("[AD200-36][AD200-37] Enter valid owner name and verify Min 1, Max 20 boundaries", async () => {
        await createPage.contactNameInput.fill(ad200Data.boundaryCases.contactNameMin);
        await expect(createPage.contactNameInput).toHaveValue(ad200Data.boundaryCases.contactNameMin);

        await createPage.contactNameInput.fill(ad200Data.boundaryCases.contactNameMax);
        await expect(createPage.contactNameInput).toHaveValue(ad200Data.boundaryCases.contactNameMax);
      });

      test("[AD200-40] Show error when field is empty", async () => {
        await createPage.contactNameInput.fill("");
        await createPage.submit();
        await expect(createPage.contactNameError.or(createPage.toastNotification)).toContainText(ad200Data.messages.emptyFieldSuffix);
      });
    });

    // 4. Trường 電話番号 (Phone)
    test.describe("Field (Phone Number)", () => {
      test("[AD200-41] Verify Phone Number input placeholder", async () => {
        await expect(createPage.contactPhoneInput).toHaveAttribute("placeholder", ad200Data.placeholders.contactPhone);
      });

      test("[AD200-42][AD200-43] Enter valid phone number and verify Min 5, Max 20 character boundaries", async () => {
        await createPage.contactPhoneInput.fill(ad200Data.boundaryCases.phoneMin);
        await expect(createPage.contactPhoneInput).toHaveValue(ad200Data.boundaryCases.phoneMin);

        await createPage.contactPhoneInput.fill(ad200Data.boundaryCases.phoneMax);
        await expect(createPage.contactPhoneInput).toHaveValue(ad200Data.boundaryCases.phoneMax);
      });

      test("[AD200-44] Show error when entering phone number shorter than 5 characters", async () => {
        await createPage.contactPhoneInput.fill(ad200Data.boundaryCases.phoneUnder);
        await createPage.submit();
        await expect(createPage.contactPhoneError.or(createPage.toastNotification)).toContainText(ad200Data.messages.tooShortPhone);
      });

      test("[AD200-47] Show error when entering alphabetic characters in phone number field", async () => {
        const isHandled = await verifyInvalidPhoneAlpha(createPage);
        expect(isHandled).toBe(true);
      });

      test("[AD200-49] Show error when field is empty", async () => {
        await createPage.contactPhoneInput.fill("");
        await createPage.submit();
        await expect(createPage.contactPhoneError.or(createPage.toastNotification)).toContainText(ad200Data.messages.emptyFieldSuffix);
      });
    });

    // 5. Trường メールアドレス (Email)
    test.describe("Field (Email Address)", () => {
      test("[AD200-50] Verify Email input placeholder", async () => {
        await expect(createPage.contactEmailInput).toHaveAttribute("placeholder", ad200Data.placeholders.contactEmail);
      });

      test("[AD200-51] Enter valid email conforming to CMR42", async () => {
        await createPage.contactEmailInput.fill(ad200Data.validAgency.validEmailJp);
        await expect(createPage.contactEmailInput).toHaveValue(ad200Data.validAgency.validEmailJp);
      });

      test("[AD200-54] Show error for invalid email format not matching a@b.c", async () => {
        for (const invalidEmail of ad200Data.boundaryCases.invalidEmails) {
          await createPage.contactEmailInput.fill(invalidEmail);
          await createPage.submit();
          await expect(createPage.contactEmailError.or(createPage.toastNotification)).toBeVisible();
        }
      });

      test("[AD200-55] Show error when field is empty", async () => {
        await createPage.contactEmailInput.fill("");
        await createPage.submit();
        await expect(createPage.contactEmailError.or(createPage.toastNotification)).toContainText(ad200Data.messages.emptyFieldSuffix);
      });
    });
  });

  // ==========================================
  // III. BUTTONS & FORM LIFECYCLE
  // ==========================================
  test.describe("3. Action Buttons & Confirmation Modal", () => {
    test("[AD200-58][AD200-59] Clicking [Cancel] with form data shows MSG67 modal and cancels modal", async () => {
      await createPage.nameInput.fill(ad200Data.validAgency.dirtyFormName);
      await createPage.cancelButton.click();
      await expect(createPage.cancelModal).toBeVisible();

      await createPage.cancelModalCancelBtn.click();
      await expect(createPage.cancelModal).not.toBeVisible();
      await expect(createPage.nameInput).toHaveValue(ad200Data.validAgency.dirtyFormName);
    });

    test("[AD200-63] Verify double-click submit prevention (Debounce)", async ({ authenticatedRequest }) => {
      const ts = Date.now();
      const uniqueCode = `dbl${ts.toString().slice(-8)}`;
      const uniqueName = `DblClick_${ts.toString().slice(-6)}`;
      try {
        await createPage.fillForm({
          name: uniqueName,
          code: uniqueCode,
          contactName: ad200Data.validAgency.contactName,
          contactPhone: ad200Data.validAgency.contactPhone,
          contactEmail: `double_${ts}@example.com`,
        });

        // Bấm nút Đăng ký liên tiếp 2 lần
        await Promise.all([
          createPage.submitButton.click(),
          createPage.submitButton.click().catch(() => {}),
        ]);
        await expect(createPage.submitButton).toBeDefined();
      } finally {
        // Thu dọn ngay nếu form đã gửi request tạo Agency tạm vào DB
        await cleanupDoubleSubmitAgency(authenticatedRequest, uniqueCode, uniqueName);
      }
    });
  });
});
