import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho Tab Navigation (Detail multi-tab screens: AD301-303, AE200-800, AP100-400)
 */
export class TabBarComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope]
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    const s = commonComponentData.tabBar.selectors;

    this.tabList = root.locator(s.tabList).first();
    this.tabs = this.tabList.locator(s.tab);
  }

  /** @param {string} tabName */
  getTab(tabName) {
    return this.tabList.getByRole("tab", { name: tabName, exact: true }).first();
  }

  /** @param {string} tabName */
  async selectTab(tabName) {
    const tab = this.getTab(tabName);
    await tab.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await tab.click();
  }

  /** @param {string} tabName */
  async isTabActive(tabName) {
    const tab = this.getTab(tabName);
    const selected = await tab.getAttribute("aria-selected");
    const state = await tab.getAttribute("data-state");
    return selected === "true" || state === "active";
  }
}
