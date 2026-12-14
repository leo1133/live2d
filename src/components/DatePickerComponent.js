import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho DatePicker / Date Range (CMR14 & CMR38)
 */
export class DatePickerComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    const s = commonComponentData.datePicker.selectors;

    this.calendarPopup = page.locator(s.calendarPopup).first();
    this.prevMonthButton = this.calendarPopup.locator(s.prevMonthBtn).first();
    this.nextMonthButton = this.calendarPopup.locator(s.nextMonthBtn).first();
  }

  /**
   * Mở popup lịch từ input/button trigger
   * @param {import('@playwright/test').Locator} triggerLocator
   */
  async open(triggerLocator) {
    await triggerLocator.click();
    await this.calendarPopup.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
  }

  /**
   * Điền trực tiếp giá trị ngày vào input (khi input cho phép nhập)
   * @param {import('@playwright/test').Locator} inputLocator
   * @param {string} dateStr - Định dạng yyyy/mm/dd hoặc YYYY-MM-DD
   */
  async fillDate(inputLocator, dateStr) {
    await inputLocator.fill(dateStr);
  }

  /**
   * Điền khoảng ngày Start -> End
   * @param {import('@playwright/test').Locator} startInput
   * @param {import('@playwright/test').Locator} endInput
   * @param {string} startDate
   * @param {string} endDate
   */
  async fillRange(startInput, endInput, startDate, endDate) {
    await this.fillDate(startInput, startDate);
    await this.fillDate(endInput, endDate);
  }

  /** @param {number | string} day */
  getDayButton(day) {
    return this.calendarPopup.getByRole("button", { name: String(day), exact: true }).first();
  }

  /** @param {number | string} day */
  async selectDay(day) {
    await this.getDayButton(day).click();
  }

  /** @param {number | string} day */
  async isDayDisabled(day) {
    return this.getDayButton(day).isDisabled();
  }

  async closeWithEscape() {
    await this.page.keyboard.press("Escape");
  }
}
