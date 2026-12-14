import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho File Upload (Ảnh, Audio BGM, Karaoke, 3D Model)
 */
export class FileUploadComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope]
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    const s = commonComponentData.fileUpload.selectors;

    this.fileInput = root.locator(s.fileInput).first();
    this.previewImage = root.locator(s.previewImage).first();
    this.removeButton = root.locator(s.removeButton).first();
  }

  /**
   * Upload file từ đường dẫn local hoặc buffer object ({ name, mimeType, buffer })
   * @param {string | { name: string, mimeType: string, buffer: Buffer }} fileInput
   */
  async uploadFile(fileInput) {
    await this.fileInput.setInputFiles(fileInput);
  }

  async clearFile() {
    if (await this.removeButton.isVisible()) {
      await this.removeButton.click();
    } else {
      await this.fileInput.setInputFiles([]);
    }
  }

  async isPreviewVisible() {
    return this.previewImage.isVisible();
  }
}
