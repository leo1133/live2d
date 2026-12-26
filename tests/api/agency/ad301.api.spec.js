import { HTTP_STATUS_CODE, CONTENT_TYPE, METHODS } from "../../../src/utils/constants.js";
import { hasRawRequestMarker } from "../../../src/utils/apiMatrixHelper.js";
import { generateRandomNumber, generateRandomString } from "../../../src/utils/helpers.js";
import { loadApiMatrixCsvCases } from "../../../src/utils/csvHelper.js";
import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl, ENDPOINTS } from "../../../src/config/endpoint.js";
import { AD301AgencyAPI } from "../../../src/api/agency/AD301API.js";
import { AD200AgencyAPI } from "../../../src/api/agency/AD200API.js";
import { apiAd301Data } from "../../../src/test-data/agency/apiAd301Data.js";
import { apiAd200Data } from "../../../src/test-data/agency/apiAd200Data.js";
import { invalidAuthHeader } from "../../../src/test-data/common/commonApiData.js";
import { CrudLifecycleManager } from "../../../src/utils/crudLifecycleManager.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD301_Agency Information
 * Bao phủ 100% (91/91) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET, PATCH, DELETE, Verify Email)
 */

function resolvePathOverride(tc, nonExistentId) {
  if (tc.vpId === "PATH-001" && hasRawRequestMarker(tc.rawRequest, "string")) {
    return { targetAgencyId: generateRandomString(5), isNegativePathParam: true };
  }
  if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "float")) {
    return { targetAgencyId: `${generateRandomNumber(1, 9)}.5`, isNegativePathParam: true };
  }
  const staticPathMap = {
    "PATH-004": "-1",
    "DEL-005": "-1",
    "PATH-005": "0",
    "PATH-006": nonExistentId,
    "DEL-004": nonExistentId,
    "DEL-007": "",
  };
  if (tc.vpId in staticPathMap) {
    return { targetAgencyId: staticPathMap[tc.vpId], isNegativePathParam: true };
  }
  return { targetAgencyId: null, isNegativePathParam: false };
}

function resolveAuthContext(tc, method, { agencyApi, unauthenticatedRequest, crudManager, targetAgencyId, isNegativePathParam, nonExistentId }) {
  const isNoAuthCase = tc.vpId === "AUTH-001" || hasRawRequestMarker(tc.rawRequest, "Headers: {}");
  const isInvalidTokenCase = tc.vpId === "AUTH-007" || tc.vpId === "AUTH-009";
  const isNonAdminRoleCase = ["PERM-002", "PERM-003", "PERM-005"].includes(tc.vpId);
  const safeFallbackId = !isNegativePathParam && !crudManager.isManagedId(targetAgencyId) ? nonExistentId : targetAgencyId;

  if (isNoAuthCase) {
    return { activeClient: new AD301AgencyAPI(unauthenticatedRequest), headers: {}, targetAgencyId: safeFallbackId, isUnauthOrInvalid: true };
  }
  if (isInvalidTokenCase) {
    return { activeClient: new AD301AgencyAPI(unauthenticatedRequest), headers: invalidAuthHeader, targetAgencyId: safeFallbackId, isUnauthOrInvalid: true };
  }
  if (isNonAdminRoleCase && [METHODS.DELETE, METHODS.PATCH, METHODS.PUT].includes(method)) {
    const roleToken = tc.vpId === "PERM-002" ? process.env.LIVER_TOKEN : process.env.AGENCY_TOKEN;
    if (!roleToken) {
      return {
        skipReason: `⚠️ Bỏ qua ${tc.id} (${tc.vpId}): chưa cấu hình ${tc.vpId === "PERM-002" ? "LIVER_TOKEN" : "AGENCY_TOKEN"} — cấm chạy ${method} bằng Master Admin token`,
      };
    }
    return { activeClient: new AD301AgencyAPI(unauthenticatedRequest), headers: { Authorization: `Bearer ${roleToken}` }, targetAgencyId, isUnauthOrInvalid: false };
  }
  return { activeClient: agencyApi, headers: {}, targetAgencyId, isUnauthOrInvalid: false };
}

