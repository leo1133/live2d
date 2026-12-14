import { af100Data } from "../../test-data/gift/af100Data.js";
import {
  SidebarComponent,
  BreadcrumbComponent,
  DataTableComponent,
  PaginationComponent,
  ConfirmModalComponent,
  DropdownComponent,
  SearchFilterBarComponent,
} from "../../components/index.js";

/**
 * Page Object Model cho màn hình AF100 — Gift List (ギフト一覧)
 * Tuân thủ Guardrail #9: Zero raw selectors, Zero magic indexes, Parameterized locators.
 */
export class AF100Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.searchFilterBarComponent = new SearchFilterBarComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.tableComponent = new DataTableComponent(page, af100Data.selectors.columns);
    this.paginationComponent = new PaginationComponent(page);
    this.confirmModalComponent = new ConfirmModalComponent(page);
    this.sidebarMenu = page.locator(af100Data.selectors.sidebarMenu);
    this.breadcrumb = page.locator(af100Data.selectors.breadcrumb);
    this.breadcrumbHome = page.locator(af100Data.selectors.breadcrumbHome).first();
    this.searchInput = page
      .getByPlaceholder(af100Data.placeholders.searchInput)
      .or(page.locator(af100Data.selectors.searchInput));
    this.clearSearchIcon = page.locator(af100Data.selectors.clearSearchIcon);
    this.categoryDropdown = page.locator(af100Data.selectors.categoryDropdown);
    this.statusDropdown = page.locator(af100Data.selectors.statusDropdown);
    this.animationTypeDropdown = page.locator(af100Data.selectors.animationTypeDropdown);
    this.comboboxes = page.locator(af100Data.selectors.comboboxes);
    this.dropdownOptions = page.locator(af100Data.selectors.dropdownOptions);
    this.searchButton = page.getByRole("button", { name: af100Data.labels.btnSearch, exact: true });
    this.clearButton = page.getByRole("button", { name: af100Data.labels.btnClear, exact: true });
    this.createButton = page
      .getByRole("button", { name: af100Data.labels.btnCreate, exact: true })
      .or(page.getByRole("link", { name: af100Data.labels.btnCreate, exact: true }));
    this.table = page.locator(af100Data.selectors.dataTable);
    this.tableRows = this.table.locator(af100Data.selectors.tableRows);
    this.deleteModal = page.locator(af100Data.selectors.deleteModal);
    this.emptyStateText = page
      .getByText(af100Data.labels.emptyState)
      .or(page.locator(af100Data.selectors.emptyState));
    this.paginationContainer = page.locator(af100Data.selectors.paginationContainer);
    this.paginationPrevBtn = page.getByRole("button", { name: af100Data.labels.paginationPrev });
    this.paginationNextBtn = page.getByRole("button", { name: af100Data.labels.paginationNext });
    this.paginationFirstBtn = page.getByRole("button", { name: af100Data.labels.paginationFirst, exact: true });
    this.paginationLastBtn = page.getByRole("button", { name: af100Data.labels.paginationLast, exact: true });
    this.modalCancelBtn = page.getByRole("button", { name: af100Data.labels.modalCancel });
    this.permissionErrorText = page.getByText(af100Data.labels.errorPermission);
    this.serverErrorText = page.getByText(af100Data.labels.errorServer);
  }

  getSidebarMenu(menuName = af100Data.labels.sidebarParent) {
    return this.sidebarComponent.getParentMenu(menuName);
  }

  getTableHeader(headerText) {
    return this.tableComponent.getHeader(headerText);
  }

  getTableCell(rowIndex, columnName) {
    return this.tableComponent.getCell(rowIndex, columnName);
  }

  getRowEditButton(rowIndex = 0) {
    return this.tableRows.nth(rowIndex).locator(af100Data.selectors.editButton).first();
  }

  getRowDeleteButton(rowIndex = 0) {
    return this.tableRows.nth(rowIndex).locator(af100Data.selectors.deleteButton).first();
  }

  getPageNumberButton(pageNumber) {
    return this.paginationComponent.getPageButton(pageNumber);
  }

  async goto(params = {}) {
    const url = af100Data.routes.buildGiftListQuery(params);
    await this.page.goto(url, { waitUntil: "domcontentloaded", timeout: af100Data.timeouts.pageLoad });
  }

  async ensureOnCleanListPage() {
    const currentUrl = this.page.url();
    if (!currentUrl.endsWith(af100Data.routes.giftList)) {
      await this.goto();
    }
    await this.table.waitFor({ state: "visible", timeout: af100Data.timeouts.pageLoad });
  }

  async fillSearchKeyword(keyword) {
    await this.searchInput.fill(keyword);
  }

  async pressEnterInSearch() {
    await this.searchInput.press("Enter");
  }

  async clickSearch() {
    await this.searchButton.click();
  }

  async clickClear() {
    await this.clearButton.click();
  }

  async selectStatus(statusLabel) {
    const target = (await this.statusDropdown.count()) > 0
      ? this.statusDropdown
      : this.comboboxes.nth(af100Data.selectors.comboboxIndices.status);
    await target.click();
    await this.page.getByRole("option", { name: statusLabel, exact: true }).click();
  }

  async selectCategory(categoryLabel) {
    const target = (await this.categoryDropdown.count()) > 0
      ? this.categoryDropdown
      : this.comboboxes.first();
    await target.click();
    await this.page.getByRole("option", { name: String(categoryLabel), exact: true }).click();
  }

  async selectAnimationType(animationLabel) {
    const target = (await this.animationTypeDropdown.count()) > 0
      ? this.animationTypeDropdown
      : this.comboboxes.last();
    await target.click();
    await this.page.getByRole("option", { name: animationLabel, exact: true }).click();
  }

  async closeOpenDropdown() {
    await this.page.keyboard.press("Escape");
  }

  async clickPriceSortHeader() {
    await this.getTableHeader(af100Data.labels.priceHeader).click();
  }

  async getRowCellText(rowIndex, columnName) {
    const cell = this.getTableCell(rowIndex, columnName);
    if ((await cell.count()) === 0) return "";
    return (await cell.innerText()).trim();
  }

  async clickCreate() {
    await this.createButton.click();
  }
}

export { AF100Page as AF100GiftListPage };
