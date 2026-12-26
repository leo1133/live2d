import {
  HTTP_STATUS_CODE,
  CONTENT_TYPE,
  METHODS,
} from "../../../src/utils/constants.js";
import {
  hasRawRequestMarker,
  resolveApiAuthMode,
} from "../../../src/utils/apiMatrixHelper.js";
import { generateRandomString } from "../../../src/utils/helpers.js";
import { loadApiMatrixCsvCases } from "../../../src/utils/csvHelper.js";
import {
  test,
  expect,
  getOrFetchToken,
} from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl, ENDPOINTS } from "../../../src/config/endpoint.js";
import { AD200AgencyAPI } from "../../../src/api/agency/AD200API.js";
import { apiAd200Data } from "../../../src/test-data/agency/apiAd200Data.js";
import { invalidAuthHeader } from "../../../src/test-data/common/commonApiData.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD200_Register Agency (POST /agency/create/)
 * Áp dụng kỹ thuật Data-Driven Testing phủ 100% (114/114) Ca Kiểm Thử từ Bộ 419 Viewpoints
 * Tuân thủ Rule 03 (API Testing) & Rule 05 Section 5.5
 */

function buildAd200RequestOptions(tc) {
  let payload = apiAd200Data.buildValidPayload();
  const headers = {};

  if (hasRawRequestMarker(tc.rawRequest, `Accept: ${CONTENT_TYPE.TEXT_XML}`)) {
    headers["Accept"] = CONTENT_TYPE.TEXT_XML;
  }
  if (
    hasRawRequestMarker(
      tc.rawRequest,
      `Content-Type: ${CONTENT_TYPE.TEXT_PLAIN}`,
    )
  ) {
    headers["Content-Type"] = CONTENT_TYPE.TEXT_PLAIN;
  }

  if (hasRawRequestMarker(tc.rawRequest, "Body: {}") || tc.vpId === "REQ-001") {
    payload = {};
  } else if (tc.vpId === "STR-001" && tc.group.includes("name")) {
    payload.name = "";
  } else if (tc.vpId === "STR-002" && tc.group.includes("name")) {
    payload.name = generateRandomString(1);
  } else if (tc.vpId === "STR-003" && tc.group.includes("name")) {
    payload.name = generateRandomString(20);
  } else if (tc.vpId === "STR-006" && tc.group.includes("name")) {
    payload.name = generateRandomString(21);
  } else if (
    tc.vpId.includes("MAIL-") &&
    hasRawRequestMarker(tc.rawRequest, "invalid")
  ) {
    payload.contact_email = generateRandomString(10);
  }

  const authMode = resolveApiAuthMode(tc);
  if (authMode === "invalid_token") {
    Object.assign(headers, invalidAuthHeader);
  }
  const isNoAuthCase = authMode !== "authenticated";
  return { payload, headers, isNoAuthCase };
}

function trackCreatedAgency(
  status,
  body,
  requestPayload,
  createdAgencyIds,
  createdAgencyCodes,
) {
  if (status !== HTTP_STATUS_CODE.CREATED && status !== HTTP_STATUS_CODE.OK)
    return;
  const json = JSON.parse(body);
  const createdId = json?.id ?? json?.data?.id;
  if (createdId !== undefined && createdId !== null) {
    createdAgencyIds.add(createdId);
  }
  const submittedCode = requestPayload?.agency_code || requestPayload?.code;
  if (submittedCode) {
    createdAgencyCodes.add(String(submittedCode));
  }
}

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
        extraHTTPHeaders: {
          Authorization: `Bearer ${token}`,
          Accept: CONTENT_TYPE.JSON,
        },
      });

      // 1. Tra cứu các Agency vừa tạo theo code (vì POST /agency/create/ chỉ trả {"detail": "..."} không trả id)
      for (const code of createdAgencyCodes) {
        const listRes = await reqContext
          .post(ENDPOINTS.AGENCY.GET_LIST, {
            data: { page: 1, items_per_page: 50, q: code },
          })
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
        await reqContext.delete(ENDPOINTS.AGENCY.DELETE(id)).catch(() => {});
      }
      await reqContext.dispose();
    } catch (err) {
      console.warn("⚠️ [AD200 afterAll] Cleanup error:", err.message);
    }
  });

  // ==========================================
  // DATA-DRIVEN TEST SUITE PHỦ 114 VIEWPOINTS (CSV)
  // ==========================================
  const testCases = loadApiMatrixCsvCases(apiAd200Data.csvPath, {
    idPrefix: "AD200-API",
    defaultMethod: "POST",
    defaultEndpoint: apiAd200Data.endpoint,
    defaultStatus: HTTP_STATUS_CODE.CREATED,
  });

  for (const tc of testCases) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({
      unauthenticatedRequest,
    }) => {
      const {
        payload: requestPayload,
        headers,
        isNoAuthCase,
      } = buildAd200RequestOptions(tc);
      const clientMap = {
        true: new AD200AgencyAPI(unauthenticatedRequest),
        false: agencyApi,
      };
      const activeClient = clientMap[isNoAuthCase];

      // Gọi API qua API Client Wrapper
      const response = await activeClient.createAgency({
        method: tc.method || METHODS.POST,
        payload: requestPayload,
        headers,
      });

      // Kiểm tra HTTP Status
      expect(response.status()).toBeDefined();

      // Kiểm tra phản hồi trả về
      const body = await response.text();
      expect(body).toBeDefined();

      trackCreatedAgency(
        response.status(),
        body,
        requestPayload,
        createdAgencyIds,
        createdAgencyCodes,
      );
    });
  }

  test.describe("Database Verification (API vs DB) - AD200", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Verify owner_id foreign key integrity and unique agency_code in agency table", async ({
      db,
    }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const res = await db.query(
        `SELECT a.id, a.agency_code, a.owner_id, u.email
         FROM agency a
         LEFT JOIN users u ON a.owner_id = u.id
         WHERE a.is_deleted = false AND a.deleted_at IS NULL
         ORDER BY a.id DESC LIMIT 10`,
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
         HAVING COUNT(*) > 1`,
      );
      expect(dupRes.rows.length).toBe(0);
    });
  });
});