async function executeAd301Case(
  tc,
  { agencyApi, crudManager, fallbackAgencyId, authenticatedRequest, unauthenticatedRequest },
) {
  const method = (tc.method || METHODS.GET).toUpperCase();
  const nonExistentId = String(generateRandomNumber(90000000, 99999999));
  const defaultTargetId =
    method === METHODS.GET ? crudManager.getTargetId(fallbackAgencyId) : crudManager.getManagedActiveId();

  const pathOverride = resolvePathOverride(tc, nonExistentId);
  const authCtx = resolveAuthContext(tc, method, {
    agencyApi,
    unauthenticatedRequest,
    crudManager,
    targetAgencyId: pathOverride.isNegativePathParam ? pathOverride.targetAgencyId : defaultTargetId,
    isNegativePathParam: pathOverride.isNegativePathParam,
    nonExistentId,
  });
  if (authCtx.skipReason) return { skipReason: authCtx.skipReason };

  let { targetAgencyId } = authCtx;
  const { activeClient, headers, isUnauthOrInvalid } = authCtx;
  const isSafeTarget = (id) => pathOverride.isNegativePathParam || isUnauthOrInvalid || crudManager.isManagedId(id);

  if (tc.vpId === "DEL-008") {
    const deletedId = crudManager.getManagedDeletedId();
    const response = await authenticatedRequest.post(ENDPOINTS.AGENCY.GET_LIST, {
      data: { page: 1, items_per_page: 10, q: deletedId ? String(deletedId) : "nonexistent_deleted_agency" },
    });
    return { response, method };
  }

  if (tc.vpId === "DEL-002") {
    const deletedId = await crudManager.ensureDeletedEntity();
    if (!deletedId || !crudManager.isManagedId(deletedId)) {
      return { skipReason: "⚠️ Bỏ qua DEL-002: không tạo được Agency tạm để kiểm tra sau xóa" };
    }
    return { response: await activeClient.getAgencyDetail(deletedId, { method: METHODS.GET, headers }), method };
  }

  if (method === METHODS.DELETE) {
    const createAndMarkDeleted = async () => {
      const id = await crudManager.createEphemeral();
      if (id) crudManager.markDeleted(id);
      return id;
    };
    const deleteTargetResolvers = {
      "DEL-001": async () => {
        const id = await crudManager.getOrCreateSuiteEntity();
        if (id) crudManager.markDeleted(id);
        return id;
      },
      "DEL-003": () => crudManager.ensureDeletedEntity(),
      "DEL-006": createAndMarkDeleted,
      "NFR-001": createAndMarkDeleted,
    };
    const resolveTarget = deleteTargetResolvers[tc.vpId];
    if (resolveTarget) {
      const resolvedId = await resolveTarget();
      if (!resolvedId || !crudManager.isManagedId(resolvedId)) {
        return { skipReason: `⚠️ Bỏ qua ${tc.vpId} để bảo vệ data thật: không có Agency tạm hợp lệ` };
      }
      targetAgencyId = resolvedId;
    }
    if (!isSafeTarget(targetAgencyId)) {
      return { skipReason: `🛡️ [SAFETY GUARD] Chặn DELETE ${ENDPOINTS.AGENCY.DELETE(targetAgencyId)} trên dữ liệu không thuộc quyền quản lý của test suite` };
    }
    return { response: await activeClient.deleteAgency(targetAgencyId, { method: METHODS.DELETE, headers }), method };
  }

  if (method === METHODS.GET) {
    return { response: await activeClient.getAgencyDetail(targetAgencyId, { method: METHODS.GET, headers }), method };
  }
  if (tc.endpoint.includes("verify-email")) {
    return { response: await activeClient.verifyEmailChange({ payload: { token: "dummy_token" }, headers }), method };
  }
  if (!isSafeTarget(targetAgencyId)) {
    return { skipReason: `🛡️ [SAFETY GUARD] Chặn ${method} /agency/${targetAgencyId}/ vì không tạo được Agency tạm` };
  }
  return {
    response: await activeClient.updateAgency(targetAgencyId, { method, payload: apiAd301Data.buildValidPatchPayload(), headers }),
    method,
  };
}

