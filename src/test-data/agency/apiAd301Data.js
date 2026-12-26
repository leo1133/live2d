import { expect } from "@playwright/test";
import {
  generateRandomString,
  generateRandomNumber,
} from "../../utils/helpers.js";

/**
 * Dữ liệu ma trận kiểm thử Backend API cho màn hình AD301 (GET/PATCH/DELETE /agency/{agency_id}/)
 * Bao phủ 91 Viewpoints từ thư viện API_controls/API_Viewpoint.md và Rule 03
 * Áp dụng kỹ thuật Data-Driven Testing qua file CSV (src/test-data/csv/agencyDetail.csv)
 */

export const apiAd301Data = {
  defaultAgencyId: 1,
  csvPath: "src/test-data/csv/agencyDetail.csv",

  buildValidPatchPayload: (overrides = {}) => ({
    name: `AgencyUpdated_${generateRandomString(5, true)}`,
    contact_name: `Contact_${generateRandomString(5)}`,
    contact_phone: `090${generateRandomNumber(10000000, 99999999)}`,
    ...overrides,
  }),

  successDetailSchema: {
    id: expect.any(Number),
    name: expect.any(String),
    code: expect.any(String),
    contact_name: expect.any(String),
    contact_phone: expect.any(String),
    contact_email: expect.any(String),
    status: expect.any(Number),
  },
};
