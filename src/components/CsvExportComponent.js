import fs from "fs";
import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho tính năng Xuất file CSV (AS100, AL600, AE*)
 */
export class CsvExportComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope]
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    this.exportButton = root.locator(commonComponentData.csvExport.selectors.exportButton).first();
  }

  /**
   * Click Export CSV, chờ file tải về và trả về tên file + nội dung text
   * @returns {Promise<{ filename: string, content: string, hasUtf8Bom: boolean, headerLine: string }>}
   */
  async downloadAndRead() {
    const downloadPromise = this.page.waitForEvent("download", {
      timeout: commonComponentData.timeouts.navigation,
    });
    await this.exportButton.click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const rawBuffer = fs.readFileSync(filePath);
    const hasUtf8Bom = rawBuffer.length >= 3 && rawBuffer[0] === 0xef && rawBuffer[1] === 0xbb && rawBuffer[2] === 0xbf;
    const content = rawBuffer.toString("utf-8").replace(/^\uFEFF/, "");
    const headerLine = content.split(/\r?\n/)[0] || "";
    return {
      filename: download.suggestedFilename(),
      content,
      hasUtf8Bom,
      headerLine,
    };
  }
}