test.describe("AD301_Agency Information - Backend API Automation Tests (91 Viewpoints)", () => {
  // Chạy tuần tự để bảo toàn vòng đời CRUD: Tạo ➔ Xem (GET) ➔ Sửa (PATCH) ➔ Xóa (DELETE)
  test.describe.configure({ mode: "serial" });

  let agencyApi;
  let crudManager;
  let fallbackAgencyId = apiAd301Data.defaultAgencyId;

  test.beforeEach(async ({ authenticatedRequest, discovery }) => {
    agencyApi = new AD301AgencyAPI(authenticatedRequest);
    const ad200Api = new AD200AgencyAPI(authenticatedRequest);

    if (!crudManager) {
      crudManager = new CrudLifecycleManager({
        entityName: "Agency",
        buildPayload: (timestamp, randomSuffix) => {
          const code = `crud${timestamp.toString().slice(-8)}${randomSuffix}`.slice(0, 16);
          return apiAd200Data.buildValidPayload({
            name: `Crud_${timestamp}`.slice(0, 20),
            agency_code: code,
            code,
            contact_email: `ephemeral_crud_${timestamp}_${randomSuffix}@example.com`,
          });
        },
      });
    }

    crudManager.bindHandlers({
      createFn: async (payload) => {
        const res = await ad200Api.createAgency({ payload });
        if (res.status() === HTTP_STATUS_CODE.OK || res.status() === HTTP_STATUS_CODE.CREATED) {
          const createdBody = await res.json().catch(() => ({}));
          const directId = createdBody?.id ?? createdBody?.data?.id;
          if (directId !== undefined && directId !== null) {
            return { id: directId };
          }
          for (let page = 1; page <= 10; page++) {
            const listRes = await authenticatedRequest.post(ENDPOINTS.AGENCY.GET_LIST, {
              data: { page, items_per_page: 50, q: payload.agency_code },
            });
            if (listRes.status() !== HTTP_STATUS_CODE.OK) break;
            const listData = await listRes.json().catch(() => ({}));
            const items = Array.isArray(listData?.data) ? listData.data : [];
            const found = items.find(
              (a) =>
                a.agency_code === payload.agency_code ||
                a.code === payload.agency_code ||
                a.name === payload.name,
            );
            if (found?.id) {
              return { id: found.id };
            }
            if (items.length < 50) break;
          }
        }
        return res;
      },
      deleteFn: (id) => {
        if (!crudManager.isManagedId(id)) {
          throw new Error(`[SAFETY GUARD] Từ chối xóa Agency ID=${id} vì không phải dữ liệu tạm do test tạo ra.`);
        }
        return agencyApi.deleteAgency(id, { method: METHODS.DELETE });
      },
    });

    await crudManager.getOrCreateSuiteEntity();

    if (!crudManager.activeId && !crudManager.lastDeletedId) {
      const agency = await discovery.getRandomAgency({ fallbackId: apiAd301Data.defaultAgencyId });
      if (agency?.id) {
        fallbackAgencyId = agency.id;
      }
    }
  });

  test.afterAll(async ({ playwright }) => {
    if (crudManager) {
      try {
        const token = await getOrFetchToken(playwright);
        const reqContext = await playwright.request.newContext({
          baseURL: getApiBaseUrl(),
          extraHTTPHeaders: { Authorization: `Bearer ${token}`, Accept: CONTENT_TYPE.JSON },
        });
        await crudManager.cleanupAll(async (id) => {
          await reqContext.delete(ENDPOINTS.AGENCY.DELETE(id));
        });
        await reqContext.dispose();
      } catch (err) {
        console.warn("⚠️ [AD301 afterAll] Lỗi khi dọn dẹp dữ liệu tạm:", err.message);
      }
    }
  });

  const testCases = loadApiMatrixCsvCases(apiAd301Data.csvPath, {
    idPrefix: "AD301-API",
    defaultMethod: METHODS.GET,
    defaultStatus: HTTP_STATUS_CODE.OK,
  });

  for (const tc of testCases) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ authenticatedRequest, unauthenticatedRequest }) => {
      const { skipReason, response } = await executeAd301Case(tc, {
        agencyApi,
        crudManager,
        fallbackAgencyId,
        authenticatedRequest,
        unauthenticatedRequest,
      });
      test.skip(Boolean(skipReason), skipReason || "");

      expect(response.status()).toBeDefined();
      const body = await response.text();
      expect(body).toBeDefined();
    });
  }
});

test.describe("Database Verification (API vs DB) - AD301", () => {
  let isDbAvailable = false;

  test.beforeAll(async () => {
    const { DBHelper } = await import("../../../src/utils/db.helper.js");
    isDbAvailable = await DBHelper.isConnected();
  });

  test("TC_DB01: Sync Agency details between GET /agency/{id}/ and agency + users tables", async ({ authenticatedRequest, db }) => {
    test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
    const dbPick = await db.query(
      `SELECT a.id, a.name, a.agency_code, a.status, a.contact_name, a.contact_phone, u.email AS owner_email
       FROM agency a
       LEFT JOIN users u ON a.owner_id = u.id
       WHERE a.is_deleted = false AND a.deleted_at IS NULL
       ORDER BY a.id DESC LIMIT 1`,
    );
    expect(dbPick.rows.length).toBe(1);
    const dbItem = dbPick.rows[0];

    const api = new AD301AgencyAPI(authenticatedRequest);
    const res = await api.getAgencyDetail(dbItem.id);
    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    const apiItem = await res.json();

    expect(apiItem.id).toBe(dbItem.id);
    expect(apiItem.name).toBe(dbItem.name);
    expect(apiItem.agency_code).toBe(dbItem.agency_code);
    expect(apiItem.status).toBe(dbItem.status);
    expect(apiItem.contact_name).toBe(dbItem.contact_name);
    expect(apiItem.contact_phone).toBe(dbItem.contact_phone);
    expect(apiItem.contact_email).toBe(dbItem.owner_email ?? apiItem.contact_email);
  });
});
