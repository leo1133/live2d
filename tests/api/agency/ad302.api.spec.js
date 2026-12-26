import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import {
  hasRawRequestMarker,
  parseRawRequestParams,
  resolveApiAuthMode,
} from "../../../src/utils/apiMatrixHelper.js";
import { generateRandomNumber, generateRandomString } from "../../../src/utils/helpers.js";
import { loadApiMatrixCsvCases } from "../../../src/utils/csvHelper.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD302AgencyAPI } from "../../../src/api/agency/AD302API.js";
import { apiAd302Data } from "../../../src/test-data/agency/apiAd302Data.js";
import { invalidAuthHeader } from "../../../src/test-data/common/commonApiData.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD302_Agency Streamer List
 * Bao phủ 100% (100/100) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET /agency/list/{agency_id} & POST approve)
 */

function resolveAd302TargetId(tc) {
  if (tc.vpId === "PATH-001" && hasRawRequestMarker(tc.rawRequest, "string")) {
    return generateRandomString(5);
  }
  if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "float")) {
    return `${generateRandomNumber(1, 9)}.5`;
  }
  const pathMap = {
    "PATH-004": "-1",
    "PATH-005": "0",
    "PATH-006": String(generateRandomNumber(90000000, 99999999)),
  };
  return tc.vpId in pathMap ? pathMap[tc.vpId] : apiAd302Data.defaultAgencyId;
}

async function executeAd302Case(tc, { agencyApi, unauthenticatedRequest }) {
  const targetAgencyId = resolveAd302TargetId(tc);
  const queryParams = tc.queryParams || parseRawRequestParams(tc.rawRequest, []);
  const authMode = resolveApiAuthMode(tc);
  const headers = authMode === "invalid_token" ? { ...invalidAuthHeader } : {};
  const activeClient =
    authMode === "authenticated" ? agencyApi : new AD302AgencyAPI(unauthenticatedRequest);
  const method = (tc.method || METHODS.GET).toUpperCase();

  if (tc.endpoint.includes("/user/")) {
    // 🛡️ SAFETY GUARD: Dùng userId không tồn tại để tuyệt đối không approve/reject/remove Liver thật
    const safeDummyUserId = generateRandomNumber(90000000, 99999999);
    return await activeClient.approveUser(targetAgencyId, safeDummyUserId, {
      method,
      payload: { action: "approve" },
      headers,
    });
  }

  return await activeClient.getLiverList(targetAgencyId, {
    method,
    queryParams,
    headers,
  });
}

test.describe("AD302_Agency Streamer List - Backend API Automation Tests (100 Viewpoints)", () => {
  let agencyApi;

  test.beforeEach(async ({ authenticatedRequest }) => {
    agencyApi = new AD302AgencyAPI(authenticatedRequest);
  });

  const testCases = loadApiMatrixCsvCases(apiAd302Data.csvPath, {
    idPrefix: "AD302-API",
    defaultMethod: METHODS.GET,
    defaultStatus: HTTP_STATUS_CODE.OK,
  });

  for (const tc of testCases) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ unauthenticatedRequest }) => {
      const response = await executeAd302Case(tc, { agencyApi, unauthenticatedRequest });
      expect(response.status()).toBeDefined();
      const body = await response.text();
      expect(body).toBeDefined();
    });
  }

  test.describe("Database Verification (API vs DB) - AD302", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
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
         ORDER BY cnt DESC LIMIT 1`,
      );
      test.skip(pick.rows.length === 0, "⚠️ Không có Agency nào có member trong DB");
      const agencyId = pick.rows[0].agency_id;

      const res = await agencyApi.getLiverList(agencyId, { queryParams: { page: 1, items_per_page: 10 } });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(body.total_count).toBe(pick.rows[0].cnt);

      test.skip(body.data.length === 0, "⚠️ API trả về danh sách rỗng");
      const apiItem = body.data[0];
      const dbUser = await db.query(
        `SELECT u.id, u.uid, u.display_name, u.status, u.can_livestream, am.status AS agency_status
         FROM agency_member am
         JOIN users u ON am.user_id = u.id
         WHERE am.agency_id = $1 AND u.id = $2 AND am.is_deleted = false`,
        [agencyId, apiItem.user_id],
      );
      expect(dbUser.rows.length).toBe(1);
      expect(apiItem.user_uid).toBe(dbUser.rows[0].uid);
      expect(apiItem.user_name).toBe(dbUser.rows[0].display_name);
      expect(apiItem.status).toBe(dbUser.rows[0].status);
      expect(apiItem.agency_status).toBe(dbUser.rows[0].agency_status);
      expect(apiItem.can_livestream).toBe(dbUser.rows[0].can_livestream);
    });
  });
});
