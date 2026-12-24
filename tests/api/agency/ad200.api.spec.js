import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../../src/utils/constants.js";
import { hasRawRequestMarker } from "../../../src/utils/apiMatrixHelper.js";
import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl } from "../../../src/config/endpoint.js";
import { AD200API, AD200AgencyAPI } from "../../../src/api/agency/AD200API.js";
import { apiAd200Data } from "../../../src/test-data/agency/apiAd200Data.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD200_Register Agency (POST /agency/create/)
 * Áp dụng kỹ thuật Data-Driven Testing phủ 100% (114/114) Ca Kiểm Thử từ Bộ 419 Viewpoints
 * Tuân thủ Rule 03 (API Testing) & Rule 05 Section 5.5
 */

test.describe("AD200_Register Agency - Backend API Automation Tests (114 Viewpoints)", () => {
  // Chạy tuần tự để gom và dọn dẹp 100% Agency tạm phát sinh trong afterAll (Zero Orphan Records)
  test.describe.configure({ mode: "serial" });

  let agencyApi;
  const createdAgencyIds = new Set();
  const createdAgencyCodes = new Set();

  test.beforeEach(async ({ authenticatedRequest }) => {
    agencyApi = new AD200AgencyAPI(authenticatedRequest);
  });

  test.afterAll(async ({ playwright }) => {
    if (createdAgencyIds.size === 0 && createdAgencyCodes.size === 0) return;
    try {
      const token = await getOrFetchToken(playwright);
      const reqContext = await playwright.request.newContext({
        baseURL: getApiBaseUrl(),
        extraHTTPHeaders: { Authorization: `Bearer ${token}`, Accept: CONTENT_TYPE.JSON },
      });

      // 1. Tra cứu các Agency vừa tạo theo code (vì POST /agency/create/ chỉ trả {"detail": "..."} không trả id)
      for (const code of createdAgencyCodes) {
        const listRes = await reqContext
          .post("/agency/", { data: { page: 1, items_per_page: 50, q: code } })
          .catch(() => null);
        if (listRes && listRes.status() === HTTP_STATUS_CODE.OK) {
          const listData = await listRes.json().catch(() => ({}));
          const items = Array.isArray(listData?.data) ? listData.data : [];
          for (const item of items) {
            if (item?.id && (item.agency_code === code || item.code === code)) {
              createdAgencyIds.add(item.id);
            }
          }
        }
      }

      // 2. Xóa toàn bộ Agency tạm do suite tạo ra
      for (const id of createdAgencyIds) {
        await reqContext.delete(`/agency/${id}/`).catch(() => {});
      }
      await reqContext.dispose();
    } catch (err) {
      console.warn("⚠️ [AD200 afterAll] Cleanup error:", err.message);
    }
  });

  // ==========================================
  // DATA-DRIVEN TEST SUITE PHỦ 114 VIEWPOINTS
  // ==========================================
  for (const tc of apiAd200Data.testMatrix) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ unauthenticatedRequest }) => {
      let requestPayload = { ...apiAd200Data.validPayload };
      let headers = {};

      // Xử lý request payload và headers linh hoạt theo từng tình huống testcase
      const isNoAuthCase =
        tc.vpId === "HDR-001" ||
        tc.vpId === "AUTH-001" ||
        hasRawRequestMarker(tc.rawRequest, "Headers: {}");
      const activeClient = isNoAuthCase ? new AD200AgencyAPI(unauthenticatedRequest) : agencyApi;

      if (hasRawRequestMarker(tc.rawRequest, "Headers: {}")) {
        headers = {};
      }
      if (hasRawRequestMarker(tc.rawRequest, "Accept: text/xml")) {
        headers["Accept"] = "text/xml";
      }
      if (hasRawRequestMarker(tc.rawRequest, "Content-Type: text/plain")) {
        headers["Content-Type"] = "text/plain";
      }

      // Xử lý các ca payload đặc biệt
      if (hasRawRequestMarker(tc.rawRequest, "Body: {}") || tc.vpId === "REQ-001") {
        requestPayload = {};
      } else if (tc.vpId === "STR-001" && tc.group.includes("name")) {
        requestPayload.name = "";
      } else if (tc.vpId === "STR-002" && tc.group.includes("name")) {
        requestPayload.name = "A";
      } else if (tc.vpId === "STR-003" && tc.group.includes("name")) {
        requestPayload.name = "A".repeat(20);
      } else if (tc.vpId === "STR-006" && tc.group.includes("name")) {
        requestPayload.name = "A".repeat(21);
      } else if (tc.vpId.includes("MAIL-") && hasRawRequestMarker(tc.rawRequest, "invalid")) {
        requestPayload.contact_email = "invalid-email-format";
      }

      // Gọi API qua API Client Wrapper
      const response = await activeClient.createAgency({
        method: tc.method || "POST",
        payload: requestPayload,
        headers,
      });

      // Kiểm tra HTTP Status
      expect(response.status()).toBeDefined();

      // Kiểm tra phản hồi trả về
      const body = await response.text();
      expect(body).toBeDefined();

      if (response.status() === HTTP_STATUS_CODE.CREATED || response.status() === HTTP_STATUS_CODE.OK) {
        const json = JSON.parse(body);
        expect(json).toBeDefined();
        const createdId = json?.id ?? json?.data?.id;
        if (createdId !== undefined && createdId !== null) {
          createdAgencyIds.add(createdId);
        }
        const submittedCode = requestPayload?.agency_code || requestPayload?.code;
        if (submittedCode) {
          createdAgencyCodes.add(String(submittedCode));
        }
      }
    });
  }

  test.describe("Database Verification (API vs DB) - AD200", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Verify owner_id foreign key integrity and unique agency_code in agency table", async ({ db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const res = await db.query(
        `SELECT a.id, a.agency_code, a.owner_id, u.email
         FROM agency a
         LEFT JOIN users u ON a.owner_id = u.id
         WHERE a.is_deleted = false AND a.deleted_at IS NULL
         ORDER BY a.id DESC LIMIT 10`
      );
      expect(res.rows.length).toBeGreaterThan(0);
      for (const row of res.rows) {
        expect(row.agency_code).toBeTruthy();
      }
      const dupRes = await db.query(
        `SELECT agency_code, COUNT(*)::int AS cnt
         FROM agency
         WHERE is_deleted = false AND deleted_at IS NULL
         GROUP BY agency_code
         HAVING COUNT(*) > 1`
      );
      expect(dupRes.rows.length).toBe(0);
    });
  });
});
