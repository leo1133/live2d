import { expect } from "@playwright/test";
import { ENDPOINTS } from "../../config/endpoint.js";
import {
  generateRandomString,
  generateRandomNumber,
  generateRandomEmail,
} from "../../utils/helpers.js";

/**
 * Dữ liệu ma trận kiểm thử Backend API cho màn hình AD200 (POST /agency/create/)
 * Bao phủ 114 Viewpoints từ thư viện API_controls/API_Viewpoint.md và Rule 03
 * Áp dụng kỹ thuật Data-Driven Testing qua file CSV (src/test-data/csv/createAgency.csv)
 */

export const apiAd200Data = {
  endpoint: ENDPOINTS.AGENCY.CREATE,
  csvPath: "src/test-data/csv/createAgency.csv",

  buildValidPayload: (overrides = {}) => {
    const uniqueCode = `ag${Date.now().toString().slice(-6)}${generateRandomString(4, true).toLowerCase()}`;
    const s3BaseUrl =
      process.env.S3_BUCKET_URL ||
      "https://surreal-bucket.s3.ap-northeast-1.amazonaws.com";
    return {
      name: `Agency_${generateRandomString(6, true)}`,
      code: uniqueCode,
      image_name: `logo_${uniqueCode}.png`,
      image_path: `${s3BaseUrl}/agency/logo_${uniqueCode}.png`,
      contact_name: `Contact_${generateRandomString(5)}`,
      contact_phone: `090${generateRandomNumber(10000000, 99999999)}`,
      contact_email: generateRandomEmail(true),
      ...overrides,
    };
  },

  successSchema: {
    id: expect.any(Number),
    code: expect.any(String),
    name: expect.any(String),
    contact_name: expect.any(String),
    contact_phone: expect.any(String),
    contact_email: expect.any(String),
  },
};
