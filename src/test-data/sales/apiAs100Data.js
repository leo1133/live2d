import { ENDPOINTS } from "../../config/endpoint.js";
import { CONTENT_TYPE } from "../../utils/constants.js";
import { generateRandomString, getToday } from "../../utils/helpers.js";
import { testTokens } from "../common/commonApiData.js";

/**
 * Backend API Test Data & DDT Matrices cho AS100 — Sales Analysis Dashboard (6 APIs)
 */
export const apiAs100Data = {
  endpoints: {
    dashboard: ENDPOINTS.SALES_DASHBOARD.GET_DASHBOARD,
    storeFees: ENDPOINTS.SALES_DASHBOARD.GET_STORE_FEES,
    storeFeeByPlatform: ENDPOINTS.SALES_DASHBOARD.UPDATE_STORE_FEE,
    storeTransactions: ENDPOINTS.SALES_DASHBOARD.GET_STORE_TRANSACTIONS,
    bulkUpdateStoreFees: ENDPOINTS.SALES_DASHBOARD.BULK_UPDATE_STORE_FEES,
    exportCsv: ENDPOINTS.SALES_DASHBOARD.EXPORT_CSV,
  },

  // API Auth, Enum & Store Fee Negative DDT
  apiAuthNegativeMatrix: [
    { tcId: "AS100-API-01", desc: "Không kèm Header", headers: {} },
    { tcId: "AS100-API-02", desc: "Thiếu Authorization", headers: { Accept: CONTENT_TYPE.JSON } },
    { tcId: "AS100-API-03", desc: "Token sai định dạng JWT", headers: { Authorization: `Bearer ${testTokens.invalidToken}` } },
    { tcId: "AS100-API-04", desc: "Token hết hạn", headers: { Authorization: `Bearer ${testTokens.expiredToken}` } },
    { tcId: "AS100-API-05", desc: "Token bị sửa chữ ký", headers: { Authorization: `Bearer ${testTokens.nonAdminToken}` } },
  ],

  apiInvalidParamMatrix: [
    { tcId: "AS100-API-23A", desc: "streamer_category = 0", params: { streamer_category: 0 } },
    { tcId: "AS100-API-23B", desc: "streamer_category = 99", params: { streamer_category: 99 } },
    { tcId: "AS100-API-25A", desc: "service_type = 0", params: { service_type: 0 } },
    { tcId: "AS100-API-25B", desc: "service_type = 20", params: { service_type: 20 } },
    { tcId: "AS100-API-33A", desc: "sort_by không hợp lệ", params: { sort_by: `col_${generateRandomString(6)}` } },
    { tcId: "AS100-API-33B", desc: "sort_order không hợp lệ", params: { sort_order: generateRandomString(6) } },
    { tcId: "AS100-API-35A", desc: "page = 0", params: { page: 0 } },
    { tcId: "AS100-API-35B", desc: "items_per_page = 101", params: { items_per_page: 101 } },
    { tcId: "AS100-API-15A", desc: "start_date không tồn tại", params: { start_date: `${new Date().getFullYear()}-02-31` } },
    { tcId: "AS100-API-15B", desc: "end_date sai format", params: { end_date: getToday("YYYY/MM/DD") } },
  ],

  apiStoreFeeBoundaryValidMatrix: [
    { tcId: "AS100-API-39A", platform: "GMO", rate: 0 },
    { tcId: "AS100-API-39B", platform: "GMO", rate: 0.000001 },
    { tcId: "AS100-API-39C", platform: "GMO", rate: 30.123456 },
    { tcId: "AS100-API-39D", platform: "GMO", rate: 100 },
  ],

  apiStoreFeeNegativeMatrix: [
    { tcId: "AS100-API-40", platform: "APPLE", payload: { rate: -0.01 }, desc: "rate âm (-0.01)" },
    { tcId: "AS100-API-41", platform: "GOOGLE", payload: { rate: 100.000001 }, desc: "rate > 100" },
    { tcId: "AS100-API-42", platform: "APPLE", payload: { rate: 10.1234567 }, desc: "rate > 6 chữ số thập phân" },
    { tcId: "AS100-API-43A", platform: "APPLE", payload: { rate: null }, desc: "rate = null" },
    { tcId: "AS100-API-43B", platform: "APPLE", payload: {}, desc: "thiếu field rate" },
    { tcId: "AS100-API-43C", platform: "APPLE", payload: { rate: generateRandomString(5) }, desc: "rate dạng chuỗi" },
    { tcId: "AS100-API-44", platform: generateRandomString(6).toUpperCase(), payload: { rate: 10 }, desc: "platform không tồn tại" },
  ],
};
