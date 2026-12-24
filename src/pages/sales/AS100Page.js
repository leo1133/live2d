import { as100Data } from "../../test-data/sales/as100Data.js";
import {
  SidebarComponent,
  BreadcrumbComponent,
  DataTableComponent,
  PaginationComponent,
  ToastComponent,
  DatePickerComponent,
  DropdownComponent,
  SearchFilterBarComponent,
  CsvExportComponent,
} from "../../components/index.js";

/**
 * Page Object Model cho màn hình AS100 (Sales Analysis Dashboard) & Modal AS101
 * Sử dụng Composition với các Reusable Components trong src/components/.
 */
export class AS100Page {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = as100Data.selectors;
    const l = as100Data.labels;

    // Composed Reusable Components
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.searchFilterBarComponent = new SearchFilterBarComponent(page);
    this.csvExportComponent = new CsvExportComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.tableComponent = new DataTableComponent(page, s.columns);
    this.paginationComponent = new PaginationComponent(page);
    this.toastComponent = new ToastComponent(page);
    this.datePickerComponent = new DatePickerComponent(page);

    // Backward-compatible locator aliases delegating to Components
    this.sidebar = this.sidebarComponent.container;
    this.breadcrumb = this.breadcrumbComponent.container;
    this.table = this.tableComponent.table;
    this.tableHeaders = this.tableComponent.headers;
    this.tableRows = this.tableComponent.rows;
    this.emptyState = this.tableComponent.emptyState;
    this.pagination = this.paginationComponent.container;
    this.toastMessage = this.toastComponent.toast;
    this.errorAlert = this.toastComponent.errorAlert;

    // AS100-specific locators
    this.batchTimestamp = page.locator(s.batchTimestamp).first();
    this.userKeywordInput = page.locator(s.userKeywordInput).first();
    this.streamerKeywordInput = page.locator(s.streamerKeywordInput).first();
    this.startDateInput = page.locator(s.startDateInput).first();
    this.endDateInput = page.locator(s.endDateInput).first();

    const comboboxes = page.locator(s.comboboxes);
    this.categorySelect = comboboxes.nth(s.comboboxIndices.category);
    this.serviceSelect = comboboxes.nth(s.comboboxIndices.service);
    this.streamTypeSelect = comboboxes.nth(s.comboboxIndices.streamType);
    this.currencySelect = comboboxes.nth(s.comboboxIndices.currency);

    this.searchButton = page.getByRole("button", { name: l.btnSearch, exact: true }).first();
    this.clearButton = page.getByRole("button", { name: l.btnClear, exact: true }).first();
    this.bulkStoreFeeButton = page.getByRole("button", { name: l.btnBulkStoreFee, exact: true });
    this.csvExportButton = page.getByRole("button", { name: l.btnCsvExport, exact: true });

    this.overallSection = page.locator(s.overallSection).first();
    this.periodSection = page.locator(s.periodSection).first();

    // Modal AS101
    this.modalAs101 = page.locator(s.modalAs101).first();
    this.modalStartDateTime = page.locator(s.modalStartDateTime).first();
    this.modalEndDateTime = page.locator(s.modalEndDateTime).first();
    this.modalPlatformSelect = page.locator(s.modalPlatformSelect).first();
    this.modalTableRows = page.locator(s.modalTableRows);
    this.modalSelectAllCheckbox = page.locator(s.modalSelectAllCheckbox).first();
    this.modalRateInput = page.locator(s.modalRateInput).first();
    this.modalSearchButton = this.modalAs101.getByRole("button", { name: l.btnSearch, exact: true });
    this.modalClearButton = this.modalAs101.getByRole("button", { name: l.btnClear, exact: true });
    this.modalUpdateButton = this.modalAs101.getByRole("button", { name: l.btnUpdate, exact: true });
    this.modalCancelButton = this.modalAs101.getByRole("button", { name: l.btnCancel, exact: true });
  }

  async selectService(label) {
    await this.serviceSelect.click();
    await this.page.getByRole("option", { name: label, exact: true }).first().click();
  }

  getPresetButton(presetLabel) {
    return this.page.getByRole("button", { name: presetLabel, exact: true });
  }

  getTableHeader(headerText) {
    return this.tableComponent.getHeader(headerText);
  }

  getTableCell(rowIndex, columnName) {
    return this.tableComponent.getCell(rowIndex, columnName);
  }

  getStoreFeeInput(platform) {
    return this.page.locator(as100Data.selectors.storeFeeInput(platform)).first();
  }

  getStoreFeeUpdateButton(platform) {
    return this.page.locator(as100Data.selectors.storeFeeSubmit(platform)).first();
  }

  getModalRowCheckbox(rowIndex) {
    return this.modalTableRows.nth(rowIndex).locator(as100Data.selectors.modalRowCheckbox).first();
  }

  getPageButton(pageNumber) {
    return this.paginationComponent.getPageButton(pageNumber);
  }

  async goto(queryParams = {}) {
    const url = as100Data.routes.buildDashboardQuery(queryParams);
    await this.page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: as100Data.timeouts.pageLoad,
    });
  }

  async searchAndWaitResponse() {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes(as100Data.endpoints.dashboard) && res.request().method() === "GET",
      { timeout: as100Data.timeouts.apiResponse }
    );
    await this.searchButton.click();
    return responsePromise;
  }

  async clearFilters() {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes(as100Data.endpoints.dashboard) && res.request().method() === "GET",
      { timeout: as100Data.timeouts.apiResponse }
    );
    await this.clearButton.click();
    return responsePromise;
  }

  async openModalAs101() {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes(as100Data.endpoints.storeTransactions) && res.request().method() === "GET",
      { timeout: as100Data.timeouts.apiResponse }
    );
    await this.bulkStoreFeeButton.click();
    await this.modalAs101.waitFor({ state: "visible", timeout: as100Data.timeouts.pageLoad });
    return responsePromise;
  }

  async updateStoreFee(platform, rate) {
    const input = this.getStoreFeeInput(platform);
    await input.fill(String(rate));
    await this.getStoreFeeUpdateButton(platform).click();
  }
}
