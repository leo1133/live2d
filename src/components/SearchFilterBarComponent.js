import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho thanh Search & Filter Bar (CMR02)
 */
export class SearchFilterBarComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope]
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    const s = commonComponentData.searchFilterBar.selectors;

    this.searchInput = root.locator(s.searchInput).first();
    this.clearIcon = root.locator(s.clearIcon).first();
    this.searchButton = root.locator(s.searchButton).first();
    this.clearButton = root.locator(s.clearButton).first();
  }

  /** @param {string} keyword */
  async fillKeyword(keyword) {
    await this.searchInput.fill(keyword);
  }

  async clickSearch() {
    await this.searchButton.click();
  }

  /** @param {string} endpointSubstring */
  async searchAndWaitResponse(endpointSubstring) {
    const resPromise = this.page.waitForResponse(
      (res) => res.url().includes(endpointSubstring) && res.request().method() === "GET",
      { timeout: commonComponentData.timeouts.navigation }
    );
    await this.searchButton.click();
    return resPromise;
  }

  async clickClear() {
    await this.clearButton.click();
  }

  async submitWithEnter() {
    await this.searchInput.press("Enter");
  }
}
