import { expect } from "@playwright/test";
import {
  getToday,
  generateRandomNumber,
  generateRandomString,
} from "../../utils/helpers.js";

/**
 * Dữ liệu ma trận kiểm thử Backend API cho màn hình AD303 (GET /agency/{agency_id}/revenue/ & CRUD reward & PDF)
 * Bao phủ 76 Viewpoints từ thư viện API_controls/API_Viewpoint.md và Rule 03
 * Áp dụng kỹ thuật Data-Driven Testing qua file CSV (src/test-data/csv/agencyRevenue.csv)
 */

export const apiAd303Data = {
  defaultAgencyId: 1,
  defaultRewardId: 1,
  csvPath: "src/test-data/csv/agencyRevenue.csv",

  buildValidRewardPayload: (overrides = {}) => ({
    reward_month: getToday("YYYY/MM/DD").slice(0, 7),
    amount: generateRandomNumber(10000, 999999),
    status: 1,
    note: `Reward_${generateRandomString(6)}`,
    ...overrides,
  }),

  successRevenueSchema: {
    cash_balance: expect.any(Number),
    available_points: expect.any(Number),
    familia_points: expect.any(Number),
    gift_points: expect.any(Number),
    rewards: expect.any(Array),
    transactions: expect.any(Array),
  },
};
