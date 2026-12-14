import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho Confirm / Delete Modal Dialog
 * Dùng chung cho các thao tác xác nhận xóa, cập nhật, hủy trên Admin CMS.
 */
export class ConfirmModalComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = commonComponentData.confirmModal.selectors;

    this.dialog = page.locator(s.dialog).first();
    this.confirmButton = this.dialog.locator(s.confirmButton).first();
    this.cancelButton = this.dialog.locator(s.cancelButton).first();
    this.closeButton = this.dialog.locator(s.closeButton).first();
  }

  async waitForVisible() {
    await this.dialog.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
  }

  async waitForHidden() {
    await this.dialog.waitFor({ state: "hidden", timeout: commonComponentData.timeouts.visibility });
  }

  async confirm() {
    await this.waitForVisible();
    await this.confirmButton.click();
  }

  async cancel() {
    await this.waitForVisible();
    await this.cancelButton.click();
  }

  async close() {
    await this.waitForVisible();
    await this.closeButton.click();
  }

  async getText() {
    await this.waitForVisible();
    return (await this.dialog.textContent())?.trim() || "";
  }
}
