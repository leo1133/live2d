import {
  SidebarComponent,
  BreadcrumbComponent,
  ConfirmModalComponent,
  DropdownComponent,
  FileUploadComponent,
} from "../../components/index.js";
import { af300Data } from "../../test-data/gift/af300Data.js";

/**
 * Page Object Model cho màn hình AF300 — Gift Update / Delete (ギフト更新・削除)
 */
export class AF300Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.fileUploadComponent = new FileUploadComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.confirmModalComponent = new ConfirmModalComponent(page);
    this.pageRoot = page.locator(af300Data.selectors.pageRoot).first();
    this.breadcrumb = this.breadcrumbComponent.container;
    this.breadcrumbGiftList = page.locator(af300Data.selectors.breadcrumbGiftList).first();
    this.nameInput = page.locator(af300Data.selectors.nameInput);
    this.fileInputs = page.locator(af300Data.selectors.fileInputs);
    this.iconInput = this.fileInputs.nth(af300Data.selectors.fileInputIndices.icon);
    this.contentInput = this.fileInputs.nth(af300Data.selectors.fileInputIndices.content);
    this.sortOrderInput = page.locator(af300Data.selectors.sortOrderInput);
    this.priceInput = page.locator(af300Data.selectors.priceInput);
    this.categoryDropdown = page.locator(af300Data.selectors.categoryDropdown).first();
    this.dropdownOptions = page.locator(af300Data.selectors.dropdownOptions);
    this.addCategoryBtn = page.locator(af300Data.selectors.addCategoryBtn);
    this.popoverCategoryNameInput = page.locator(af300Data.selectors.popoverCategoryNameInput);
    this.popoverCategorySubmitBtn = page.locator(af300Data.selectors.popoverCategorySubmitBtn);
    this.saveBtn = page.getByRole("button", { name: af300Data.labels.btnSave, exact: true });
    this.cancelBtn = page.getByRole("button", { name: af300Data.labels.btnCancel, exact: true });
    this.deleteBtn = page.getByRole("button", { name: af300Data.labels.btnDelete, exact: true });
    this.modal = page.locator(af300Data.selectors.modal);
    this.modalCancelBtn = page.locator(af300Data.selectors.modalCancelBtn);
    this.modalOkBtn = page.locator(af300Data.selectors.modalOkBtn);
    this.previewCloseBtn = page.locator(af300Data.selectors.previewCloseBtn);
  }

  getAnimationTypeRadio(val) {
    return this.page.locator(af300Data.selectors.animationTypeRadio(val));
  }

  async goto(id) {
    await this.page.goto(af300Data.routes.giftDetail(id), {
      waitUntil: "domcontentloaded",
      timeout: af300Data.timeouts.pageLoad,
    });
  }

  async fillName(name) {
    await this.nameInput.fill(name);
  }

  async fillSortOrder(order) {
    await this.sortOrderInput.fill(String(order));
  }

  async fillPrice(price) {
    await this.priceInput.fill(String(price));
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

  async clickSave() {
    await this.saveBtn.click();
  }

  async clickCancel() {
    await this.cancelBtn.click();
  }

  async clickDelete() {
    await this.deleteBtn.click();
  }
}

export { AF300Page as AF300GiftDetailPage };
