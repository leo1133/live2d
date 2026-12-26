import {
  SidebarComponent,
  BreadcrumbComponent,
  DataTableComponent,
  PaginationComponent,
  DropdownComponent,
  SearchFilterBarComponent,
} from "../../components/index.js";
import { aq100Data, gachaData } from "../../test-data/gacha/aq100Data.js";
import { ENDPOINTS } from "../../config/endpoint.js";

export class AQ100Page {
  constructor(page) {
    this.page = page;
    this.sidebarComponent = new SidebarComponent(page);
    this.dropdownComponent = new DropdownComponent(page);
    this.searchFilterBarComponent = new SearchFilterBarComponent(page);
    this.breadcrumbComponent = new BreadcrumbComponent(page);
    this.tableComponent = new DataTableComponent(page);
    this.paginationComponent = new PaginationComponent(page);

    this.gachaListLink = page.getByRole("link", {
      name: gachaData.labels.gachaListLink,
      exact: true,
    });
    this.toggleSidebarButton = page.getByRole("button", {
      name: gachaData.labels.toggleSidebar,
      exact: true,
    });
    this.breadcrumbNav = page.getByRole("navigation", {
      name: gachaData.labels.breadcrumbNav,
    });
    this.breadcrumbHome = page.getByRole("link", {
      name: gachaData.labels.homeBreadcrumb,
      exact: true,
    });

    this.pageHeading = page.getByRole("heading", {
      name: gachaData.labels.pageHeading,
      exact: true,
    });

    this.searchInput = page.getByPlaceholder(gachaData.labels.modelNameInput);
    this.statusFilterDropdown = page.locator(gachaData.selectors.statusDropdown).first();
    this.searchButton = page.getByRole("button", {
      name: gachaData.labels.searchButton,
      exact: true,
    });
    this.clearButton = page.getByRole("button", {
      name: gachaData.labels.clearButton,
      exact: true,
    });

    this.dataTable = page.getByRole("table");
    this.tableRows = this.dataTable
      .locator(gachaData.selectors.tableRows)
      .filter({ hasNotText: gachaData.labels.noDataMessage });
    this.columnStatus = page.getByRole("columnheader", {
      name: gachaData.labels.statusColumn,
      exact: true,
    });

    this.paginationSummary = page.getByText(
      gachaData.pagination.summaryLocatorRegex,
    );
    this.paginationFirstPageButton = page.getByRole("button", {
      name: gachaData.pagination.firstPage,
    });
    this.paginationPrevPageButton = page.getByRole("button", {
      name: gachaData.pagination.prevPage,
    });
    this.paginationNextPageButton = page.getByRole("button", {
      name: gachaData.pagination.nextPage,
    });
    this.paginationLastPageButton = page.getByRole("button", {
      name: gachaData.pagination.lastPage,
    });
  }

  async navigateToGachaList() {
    if (this.page.url().includes(gachaData.url)) {
      return;
    }

    await this.toggleSidebarButton.waitFor({ state: "visible" });

    if (!(await this.gachaListLink.isVisible())) {
      await this.toggleSidebarButton.click();
    }

    await Promise.all([
      this.page.waitForURL(`**${gachaData.url}**`, {
        waitUntil: "domcontentloaded",
      }),
      this.gachaListLink.click(),
    ]);

    await this.page
      .getByText(gachaData.labels.loadingMessage)
      .waitFor({ state: "detached", timeout: gachaData.timeouts.loadingDetach })
      .catch(() => {});
    await this.searchInput.waitFor({ state: "visible" });
  }

  async toggleSidebar() {
    await this.toggleSidebarButton.click();
  }

  async clickBreadcrumbHome() {
    await this.breadcrumbHome.click();
  }

  async searchModel(modelName) {
    await this.searchInput.fill(modelName);
    await Promise.all([
      this.page
        .waitForResponse((r) => r.url().includes(ENDPOINTS.GACHA.GET_LIST), {
          timeout: gachaData.timeouts.apiResponse,
        })
        .catch(() => null),
      this.searchButton.click(),
    ]);
  }

  async clearFilters() {
    try {
      await this.page
        .getByText(gachaData.labels.loadingMessage)
        .waitFor({ state: "detached", timeout: gachaData.timeouts.clearLoadingDetach })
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
        if (req.url().includes(ENDPOINTS.GACHA.GET_LIST)) {
          requestPromise = req.response();
        }
      };
      this.page.on("request", onRequest);

      await this.clearButton.click();
      await this.page.waitForTimeout(gachaData.timeouts.shortTick);
      this.page.off("request", onRequest);

      if (requestPromise) {
        await requestPromise;
      }
    } catch {
      await this.searchInput.fill("").catch(() => {});
    }
  }

  /**
   * Lấy nội dung text của ô tại (rowIndex, colIndex)
   * @param {number} rowIndex
   * @param {number} colIndex
   * @returns {Promise<string>}
   */
  async getCellText(rowIndex, colIndex) {
    if ((await this.tableRows.count()) <= rowIndex) return "";
    const row = this.tableRows.nth(rowIndex);
    const cell = row.locator(gachaData.selectors.tableCell).nth(colIndex);
    if ((await cell.count()) === 0) return "";
    return (await cell.innerText()).trim();
  }

  /**
   * Parse chuỗi tóm tắt phân trang thành { totalRecords, startRecord, endRecord }
   * @returns {Promise<{ totalRecords: number, startRecord: number, endRecord: number } | null>}
   */
  async parsePaginationSummary() {
    const summaryText = await this.paginationSummary.innerText();
    const match = summaryText.match(gachaData.pagination.summaryRegex);
    if (!match) return null;
    const toInt = (val) => parseInt(val.replace(/,/g, ""), 10);
    const [, total, start, end] = match;
    return {
      totalRecords: toInt(total),
      startRecord: toInt(start),
      endRecord: toInt(end),
    };
  }
}

export { AQ100Page as AQ100GachaListPage, AQ100Page as GachaPage };
