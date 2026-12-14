import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho Dropdown / Combobox (CMR08 & CMR13)
 */
export class DropdownComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = commonComponentData.dropdown.selectors;
    this.listbox = page.locator(s.listbox).first();
    this.options = page.locator(s.option);
  }

  /**
   * Chọn option theo label (hỗ trợ cả native <select> và custom [role="combobox"])
   * @param {import('@playwright/test').Locator} triggerLocator
   * @param {string} label
   */
  async selectByLabel(triggerLocator, label) {
    const tag = await triggerLocator.evaluate((el) => el.tagName.toLowerCase());
    if (tag === "select") {
      await triggerLocator.selectOption({ label });
      return;
    }
    await triggerLocator.click();
    const opt = this.page.getByRole("option", { name: label, exact: true }).first();
    await opt.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await opt.click();
  }

  /** @param {import('@playwright/test').Locator} triggerLocator */
  async getOptionLabels(triggerLocator) {
    await triggerLocator.click();
    await this.options.first().waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    return (await this.options.allTextContents()).map((t) => t.trim());
  }

  /** @param {import('@playwright/test').Locator} triggerLocator */
  async isDisabled(triggerLocator) {
    return triggerLocator.isDisabled();
  }

  async closeByClickOutside() {
    await this.page.keyboard.press("Escape");
  }
}
