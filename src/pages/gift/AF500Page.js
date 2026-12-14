import {
  SidebarComponent,
  DataTableComponent,
  DropdownComponent,
  SearchFilterBarComponent,
} from "../../components/index.js";
import { af500Data } from "../../test-data/gift/af500Data.js";

/**
 * Page Object Model cho AF500 — GIFT Animation Type (演出種類)
 */
export class AF500Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.searchFilterBarComponent = new SearchFilterBarComponent(page);
    this.tableComponent = new DataTableComponent(page);
    this.pageRoot = page.locator(af500Data.selectors.pageRoot).first();
    this.priceInput = page.locator(af500Data.selectors.priceInput);
    this.categoryDropdown = page.locator(af500Data.selectors.categoryDropdown);
    this.fileInputs = page.locator(af500Data.selectors.fileInputs);
    this.contentUpload = this.fileInputs.nth(af500Data.selectors.fileInputIndices.content);
    this.searchInput = page.locator(af500Data.selectors.searchInput);
    this.filterAnimationType = page.locator(af500Data.selectors.filterAnimationType);
    this.comboboxes = page.locator(af500Data.selectors.comboboxes);
    this.dropdownOptions = page.locator(af500Data.selectors.dropdownOptions);
    this.table = page.locator(af500Data.selectors.table);
    this.tableRows = this.table.locator(af500Data.selectors.tableRows);
    this.searchBtn = page.locator(af500Data.selectors.searchBtn);
    this.clearBtn = page.locator(af500Data.selectors.clearBtn);
  }

  getAnimationTypeRadio(val) {
    return this.page.locator(af500Data.selectors.animationTypeRadio(val));
  }

  getOptionByLabel(label) {
    return this.page.getByRole("option", { name: label, exact: true });
  }

  async gotoCreate() {
    await this.page.goto(af500Data.routes.giftCreate, {
      waitUntil: "load",
      timeout: af500Data.timeouts.pageLoad,
    });
    await this.getAnimationTypeRadio(af500Data.animationTypes.normal)
      .waitFor({ state: "visible", timeout: af500Data.timeouts.pageLoad })
      .catch(() => {});
  }

  async gotoDetail(id) {
    await this.page.goto(af500Data.routes.giftDetail(id), {
      waitUntil: "domcontentloaded",
      timeout: af500Data.timeouts.pageLoad,
    });
  }

  async gotoList() {
    await this.page.goto(af500Data.routes.giftList, {
      waitUntil: "domcontentloaded",
      timeout: af500Data.timeouts.pageLoad,
    });
    await this.table.waitFor({ state: "visible", timeout: af500Data.timeouts.pageLoad });
  }

  async selectListAnimationType(label) {
    const target = (await this.filterAnimationType.count()) > 0
      ? this.filterAnimationType
      : this.comboboxes.nth(af500Data.selectors.comboboxIndices.animationType);
    await target.click();
    await this.dropdownOptions.first().waitFor({ state: "visible", timeout: af500Data.timeouts.modal });
    await this.getOptionByLabel(label).click();
  }

  async selectListStatus(label) {
    await this.comboboxes.nth(af500Data.selectors.comboboxIndices.status).click();
    await this.dropdownOptions.first().waitFor({ state: "visible", timeout: af500Data.timeouts.modal });
    await this.getOptionByLabel(label).click();
  }

  async closeDropdown() {
    await this.page.keyboard.press("Escape");
  }
}

export { AF500Page as AF500AnimationTypePage };
