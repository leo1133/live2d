import { commonComponentData } from "../test-data/common/commonComponentData.js";

/**
 * Reusable Component Object Model cho HTML5 Video / Audio Player (AG200/AG500 Livestream Archive, AJ BGM, AL Karaoke)
 */
export class MediaPlayerComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [scope]
   */
  constructor(page, scope = null) {
    this.page = page;
    const root = scope || page;
    const s = commonComponentData.mediaPlayer.selectors;

    this.mediaElement = root.locator(s.media).first();
    this.playButton = root.locator(s.playButton).first();
    this.pauseButton = root.locator(s.pauseButton).first();
  }

  /**
   * Trích xuất trạng thái HTML5 Media để assert mà không cần kiểm tra bằng mắt
   * @returns {Promise<{ readyState: number, duration: number, paused: boolean, hasError: boolean }>}
   */
  async getPlaybackState() {
    await this.mediaElement.waitFor({ state: "visible", timeout: commonComponentData.timeouts.visibility });
    return this.mediaElement.evaluate((el) => ({
      readyState: el.readyState,
      duration: Number.isFinite(el.duration) ? el.duration : 0,
      paused: el.paused,
      hasError: el.error !== null,
    }));
  }

  async play() {
    if (await this.playButton.isVisible()) {
      await this.playButton.click();
    } else {
      await this.mediaElement.evaluate((el) => el.play());
    }
  }

  async pause() {
    if (await this.pauseButton.isVisible()) {
      await this.pauseButton.click();
    } else {
      await this.mediaElement.evaluate((el) => el.pause());
    }
  }
}
