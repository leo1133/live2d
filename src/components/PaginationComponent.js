import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho thanh Phân trang (Pagination - CMR23)
 * Dùng chung cho mọi màn hình danh sách (AD100, AE100, AF100, AQ100, AS100...).
 */
export class PaginationComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope] - Phạm vi chứa pagination (mặc định là cả page)
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    const s = commonComponentData.pagination.selectors;

    this.container = root.locator(s.container).first();
    this.prevButton = this.container.locator(s.prevButton).first();
    this.nextButton = this.container.locator(s.nextButton).first();
    this.firstButton = this.container.locator(s.firstButton).first();
    this.lastButton = this.container.locator(s.lastButton).first();
    this.activePageButton = this.container.locator(s.activePage).first();
  }

  /** @param {number | string} pageNumber */
  getPageButton(pageNumber) {
    return this.container.getByRole("button", { name: String(pageNumber), exact: true });
  }

  async goToPage(pageNumber) {
    const btn = this.getPageButton(pageNumber);
    await btn.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await btn.click();
  }

  async clickNext() {
    await this.nextButton.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await this.nextButton.click();
  }

  async clickPrev() {
    await this.prevButton.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await this.prevButton.click();
  }

  async clickFirst() {
    await this.firstButton.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await this.firstButton.click();
  }

  async clickLast() {
    await this.lastButton.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await this.lastButton.click();
  }

  async isVisible() {
    return this.container.isVisible();
  }

  async isPrevDisabled() {
    return this.prevButton.isDisabled();
  }

  async isNextDisabled() {
    return this.nextButton.isDisabled();
  }
}
