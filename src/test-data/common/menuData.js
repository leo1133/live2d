/**
 * Dữ liệu tĩnh & cấu hình tập trung cho Sidebar Navigation (Menu) - Admin CMS
 * Tuân thủ Guardrail #9: Zero-Hardcode Selectors & Data-Driven Configuration.
 *
 * Chỉ liệt kê các màn hình đã có trong project live2d.
 * Khi phát triển thêm màn hình mới, chỉ cần thêm 1 object vào MENU_ITEMS.
 */

import { COMMON_LABELS } from "./commonMessages.js";
import { UI_ROUTES } from "../../config/endpoint.js";

export const menuData = {
  selectors: {
    sidebarContainer: 'aside, nav[aria-label="Sidebar"], [data-slot="sidebar"], [data-testid="sidebar"]',
    collapseToggle: `button[data-slot="sidebar-trigger"], button[aria-label="${COMMON_LABELS.toggleSidebar}"], [data-testid="sidebar-toggle"]`,
    activeItem: '[aria-current="page"], [data-active="true"], .active',
    expandedParent: '[aria-expanded="true"], [data-state="open"]',
    logoutButton: 'button:has-text("ログアウト"), button:has-text("Logout"), [data-testid="logout-btn"]',
  },

  timeouts: {
    navigation: 15000,
    visibility: 5000,
    uiSettle: 300,
  },

  /**
   * Danh sách các mục Menu tương ứng với các màn hình hiện có trong project live2d.
   */
  MENU_ITEMS: [
    // Agency Management (AD)
    {
      key: "AD100",
      group: "Agency",
      parent: "事務所管理",
      label: "事務所一覧",
      href: UI_ROUTES.AGENCY.LIST,
      urlPattern: /\/agencies$/,
      roles: ["SUPER_ADMIN"],
    },
    {
      key: "AD200",
      group: "Agency",
      parent: "事務所管理",
      label: "事務所登録",
      href: UI_ROUTES.AGENCY.CREATE,
      urlPattern: /\/agencies\/create/,
      roles: ["SUPER_ADMIN"],
    },

    // User Management (AE)
    {
      key: "AE100",
      group: "User",
      parent: null,
      label: "利用者管理",
      href: UI_ROUTES.USER.LIST,
      urlPattern: /\/users/,
      roles: ["SUPER_ADMIN"],
    },

    // Gift Management (AF)
    {
      key: "AF100",
      group: "Gift",
      parent: "ギフト管理",
      label: "ギフト一覧",
      href: UI_ROUTES.GIFT.LIST,
      urlPattern: /\/gifts(\?.*)?$/,
      roles: ["SUPER_ADMIN"],
    },
    {
      key: "AF200",
      group: "Gift",
      parent: "ギフト管理",
      label: "ギフト登録",
      href: UI_ROUTES.GIFT.CREATE,
      urlPattern: /\/gifts\/create/,
      roles: ["SUPER_ADMIN"],
    },
    {
      key: "AF400",
      group: "Gift",
      parent: "ギフト管理",
      label: "ギフトカテゴリ管理",
      href: UI_ROUTES.GIFT.CATEGORIES,
      urlPattern: /\/gifts\/categories/,
      roles: ["SUPER_ADMIN"],
    },

    // Gacha Management (AQ)
    {
      key: "AQ100",
      group: "Gacha",
      parent: null,
      label: "ガチャ一覧",
      href: UI_ROUTES.GACHA.AVATAR_LIST,
      urlPattern: /\/gachas\/avatar-list/,
      roles: ["SUPER_ADMIN"],
    },

    // Sales Analysis Dashboard (AS)
    {
      key: "AS100",
      group: "Sales",
      parent: "売上管理",
      label: "売上管理",
      href: UI_ROUTES.SALES_DASHBOARD.ANALYSIS,
      urlPattern: /\/sales\/analysis-dashboard/,
      roles: ["SUPER_ADMIN"],
    },
  ],
};
