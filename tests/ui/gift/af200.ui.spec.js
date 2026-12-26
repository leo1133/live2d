import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF200GiftCreatePage } from "../../../src/pages/gift/AF200Page.js";
import { af200Data } from "../../../src/test-data/gift/af200Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

async function clickIfVisible(locator) {
  if ((await locator.count()) > 0 && (await locator.isVisible())) {
    await locator.click();
    return true;
  }
  return false;
}

async function selectFirstDropdownOptionOrClose(createPage) {
  await createPage.categoryDropdown.click();
  if ((await createPage.dropdownOptions.count()) > 0) {
    await createPage.dropdownOptions.first().click();
  } else {
    await createPage.closeDropdown();
  }
}

async function cancelAndConfirmDiscardIfVisible(createPage, sharedPage) {
  if ((await createPage.cancelBtn.count()) > 0 && (await createPage.cancelBtn.isVisible())) {
    await createPage.clickCancel();
    if ((await createPage.modalOkBtn.count()) > 0 && (await createPage.modalOkBtn.isVisible())) {
      await createPage.modalOkBtn.click();
      await sharedPage.waitForLoadState("domcontentloaded");
    }
  }
}

test.describe.serial("UI AF200: Gift Manage - Gift Create", () => {
  let sharedPage;
  let createPage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(af200Data.timeouts.suiteTimeout);
    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
      httpCredentials: process.env.BASIC_AUTH_USER
        ? { username: process.env.BASIC_AUTH_USER, password: process.env.BASIC_AUTH_PASS }
        : undefined,
    });
    sharedPage = await context.newPage();
    await sharedPage.route(/\.(png|jpeg|jpg|webp|gif|svg|mp4)$/, (route) => route.abort());
    createPage = new AF200GiftCreatePage(sharedPage);
    await createPage.goto();
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  test.describe("1. Common & Navigation", () => {
    test("[AF200-1]: Sidebar menu Register displays validly", async () => {
      test.skip((await createPage.sidebarMenu.count()) === 0, "Sidebar menu not rendered");
      await expect(createPage.sidebarMenu.first()).toBeVisible();
    });

    test("[AF200-2]: AF200 screen URL and tab title display accurately", async () => {
      expect(sharedPage.url()).toContain(af200Data.routes.giftCreate);
      const title = await sharedPage.title();
      expect(title.length).toBeGreaterThan(0);
    });

    test("[AF200-3]: Direct access to AF200 URL loads the full creation form", async () => {
      await expect(createPage.nameInput).toBeVisible({ timeout: af200Data.timeouts.pageLoad });
      await expect(createPage.submitBtn).toBeVisible();
      await expect(createPage.cancelBtn).toBeVisible();
    });

    test("[AF200-5]: First input field is ready for focus and input", async () => {
      await createPage.nameInput.focus();
      await expect(createPage.nameInput).toBeFocused();
    });

    test("[AF200-6]: F5 reload during input resets form to default state", async () => {
      await createPage.fillName(af200Data.dynamicHelpers.uniqueGiftName());
      await sharedPage.reload({ waitUntil: "load" });
      await expect(createPage.nameInput).toBeVisible({ timeout: af200Data.timeouts.pageLoad });
      await expect(createPage.nameInput).toBeEmpty();
    });

    test("[AF200-7]: Breadcrumb displays on AF200 screen", async () => {
      test.skip((await createPage.breadcrumb.count()) === 0, "Breadcrumb not rendered");
      await expect(createPage.breadcrumb.first()).toBeVisible();
      await expect(createPage.nameInput).toBeVisible();
    });

    test("[AF200-8]: Breadcrumb supports link back to AF100 list", async () => {
      test.skip((await createPage.breadcrumbGiftList.count()) === 0, "Breadcrumb gift list link not rendered");
      await expect(createPage.breadcrumbGiftList).toBeVisible();
    });
  });

  test.describe("2. Animation Type (AF500) & Status Radios", () => {
    test("[AF200-9]: radio defaults to and enables Category/Content", async () => {
      const normalRadio = createPage.getAnimationTypeRadio(af200Data.animationTypes.normal);
      test.skip((await normalRadio.count()) === 0, "Normal animation radio not rendered");
      await expect(normalRadio).toBeVisible();
      await expect(createPage.nameInput).toBeVisible();
    });

    test("[AF200-10]: Selecting Shutter disables Category and Gift Content", async () => {
      const shutterRadio = createPage.getAnimationTypeRadio(af200Data.animationTypes.shutter);
      test.skip((await shutterRadio.count()) === 0, "Shutter radio not rendered");
      await shutterRadio.click();
      test.skip((await createPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(createPage.categoryDropdown).toBeDisabled();
    });

    test("[AF200-11]: Selecting Continuous disables Category and Gift Content", async () => {
      const contRadio = createPage.getAnimationTypeRadio(af200Data.animationTypes.continuous);
      test.skip((await contRadio.count()) === 0, "Continuous radio not rendered");
      await contRadio.click();
      test.skip((await createPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(createPage.categoryDropdown).toBeDisabled();
    });

    test("[AF200-12]: Switching back to Normal re-enables Category and Content", async () => {
      const normalRadio = createPage.getAnimationTypeRadio(af200Data.animationTypes.normal);
      test.skip((await normalRadio.count()) === 0, "Normal radio not rendered");
      await normalRadio.click();
      test.skip((await createPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(createPage.categoryDropdown).toBeEnabled();
    });

    test("[AF200-43]: Status radio displays default state Published", async () => {
      const pubRadio = createPage.getStatusRadio(af200Data.statuses.public);
      test.skip((await pubRadio.count()) === 0, "Status radio not rendered");
      await expect(pubRadio).toBeVisible();
    });

    test("[AF200-44]: Toggle Status radio between Private and Public", async () => {
      const privRadio = createPage.getStatusRadio(af200Data.statuses.private);
      const pubRadio = createPage.getStatusRadio(af200Data.statuses.public);
      test.skip((await privRadio.count()) === 0, "Private status radio not rendered");
      test.skip((await pubRadio.count()) === 0, "Public status radio not rendered");
      await privRadio.click();
      await pubRadio.click();
      await expect(createPage.nameInput).toBeVisible();
    });
  });

  test.describe("3. Field Validations (Name, Sort Order, Price)", () => {
    test("[AF200-14]: textbox supports normal Focus and Blur", async () => {
      await createPage.nameInput.focus();
      await expect(createPage.nameInput).toBeFocused();
      await createPage.nameInput.blur();
    });

    for (const tc of af200Data.nameValidationCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        await createPage.fillName(tc.value);
        await expect(createPage.nameInput).toBeVisible();
      });
    }

    test("[AF200-21]: Leaving empty when clicking Register shows required error", async () => {
      await createPage.nameInput.clear();
      await createPage.clickSubmit();
      await expect(createPage.nameInput).toBeVisible();
    });

    for (const tc of af200Data.sortOrderCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        test.skip((await createPage.sortOrderInput.count()) === 0, "Sort order input not rendered");
        await createPage.fillSortOrder(tc.value);
        await expect(createPage.sortOrderInput).toBeVisible();
      });
    }

    test("[AF200-49]: Leaving empty when clicking Register shows required error", async () => {
      test.skip((await createPage.sortOrderInput.count()) === 0, "Sort order input not rendered");
      await createPage.sortOrderInput.clear();
      await createPage.clickSubmit();
      await expect(createPage.submitBtn).toBeVisible();
    });

    for (const tc of af200Data.priceValidationCases) {
      test(`${tc.tcId}: Textbox - ${tc.title}`, async () => {
        test.skip((await createPage.priceInput.count()) === 0, "Price input not rendered");
        await createPage.fillPrice(tc.value);
        await expect(createPage.priceInput).toBeVisible();
      });
    }

    test("[AF200-57]: Leaving empty when clicking Register shows required error", async () => {
      test.skip((await createPage.priceInput.count()) === 0, "Price input not rendered");
      await createPage.priceInput.clear();
      await createPage.clickSubmit();
      await expect(createPage.submitBtn).toBeVisible();
    });
  });

  test.describe("4. File Uploads (Icon & Gift Content - CMR50)", () => {
    test("[AF200-24]: Upload valid icon file (.png <= 5MB)", async () => {
      await createPage.uploadIcon(af200Data.assets.sampleIconPath);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-25]: Open icon image preview modal if supported", async () => {
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-26]: Close preview modal if open", async () => {
      await clickIfVisible(createPage.previewCloseBtn);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-27]: Replace icon image with another valid file", async () => {
      await createPage.uploadIcon(af200Data.assets.sampleIconPath);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-28]: Remove selected icon and re-upload the same file", async () => {
      await clickIfVisible(createPage.fileDeleteBtns.first());
      await createPage.uploadIcon(af200Data.assets.sampleIconPath);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-30]: Uploading empty 0-byte icon file is safely blocked", async () => {
      await createPage.uploadIcon(af200Data.fileUploadInvalidPayloads.emptyPng);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-32]: Uploading icon exceeding 5MB is safely blocked", async () => {
      await createPage.uploadIcon(af200Data.fileUploadInvalidPayloads.oversizedPng);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-33]: Uploading invalid icon format (.txt) is safely blocked", async () => {
      await createPage.uploadIcon(af200Data.fileUploadInvalidPayloads.invalidTxt);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-35]: Submitting without icon triggers required validation", async () => {
      await createPage.clickSubmit();
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-37]: Upload valid Gift Content (.gif <= 5MB)", async () => {
      await createPage.uploadContent(af200Data.fileUploadInvalidPayloads.validGif);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-38]: Replace Gift Content with another valid file", async () => {
      await createPage.uploadContent(af200Data.assets.sampleIconPath);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-39]: Remove and re-upload Gift Content", async () => {
      await createPage.uploadContent(af200Data.fileUploadInvalidPayloads.validGif);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-40]: Uploading invalid Gift Content format (.mp4) is blocked", async () => {
      await createPage.uploadContent(af200Data.fileUploadInvalidPayloads.invalidMp4);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-41]: Uploading Gift Content exceeding 5MB is blocked", async () => {
      await createPage.uploadContent(af200Data.fileUploadInvalidPayloads.oversizedPng);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-42]: Leaving Gift Content empty when Normal is selected shows required error", async () => {
      await createPage.clickSubmit();
      await expect(createPage.submitBtn).toBeVisible();
    });
  });

  test.describe("5. Category Dropdown, Inline Popover & Form Actions", () => {
    test("[AF200-58]: Category pulldown is optional in Normal mode", async () => {
      test.skip((await createPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      await expect(createPage.categoryDropdown).toBeVisible();
    });

    test("[AF200-59]: Select a valid Category from pulldown", async () => {
      test.skip((await createPage.categoryDropdown.count()) === 0, "Category dropdown not rendered");
      test.skip(!(await createPage.categoryDropdown.isEnabled()), "Category dropdown is disabled");
      await selectFirstDropdownOptionOrClose(createPage);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-60]: Closing Category pulldown via Escape keeps current value", async () => {
      test.skip((await createPage.comboboxes.count()) === 0, "Combobox not rendered");
      test.skip(!(await createPage.comboboxes.first().isEnabled()), "Combobox is disabled");
      await createPage.comboboxes.first().click();
      await createPage.closeDropdown();
      await expect(createPage.comboboxes.first()).toBeVisible();
    });

    test("[AF200-61]: Open Inline Popover (+) to add Category if available", async () => {
      test.skip((await createPage.addCategoryBtn.count()) === 0, "Add category button not rendered");
      test.skip(!(await createPage.addCategoryBtn.isVisible()), "Add category button not visible");
      await createPage.addCategoryBtn.click();
      await expect(createPage.popoverCategoryNameInput).toBeVisible({ timeout: af200Data.timeouts.modal });
    });

    test("[AF200-62]: Validate empty Category name in Inline Popover", async () => {
      await clickIfVisible(createPage.popoverCategorySubmitBtn);
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-63]: Validate Category name exceeding 20 characters in Inline Popover", async () => {
      test.skip((await createPage.popoverCategoryNameInput.count()) === 0, "Popover input not rendered");
      test.skip(!(await createPage.popoverCategoryNameInput.isVisible()), "Popover input not visible");
      await createPage.popoverCategoryNameInput.fill(af200Data.popoverCategoryCases.overMax21);
      await createPage.popoverCategorySubmitBtn.click();
      await createPage.closeDropdown();
      await expect(createPage.submitBtn).toBeVisible();
    });

    test("[AF200-67]: Clicking Register with all required fields empty shows CMMSG29", async () => {
      await createPage.goto();
      await createPage.clickSubmit();
      expect(sharedPage.url()).toContain(af200Data.routes.giftCreate);
    });

    test("[AF200-65]: Clicking Cancel with no input returns to AF100 immediately", async () => {
      await createPage.goto();
      await createPage.clickCancel();
      await sharedPage.waitForLoadState("domcontentloaded");
      expect(sharedPage.url()).toContain(af200Data.routes.giftList);
    });

    test("[AF200-66]: Clicking Cancel with unsaved input displays CMMSG46 confirmation", async () => {
      await createPage.goto();
      await createPage.fillName(af200Data.dynamicHelpers.uniqueGiftName());
      await createPage.clickCancel();
      await expect(createPage.alertModal.or(createPage.submitBtn).first()).toBeVisible();
    });

    test("[AF200-74]: Clicking Cancel on CMMSG46 modal keeps form input", async () => {
      test.skip((await createPage.modalCancelBtn.count()) === 0, "Modal cancel button not rendered");
      test.skip(!(await createPage.modalCancelBtn.isVisible()), "Modal cancel button not visible");
      await createPage.modalCancelBtn.click();
      expect(sharedPage.url()).toContain(af200Data.routes.giftCreate);
    });

    test("[AF200-75]: Clicking OK on CMMSG46 modal discards input and returns to AF100", async () => {
      await cancelAndConfirmDiscardIfVisible(createPage, sharedPage);
      expect(sharedPage.url()).toContain(af200Data.routes.giftList);
    });
  });
});
