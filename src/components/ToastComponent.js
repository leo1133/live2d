import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho Toast / Notification & Error Alert
 * Dùng chung để kiểm tra thông báo chuẩn (CMMSG1, CMMSG8, CMMSG13, MSG247...).
 */
export class ToastComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = commonComponentData.toast.selectors;

    this.toast = page.locator(s.container).first();
    this.errorAlert = page.locator(s.errorAlert).first();
  }

  async waitForToast() {
    await this.toast.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
  }

  async waitForToastHidden() {
    await this.toast.waitFor({ state: "hidden", timeout: commonComponentData.timeouts.visibility });
  }

  async getToastText() {
    await this.waitForToast();
    return (await this.toast.textContent())?.trim() || "";
  }

  async getErrorText() {
    await this.errorAlert.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    return (await this.errorAlert.textContent())?.trim() || "";
  }

  async isErrorVisible() {
    return this.errorAlert.isVisible();
  }
}
