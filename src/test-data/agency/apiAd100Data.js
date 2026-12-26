import { expect } from "@playwright/test";
import { ENDPOINTS } from "../../config/endpoint.js";
import { METHODS } from "../../utils/constants.js";
import { generateOtherMethodNotChoose } from "../../utils/helpers.js";
import { COMMON_PAGINATION } from "../common/commonMessages.js";
import {
  invalidAuthHeader,
  createHeaderAuthCases,
} from "../common/commonApiData.js";

/**
 * Ma trận kiểm thử Backend API cho màn hình AD100 (GET /agency/)
 * Áp dụng kỹ thuật Data-Driven Testing qua file CSV (src/test-data/csv/getListAgency.csv)
 */

export const apiAd100Data = {
  endpoint: ENDPOINTS.AGENCY.GET_LIST,
  csvPath: "src/test-data/csv/getListAgency.csv",
  defaultParams: {
    page: 1,
    items_per_page: COMMON_PAGINATION.defaultItemsPerPage,
  },

  invalidAuthHeader,

  invalidMethods: generateOtherMethodNotChoose(METHODS.POST).map(
    (method, idx) => ({
      id: `[AD100-API-${39 + idx}]`,
      method,
    }),
  ),

  headerAuthCases: createHeaderAuthCases("AD100-API"),

  // Schema kiểm tra cấu trúc phản hồi thành công (200 OK)
  successSchema: {
    data: expect.any(Array),
    total_count: expect.any(Number),
    page: expect.any(Number),
    items_per_page: expect.any(Number),
  },

  // Mẫu item Agency trong mảng items
  agencyItemSchema: {
    id: expect.any(Number),
    agency_code: expect.any(String),
    name: expect.any(String),
    contact_name: expect.any(String),
    status: expect.any(Number),
    created_at: expect.any(String),
    updated_at: expect.any(String),
  },
};
