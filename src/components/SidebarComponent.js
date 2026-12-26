import { menuData } from "../test-data/common/menuData.js";

/**
 * Reusable Component Object Model cho thanh điều hướng Sidebar (Menu)
 * Tuân thủ Guardrail #9:
 * - Zero raw selectors inline (toàn bộ selector tĩnh lấy từ menuData.selectors).
 * - Parameterized Locators cho mọi menu cha/con (mở rộng màn hình mới chỉ cần thêm vào menuData.MENU_ITEMS).
 * - Tuyệt đối không chứa câu lệnh expect() bên trong Component.
 */
export class SidebarComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.container = page.locator(menuData.selectors.sidebarContainer).first();
    this.collapseToggleButton = page.locator(menuData.selectors.collapseToggle).first();
    this.logoutButton = page.locator(menuData.selectors.logoutButton).first();
  }

  /**
   * Locator động cho Menu cha (Accordion / Top-level item)
   * @param {string} parentName
   */
  getParentMenu(parentName) {
    return this.container
      .getByRole("button", { name: parentName, exact: true })
      .or(this.container.getByRole("link", { name: parentName, exact: true }))
      .first();
  }

  /**
   * Locator động cho Menu con (Submenu item)
   * @param {string} label
   */
  getSubMenu(label) {
    return this.container
      .getByRole("link", { name: label, exact: true })
      .or(this.container.getByRole("button", { name: label, exact: true }))
      .first();
  }

  /**
   * Kiểm tra Menu cha đã được mở rộng (expanded) hay chưa
   * @param {string} parentName
   * @returns {Promise<boolean>}
   */
  async isParentExpanded(parentName) {
    const parentLocator = this.getParentMenu(parentName);
    const ariaExpanded = await parentLocator.getAttribute("aria-expanded");
    const dataState = await parentLocator.getAttribute("data-state");
    return ariaExpanded === "true" || dataState === "open";
  }

  /**
   * Mở rộng Menu cha nếu đang đóng
   * @param {string} parentName
   */
  async expandParentMenu(parentName) {
    if (!parentName) return;
    const parentLocator = this.getParentMenu(parentName);
    await parentLocator.waitFor({
      state: "visible",
      timeout: menuData.timeouts.visibility,
    });

    const expanded = await this.isParentExpanded(parentName);
    if (!expanded) {
      await parentLocator.click();
      if (!(await this.isParentExpanded(parentName))) {
        await this.page.waitForTimeout(menuData.timeouts.uiSettle);
        await parentLocator.click();
      }
    }
  }

  /**
   * Điều hướng tới một màn hình thông qua Sidebar Menu
   * @param {string | null} parentName - Tên menu cha (truyền null nếu là menu cấp 1)
   * @param {string} subMenuLabel - Tên mục menu cần click
   */
  async navigateTo(parentName, subMenuLabel) {
    if (parentName) {
      await this.expandParentMenu(parentName);
    }

    const targetItem = this.getSubMenu(subMenuLabel);
    await targetItem.waitFor({
      state: "visible",
      timeout: menuData.timeouts.visibility,
    });
    await targetItem.click();
    await this.page.waitForLoadState("domcontentloaded", {
      timeout: menuData.timeouts.navigation,
    });
  }

  /**
   * Kiểm tra một mục menu có đang hiển thị hay không (phục vụ kiểm thử RBAC)
   * @param {string} label
   * @returns {Promise<boolean>}
   */
  async isMenuVisible(label) {
    return this.getSubMenu(label).isVisible();
  }

  /**
   * Kiểm tra một mục menu có đang ở trạng thái active hay không
   * @param {string} label
   * @returns {Promise<boolean>}
   */
  async isMenuActive(label) {
    const item = this.getSubMenu(label);
    const ariaCurrent = await item.getAttribute("aria-current");
    const dataActive = await item.getAttribute("data-active");
    const className = (await item.getAttribute("class")) || "";
    return (
      ariaCurrent === "page" ||
      dataActive === "true" ||
      /\bactive\b/.test(className)
    );
  }

  /**
   * Thu gọn / mở rộng thanh Sidebar
   */
  async toggleCollapse() {
    await this.collapseToggleButton.waitFor({
      state: "visible",
      timeout: menuData.timeouts.visibility,
    });
    await this.collapseToggleButton.click();
  }

  /**
   * Đăng xuất từ Sidebar
   */
  async logout() {
    await this.logoutButton.waitFor({
      state: "visible",
      timeout: menuData.timeouts.visibility,
    });
    await this.logoutButton.click();
  }
}
