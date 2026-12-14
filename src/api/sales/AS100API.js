import { ENDPOINTS } from "../../config/endpoint.js";

/**
 * API Object Model cho 6 endpoints của màn hình AS100 & Modal AS101
 * Swagger: /docs#/Sales Dashboard
 */
export class AS100API {
  /**
   * @param {import('../fixtures/baseTest.js').CustomApiClient | import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request;
  }

  /** API 1: GET /sales-dashboard */
  async getDashboard(params = {}, headers = {}) {
    return this.request.get(ENDPOINTS.SALES_DASHBOARD.GET_DASHBOARD, { params, headers });
  }

  /** API 2: GET /sales-dashboard/store-fees */
  async getStoreFees(headers = {}) {
    return this.request.get(ENDPOINTS.SALES_DASHBOARD.GET_STORE_FEES, { headers });
  }

  /** API 3: PUT /sales-dashboard/store-fees/{platform} */
  async updateStoreFee(platform, payload, headers = {}) {
    return this.request.put(ENDPOINTS.SALES_DASHBOARD.UPDATE_STORE_FEE(platform), {
      data: payload,
      headers,
    });
  }

  /** API 4: GET /sales-dashboard/store-transactions */
  async getStoreTransactions(params = {}, headers = {}) {
    return this.request.get(ENDPOINTS.SALES_DASHBOARD.GET_STORE_TRANSACTIONS, { params, headers });
  }

  /** API 5: PUT /sales-dashboard/store-transactions/fees */
  async bulkUpdateStoreTransactionsFees(payload, headers = {}) {
    return this.request.put(ENDPOINTS.SALES_DASHBOARD.BULK_UPDATE_STORE_FEES, {
      data: payload,
      headers,
    });
  }

  /** API 6: GET /sales-dashboard/export.csv */
  async exportCsv(params = {}, headers = {}) {
    return this.request.get(ENDPOINTS.SALES_DASHBOARD.EXPORT_CSV, { params, headers });
  }
}
