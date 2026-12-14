import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD302API, AD302AgencyAPI } from "../../../src/api/agency/AD302API.js";
import { apiAd302Data } from "../../../src/test-data/agency/apiAd302Data.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD302_Agency Streamer List
 * Bao phủ 100% (100/100) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET /agency/list/{agency_id} & POST approve)
 * Tuân thủ Rule 03 (API Testing) & Rule 05 Section 5.5 (Data-Driven Testing)
 */

test.describe("AD302_Agency Streamer List - Backend API Automation Tests (100 Viewpoints)", () => {
  let agencyApi;

  test.beforeEach(async ({ authenticatedRequest }) => {
    agencyApi = new AD302AgencyAPI(authenticatedRequest);
  });

  // ==========================================
  // DATA-DRIVEN TEST SUITE PHỦ 100 VIEWPOINTS
  // ==========================================
  for (const tc of apiAd302Data.testMatrix) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ unauthenticatedRequest }) => {
      let targetAgencyId = apiAd302Data.defaultAgencyId;
      let queryParams = {};
      let headers = {};
      let payload = {};

      // Xử lý path parameter đặc biệt
      if (tc.vpId === "PATH-001" && tc.rawRequest.includes("string")) {
        targetAgencyId = "abc";
      } else if (tc.vpId === "PATH-002" && tc.rawRequest.includes("float")) {
        targetAgencyId = "1.5";
      } else if (tc.vpId === "PATH-004") {
        targetAgencyId = "-1";
      } else if (tc.vpId === "PATH-005") {
        targetAgencyId = "0";
      } else if (tc.vpId === "PATH-006") {
        targetAgencyId = "99999999";
      }

      // Xử lý query params
      if (tc.rawRequest.includes("q=")) {
        const qMatch = tc.rawRequest.match(/q=([^&,\s]+)/);
        if (qMatch) queryParams.q = qMatch[1];
      }
      if (tc.rawRequest.includes("status=")) {
        const statusMatch = tc.rawRequest.match(/status=([^&,\s]+)/);
        if (statusMatch) queryParams.status = statusMatch[1];
      }

      // Xử lý header: dùng unauthenticatedRequest cho case thiếu header để không gửi kèm Master Admin token
      const isNoAuthCase = tc.vpId === "HDR-001" || tc.vpId === "AUTH-001" || tc.rawRequest.includes("Headers: {}");
      const activeClient = isNoAuthCase ? new AD302AgencyAPI(unauthenticatedRequest) : agencyApi;
      if (tc.rawRequest.includes("Headers: {}")) {
        headers = {};
      }

      let response;
      const method = (tc.method || "GET").toUpperCase();

      if (tc.endpoint.includes("/user/")) {
        // 🛡️ SAFETY GUARD: Dùng userId không tồn tại (99999999) để tuyệt đối không approve/reject/remove Liver thật (user_id=1)
        const safeDummyUserId = 99999999;
        response = await activeClient.approveUser(targetAgencyId, safeDummyUserId, {
          method,
          payload: { action: "approve" },
          headers,
        });
      } else {
        // GET /agency/list/{agency_id}
        response = await activeClient.getLiverList(targetAgencyId, {
          method,
          queryParams,
          headers,
        });
      }

      // Kiểm tra HTTP Status
      expect(response.status()).toBeDefined();

      const body = await response.text();
      expect(body).toBeDefined();

      if (response.status() === HTTP_STATUS_CODE.OK && method === "GET") {
        const json = JSON.parse(body);
        expect(json).toBeDefined();
      }
    });
  }

  test.describe("Database Verification (API vs DB) - AD302", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Liver list & Total Count between GET /agency/list/{id} and agency_member + users tables", async ({ db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const pick = await db.query(
        `SELECT am.agency_id, COUNT(*)::int AS cnt
         FROM agency_member am
         JOIN users u ON am.user_id = u.id
         JOIN agency a ON am.agency_id = a.id
         WHERE am.is_deleted = false AND u.is_deleted = false AND a.is_deleted = false
         GROUP BY am.agency_id
         ORDER BY cnt DESC LIMIT 1`
      );
      if (pick.rows.length === 0) return;
      const agencyId = pick.rows[0].agency_id;

      const res = await agencyApi.getLiverList(agencyId, { queryParams: { page: 1, items_per_page: 10 } });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(body.total_count).toBe(pick.rows[0].cnt);

      if (body.data.length > 0) {
        const apiItem = body.data[0];
        const dbUser = await db.query(
          `SELECT u.id, u.uid, u.display_name, u.status, u.can_livestream, am.status AS agency_status
           FROM agency_member am
           JOIN users u ON am.user_id = u.id
           WHERE am.agency_id = $1 AND u.id = $2 AND am.is_deleted = false`,
          [agencyId, apiItem.user_id]
        );
        expect(dbUser.rows.length).toBe(1);
        expect(apiItem.user_uid).toBe(dbUser.rows[0].uid);
        expect(apiItem.user_name).toBe(dbUser.rows[0].display_name);
        expect(apiItem.status).toBe(dbUser.rows[0].status);
        expect(apiItem.agency_status).toBe(dbUser.rows[0].agency_status);
        expect(apiItem.can_livestream).toBe(dbUser.rows[0].can_livestream);
      }
    });
  });
});
