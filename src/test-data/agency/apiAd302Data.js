import { expect } from "@playwright/test";

/**
 * Dữ liệu ma trận kiểm thử Backend API cho màn hình AD302 (GET /agency/list/{agency_id} & POST /agency/{agency_id}/user/{user_id})
 * Bao phủ 100 Viewpoints từ thư viện API_controls/API_Viewpoint.md và Rule 03
 * Áp dụng kỹ thuật Data-Driven Testing qua file CSV (src/test-data/csv/agencyLiverList.csv)
 */

export const apiAd302Data = {
  defaultAgencyId: 1,
  csvPath: "src/test-data/csv/agencyLiverList.csv",

  successListSchema: {
    items: expect.any(Array),
    total_count: expect.any(Number),
    page: expect.any(Number),
    items_per_page: expect.any(Number),
  },
};
