import {
  SidebarComponent,
  BreadcrumbComponent,
  DataTableComponent,
  PaginationComponent,
  SearchFilterBarComponent,
} from "../../components/index.js";
import { expect } from "@playwright/test";
import { ae100Data, userData } from "../../test-data/user/ae100Data.js";
import { ENDPOINTS } from "../../config/endpoint.js";

export class AE100Page {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.searchFilterBarComponent = new SearchFilterBarComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.tableComponent = new DataTableComponent(page);
    this.paginationComponent = new PaginationComponent(page);

    this.userLink = page.getByRole("link", {
      name: userData.labels.menuLink,
      exact: true,
    });

    this.breadcrumbNav = page.getByRole("navigation", {
      name: userData.labels.breadcrumbNav,
    });
    this.breadcrumbItems = this.breadcrumbNav.locator(
      userData.selectors.breadcrumbItem,
    );
    this.breadcrumbHomeLink = this.breadcrumbNav.getByRole("link", {
      name: userData.labels.homeBreadcrumb,
    });

    this.toggleSidebarButton = page.getByRole("button", {
      name: userData.labels.sidebarToggle,
    });
    this.breadcrumbCurrentPage = this.breadcrumbNav.locator(
      userData.selectors.breadcrumbCurrentPage,
    );

    this.pageHeading = page.getByRole("heading", {
      name: userData.labels.pageHeading,
    });

    this.searchInput = page
      .getByPlaceholder(userData.labels.searchInputPlaceholder)
      .first();
    this.statusFilterDropdown = page
      .locator(userData.selectors.combobox)
      .nth(userData.selectors.comboboxIndex.status);
    this.affiliationFilterDropdown = page
      .locator(userData.selectors.combobox)
      .nth(userData.selectors.comboboxIndex.affiliation);
    this.liverTypeFilterDropdown = page
      .locator(userData.selectors.combobox)
      .nth(userData.selectors.comboboxIndex.liverType);

    this.searchButton = page.getByRole("button", {
      name: userData.labels.searchButton,
      exact: true,
    });
    this.clearButton = page.getByRole("button", {
      name: userData.labels.clearButton,
      exact: true,
    });

    this.userTable = page.getByRole("table");
    this.tableRows = page.locator(userData.selectors.tableRows);

    this.paginationFirstPageButton = page.getByRole("button", {
      name: userData.pagination.firstPage,
    });
    this.paginationPrevPageButton = page.getByRole("button", {
      name: userData.pagination.prevPage,
    });
    this.paginationNextPageButton = page.getByRole("button", {
      name: userData.pagination.nextPage,
    });
    this.paginationLastPageButton = page.getByRole("button", {
      name: userData.pagination.lastPage,
    });
    this.paginationSummary = page.locator(
      userData.selectors.paginationSummary,
    );
  }

  /**
   * Click menu để chuyển đến trang Quản lý người dùng
   */
  async navigateToUser() {
    if (this.page.url().includes(userData.url)) {
      return;
    }

    await this.toggleSidebarButton.waitFor({ state: "visible" });

    if (!(await this.userLink.isVisible())) {
      await this.toggleSidebarButton.click();
    }

    await Promise.all([
      this.page.waitForURL(`**${userData.url}**`, {
        waitUntil: "domcontentloaded",
      }),
      this.userLink.click(),
    ]);

    await this.searchInput.waitFor({ state: "visible" });
  }

  /**
   * Click vào link Home trên Breadcrumb
   */
  async clickBreadcrumbHome() {
    await this.breadcrumbHomeLink.click();
  }

  /**
   * Click nút đóng/mở thanh Sidebar
   */
  async toggleSidebar() {
    await this.toggleSidebarButton.click();
  }

  /**
   * Tìm kiếm người dùng với các bộ lọc
   */
  async searchUsers({
    usernameOrId,
    statusOption,
    affiliationOption,
    liverTypeOption,
  } = {}) {
    if (usernameOrId !== undefined) {
      await this.searchInput.fill(usernameOrId);
    }
    if (statusOption) {
      await this.statusFilterDropdown.click();
      await this.page.getByRole("option", { name: statusOption }).click();
    }
    if (affiliationOption) {
      await this.affiliationFilterDropdown.click();
      await this.page.getByRole("option", { name: affiliationOption }).click();
    }
    if (liverTypeOption) {
      await this.liverTypeFilterDropdown.click();
      await this.page.getByRole("option", { name: liverTypeOption }).click();
    }
    const isSearchEnabled = await this.searchButton
      .isEnabled({ timeout: userData.timeouts.buttonCheck })
      .catch(() => false);
    if (isSearchEnabled) {
      await Promise.all([
        this.page
          .waitForResponse((r) => r.url().includes(ENDPOINTS.USER.GET_LIST), {
            timeout: userData.timeouts.apiResponse,
          })
          .catch(() => null),
        this.searchButton.click(),
      ]);
    }
  }

  /**
   * Xóa bộ lọc (Reset form)
   */
  async clearFilters() {
    try {
      await this.page
        .getByText(userData.labels.loadingMessage)
        .waitFor({ state: "detached", timeout: userData.timeouts.clearLoadingDetach })
        .catch(() => {});

      const isEnabled = await this.clearButton.isEnabled().catch(() => false);
      if (!isEnabled) {
        const searchVal = await this.searchInput.inputValue().catch(() => "");
        if (searchVal) {
          await this.searchInput.fill("").catch(() => {});
        }
        return;
      }

      let requestPromise = null;
      const onRequest = (req) => {
        if (req.url().includes(ENDPOINTS.USER.GET_LIST)) {
          requestPromise = req.response();
        }
      };
      this.page.on("request", onRequest);

      await this.clearButton.click();
      await this.page.waitForTimeout(userData.timeouts.shortTick);
      this.page.off("request", onRequest);

      if (requestPromise) {
        await requestPromise;
      }
    } catch {
      await this.searchInput.fill("").catch(() => {});
    }
  }
}

export { AE100Page as AE100UserListPage, AE100Page as UserPage };
