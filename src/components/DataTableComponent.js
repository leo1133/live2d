import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho bảng dữ liệu (DataTable)
 * Hỗ trợ ánh xạ cột ngữ nghĩa qua `columnsMap` (Zero Magic Index).
 */
export class DataTableComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {Record<string, number>} [columnsMap={}] - Ánh xạ tên cột -> index (VD: { id: 0, name: 1 })
   * @param {import('@playwright/test').Locator} [scope] - Phạm vi chứa table (mặc định cả page)
   */
  constructor(page, columnsMap = {}, scope = null) {
    this.page = page;
    this.columnsMap = columnsMap;
    const root = scope || page;
    const s = commonComponentData.dataTable.selectors;

    this.table = root.locator(s.table).first();
    this.headers = this.table.locator(s.headers);
    this.rows = this.table.locator(s.rows);
    this.emptyState = root
      .locator(s.emptyState)
      .or(root.getByText(commonComponentData.dataTable.emptyText))
      .first();
  }

  /** @param {string} headerText */
  getHeader(headerText) {
    return this.headers.filter({ hasText: headerText }).first();
  }

  /**
   * Lấy ô theo số dòng & tên cột ngữ nghĩa (Zero Magic Index)
   * @param {number} rowIndex
   * @param {string} columnName
   */
  getCell(rowIndex, columnName) {
    const colIndex = this.columnsMap[columnName];
    if (colIndex === undefined) {
      throw new Error(`[DataTableComponent] Column "${columnName}" chưa được khai báo trong columnsMap.`);
    }
    return this.rows.nth(rowIndex).locator(commonComponentData.dataTable.selectors.cell).nth(colIndex);
  }

  /** @param {string} headerText */
  async sortBy(headerText) {
    const header = this.getHeader(headerText);
    await header.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    await header.click();
  }

  async getRowCount() {
    return this.rows.count();
  }

  async isEmptyStateVisible() {
    return this.emptyState.isVisible();
  }
}
