import {
  SidebarComponent,
  BreadcrumbComponent,
  ConfirmModalComponent,
  ToastComponent,
  DropdownComponent,
  FileUploadComponent,
} from "../../components/index.js";
import { af200Data } from "../../test-data/gift/af200Data.js";

/**
 * Page Object Model cho màn hình AF200 — Gift Create (ギフト登録)
 */
export class AF200Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.fileUploadComponent = new FileUploadComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.confirmModalComponent = new ConfirmModalComponent(page);
    this.toastComponent = new ToastComponent(page);
    this.sidebarMenu = page.locator(af200Data.selectors.sidebarMenu);
    this.breadcrumb = this.breadcrumbComponent.container;
    this.breadcrumbGiftList = page.locator(af200Data.selectors.breadcrumbGiftList).first();
    this.nameInput = page
      .getByPlaceholder(af200Data.placeholders.nameInput)
      .or(page.locator(af200Data.selectors.nameInput));
    this.fileInputs = page.locator(af200Data.selectors.fileInputs);
    this.iconInput = this.fileInputs.nth(af200Data.selectors.fileInputIndices.icon);
    this.contentInput = this.fileInputs.nth(af200Data.selectors.fileInputIndices.content);
    this.sortOrderInput = page.locator(af200Data.selectors.sortOrderInput);
    this.priceInput = page
      .getByPlaceholder(af200Data.placeholders.priceInput)
      .or(page.locator(af200Data.selectors.priceInput));
    this.categoryDropdown = page.locator(af200Data.selectors.categoryDropdown);
    this.comboboxes = page.locator(af200Data.selectors.comboboxes);
    this.dropdownOptions = page.locator(af200Data.selectors.dropdownOptions);
    this.addCategoryBtn = page.locator(af200Data.selectors.addCategoryBtn);
    this.popoverCategoryNameInput = page.locator(af200Data.selectors.popoverCategoryNameInput);
    this.popoverCategorySubmitBtn = page.locator(af200Data.selectors.popoverCategorySubmitBtn);
    this.cancelBtn = page.getByRole("button", { name: af200Data.labels.btnCancel, exact: true });
    this.submitBtn = page.getByRole("button", { name: af200Data.labels.btnSubmit, exact: true });
    this.previewModal = page.locator(af200Data.selectors.previewModal);
    this.alertModal = page.locator(af200Data.selectors.alertModal);
    this.previewCloseBtn = page.locator(af200Data.selectors.previewCloseBtn);
    this.modalOkBtn = page.locator(af200Data.selectors.modalOkBtn);
    this.modalCancelBtn = page.locator(af200Data.selectors.modalCancelBtn);
    this.fileChangeBtns = page.locator(af200Data.selectors.fileChangeBtn);
    this.fileDeleteBtns = page.locator(af200Data.selectors.fileDeleteBtn);
  }

  getAnimationTypeRadio(val) {
    return this.page.locator(af200Data.selectors.animationTypeRadio(val));
  }

  getStatusRadio(val) {
    return this.page.locator(af200Data.selectors.statusRadio(val));
  }

  async goto() {
    await this.page.goto(af200Data.routes.giftCreate, {
      waitUntil: "load",
      timeout: af200Data.timeouts.pageLoad,
    });
    await this.nameInput.waitFor({ state: "visible", timeout: af200Data.timeouts.pageLoad });
  }

  async ensureOnCreatePage() {
    if (!this.page.url().includes(af200Data.routes.giftCreate)) {
      await this.goto();
    }
  }

  async fillName(name) {
    await this.nameInput.fill(name);
  }

  async fillPrice(price) {
    await this.priceInput.fill(String(price));
  }

  async fillSortOrder(order) {
    await this.sortOrderInput.fill(String(order));
  }

  async uploadIcon(fileInput) {
    if ((await this.iconInput.count()) > 0) {
      await this.iconInput.setInputFiles(fileInput);
    }
  }

  async uploadContent(fileInput) {
    if ((await this.contentInput.count()) > 0 && (await this.contentInput.isEnabled())) {
      await this.contentInput.setInputFiles(fileInput);
    }
  }

  async closeDropdown() {
    await this.page.keyboard.press("Escape");
  }

  async fillForm(formData) {
    if (formData.name !== undefined) await this.fillName(formData.name);
    if (formData.iconPath && (await this.iconInput.count()) > 0) {
      await this.iconInput.setInputFiles(formData.iconPath);
    }
    if (formData.iconPath && (await this.contentInput.count()) > 0 && (await this.contentInput.isEnabled())) {
      await this.contentInput.setInputFiles(formData.iconPath);
    }
    if (formData.sortOrder !== undefined && (await this.sortOrderInput.count()) > 0) {
      await this.fillSortOrder(formData.sortOrder);
    }
    if (formData.price !== undefined && (await this.priceInput.count()) > 0) {
      await this.fillPrice(formData.price);
    }
    if ((await this.categoryDropdown.count()) > 0 && (await this.categoryDropdown.isEnabled())) {
      await this.categoryDropdown.click();
      const firstOption = this.page.getByRole("option").first();
      await firstOption.waitFor({ state: "visible", timeout: af200Data.timeouts.action });
      await firstOption.click();
    }
  }

  async clickSave() {
    await this.clickSubmit();
  }

  async clickSubmit() {
    await this.submitBtn.click();
  }

  async clickCancel() {
    await this.cancelBtn.click();
  }
}

export { AF200Page as AF200GiftCreatePage };
