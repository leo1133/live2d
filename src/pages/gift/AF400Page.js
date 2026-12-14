import { SidebarComponent, BreadcrumbComponent, DataTableComponent, ToastComponent } from "../../components/index.js";
import { af400Data } from "../../test-data/gift/af400Data.js";

/**
 * Page Object Model cho màn hình AF400 — Gift Category (ギフトカテゴリ管理)
 */
export class AF400Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.tableComponent = new DataTableComponent(page);
    this.toastComponent = new ToastComponent(page);
    this.sidebarMenu = page.locator(af400Data.selectors.sidebarMenu);
    this.breadcrumb = this.breadcrumbComponent.container;
    this.createButton = page.getByRole("button", { name: af400Data.labels.btnCreate, exact: true });
    this.table = page.locator(af400Data.selectors.table);
    this.tableRows = this.table.locator(af400Data.selectors.tableRows);
    this.dragHandles = page.locator(af400Data.selectors.dragHandle);
    this.deleteButtons = page.locator(af400Data.selectors.deleteButton);
    this.modal = page.locator(af400Data.selectors.modal);
    this.modalInput = page.locator(af400Data.selectors.modalInput);
    this.modalAddBtn = page.locator(af400Data.selectors.modalAddBtn);
    this.modalSaveBtn = page.locator(af400Data.selectors.modalSaveBtn);
    this.modalCloseBtn = page.locator(af400Data.selectors.modalCloseBtn);
    this.alertDialog = page.locator(af400Data.selectors.alertDialog);
    this.alertDialogCancelBtn = page.locator(af400Data.selectors.alertDialogCancelBtn);
    this.alertDialogConfirmBtn = page.locator(af400Data.selectors.alertDialogConfirmBtn);
  }

  getCategoryButtonByName(name) {
    return this.table.getByRole("button", { name: new RegExp(name) }).first();
  }

  async goto() {
    await this.page.goto(af400Data.routes.giftCategories, {
      waitUntil: "load",
      timeout: af400Data.timeouts.pageLoad,
    });
    await this.createButton.waitFor({ state: "visible", timeout: af400Data.timeouts.pageLoad });
  }

  async openCreateModal() {
    if (await this.modalInput.isVisible()) return;
    await this.createButton.waitFor({ state: "visible", timeout: af400Data.timeouts.pageLoad });
    await this.createButton.click();
    if (!(await this.modalInput.isVisible())) {
      await this.createButton.click();
    }
    await this.modalInput.waitFor({ state: "visible", timeout: af400Data.timeouts.modal });
  }

  async closeModal() {
    if ((await this.alertDialog.count()) > 0 && (await this.alertDialog.first().isVisible())) {
      await this.alertDialogConfirmBtn.first().click().catch(() => {});
      await this.alertDialog.first().waitFor({ state: "hidden", timeout: af400Data.timeouts.modal }).catch(() => {});
    }
    if ((await this.modal.count()) > 0 && (await this.modal.isVisible())) {
      if ((await this.modalCloseBtn.count()) > 0 && (await this.modalCloseBtn.first().isVisible())) {
        await this.modalCloseBtn.first().click({ timeout: af400Data.timeouts.modal }).catch(() => {});
      } else {
        await this.page.keyboard.press("Escape");
      }
      if ((await this.alertDialog.count()) > 0 && (await this.alertDialog.first().isVisible())) {
        await this.alertDialogConfirmBtn.first().click().catch(() => {});
        await this.alertDialog.first().waitFor({ state: "hidden", timeout: af400Data.timeouts.modal }).catch(() => {});
      }
      await this.modal.waitFor({ state: "hidden", timeout: af400Data.timeouts.modal }).catch(() => {});
    }
  }

  async scrollListToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}

export { AF400Page as AF400CategoryPage, AF400Page as AF400CategoryManagePage };
