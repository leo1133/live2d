import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho thanh Breadcrumb
 * Dùng chung cho toàn bộ màn hình Admin CMS.
 */
export class BreadcrumbComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = commonComponentData.breadcrumb.selectors;

    this.container = page.locator(s.container).first();
    this.homeLink = this.container.locator(s.homeLink).first();
  }

  /** @param {string} label */
  getCrumbLink(label) {
    return this.container.getByRole("link", { name: label, exact: true }).first();
  }

  async clickHome() {
    await this.homeLink.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await this.homeLink.click();
    await this.page.waitForLoadState("domcontentloaded", {
      timeout: commonComponentData.timeouts.navigation,
    });
  }

  /** @param {string} label */
  async clickCrumb(label) {
    const link = this.getCrumbLink(label);
    await link.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await link.click();
    await this.page.waitForLoadState("domcontentloaded", {
      timeout: commonComponentData.timeouts.navigation,
    });
  }

  async getText() {
    return (await this.container.textContent())?.trim() || "";
  }
}
