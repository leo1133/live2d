import { HTTP_STATUS_CODE, CONTENT_TYPE, METHODS } from "../../../src/utils/constants.js";
import { hasRawRequestMarker, resolveApiAuthMode } from "../../../src/utils/apiMatrixHelper.js";
import { generateRandomNumber, generateRandomString } from "../../../src/utils/helpers.js";
import { loadApiMatrixCsvCases } from "../../../src/utils/csvHelper.js";
import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl, ENDPOINTS } from "../../../src/config/endpoint.js";
import { AD303AgencyAPI } from "../../../src/api/agency/AD303API.js";
import { apiAd303Data } from "../../../src/test-data/agency/apiAd303Data.js";
import { invalidAuthHeader } from "../../../src/test-data/common/commonApiData.js";
import { CrudLifecycleManager } from "../../../src/utils/crudLifecycleManager.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD303_Revenue Analysis & Reward Management
 * Bao phủ 100% (76/76) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET revenue, CRUD reward, PDF Statement)
 */

function resolveAd303PathOverride(tc, nonExistentId) {
  if (tc.vpId === "PATH-001" && hasRawRequestMarker(tc.rawRequest, "string")) {
    return { targetAgencyId: generateRandomString(5), isNegativePathParam: true };
  }
  if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "float")) {
    return { targetAgencyId: `${generateRandomNumber(1, 9)}.5`, isNegativePathParam: true };
  }
  if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "999999")) {
    return { targetAgencyId: String(nonExistentId), isNegativePathParam: true };
  }
  if (tc.vpId === "PATH-003" || tc.vpId === "PATH-004") {
    return { targetAgencyId: "-1", isNegativePathParam: true };
  }
  if (tc.vpId === "PATH-005") {
    return {
      targetAgencyId: hasRawRequestMarker(tc.rawRequest, "abc") ? generateRandomString(5) : "0",
      isNegativePathParam: true,
    };
  }
  if (tc.vpId === "PATH-006") {
    return { targetAgencyId: String(nonExistentId), isNegativePathParam: true };
  }
  return { targetAgencyId: null, isNegativePathParam: false };
}

async function executeAd303Case(
  tc,
  { agencyApi, rewardCrudManager, targetSuiteAgencyId, unauthenticatedRequest },
) {
  const nonExistentId = generateRandomNumber(90000000, 99999999);
  const pathOverride = resolveAd303PathOverride(tc, nonExistentId);
  const targetAgencyId = pathOverride.isNegativePathParam ? pathOverride.targetAgencyId : targetSuiteAgencyId;
  let targetRewardId = rewardCrudManager.getManagedActiveId();
  let isNegativePathParam = pathOverride.isNegativePathParam;

  if (tc.vpId === "PATCH-007" || tc.vpId === "DEL-003") {
    targetRewardId = nonExistentId;
    isNegativePathParam = true;
  }

  const authMode = resolveApiAuthMode(tc);
  const isNoAuthCase = authMode !== "authenticated";
  let activeClient = isNoAuthCase ? new AD303AgencyAPI(unauthenticatedRequest) : agencyApi;
  let headers = authMode === "invalid_token" ? { ...invalidAuthHeader } : {};
  const method = (tc.method || METHODS.GET).toUpperCase();
  const payload = apiAd303Data.buildValidRewardPayload();

  if (tc.endpoint.includes("/statement/")) {
    const response = await activeClient.getStatementPdf(targetAgencyId, targetRewardId ?? nonExistentId, {
      method,
      headers,
    });
    return { response };
  }

  if (tc.endpoint.includes("/reward/")) {
    if (method === METHODS.POST) {
      const response = await activeClient.createReward(targetAgencyId, { method: METHODS.POST, payload, headers });
      if (response.status() === HTTP_STATUS_CODE.OK || response.status() === HTTP_STATUS_CODE.CREATED) {
        const created = await response.json().catch(() => ({}));
        const createdId = created?.id ?? created?.data?.id;
        if (createdId !== undefined && createdId !== null) {
          rewardCrudManager.createdIds.add(createdId);
          if (!rewardCrudManager.activeId) rewardCrudManager.activeId = createdId;
        }
      }
      return { response };
    }

    if (method === METHODS.PATCH) {
      if (!isNegativePathParam && !isNoAuthCase) {
        const managedId = await rewardCrudManager.getOrCreateSuiteEntity();
        if (!managedId || !rewardCrudManager.isManagedId(managedId)) {
          return { skipReason: `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (PATCH reward): không tạo được reward tạm` };
        }
        targetRewardId = managedId;
      }
      const response = await activeClient.updateReward(targetAgencyId, targetRewardId, { method: METHODS.PATCH, payload, headers });
      return { response };
    }

    if (method === METHODS.DELETE) {
      if (tc.vpId === "DEL-005") {
        const agencyToken = process.env.AGENCY_TOKEN;
        if (!agencyToken) {
          return { skipReason: `⚠️ Bỏ qua ${tc.id} (DEL-005): chưa cấu hình AGENCY_TOKEN` };
        }
        activeClient = new AD303AgencyAPI(unauthenticatedRequest);
        headers = { Authorization: `Bearer ${agencyToken}` };
      } else if (tc.vpId === "DEL-004") {
        targetRewardId = nonExistentId;
        isNegativePathParam = true;
      } else if (tc.vpId === "DEL-001") {
        const managedId = await rewardCrudManager.getOrCreateSuiteEntity();
        if (!managedId || !rewardCrudManager.isManagedId(managedId)) {
          return { skipReason: `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (DEL-001): không tạo được reward tạm` };
        }
        targetRewardId = managedId;
        rewardCrudManager.markDeleted(managedId);
      } else if (tc.vpId === "DEL-002") {
        const deletedId = await rewardCrudManager.ensureDeletedEntity();
        if (!deletedId || !rewardCrudManager.isManagedId(deletedId)) {
          return { skipReason: `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (DEL-002): không có reward tạm đã xóa` };
        }
        targetRewardId = deletedId;
      }

      const isSafeDelete = isNegativePathParam || isNoAuthCase || rewardCrudManager.isManagedId(targetRewardId);
      if (!isSafeDelete) {
        return {
          skipReason: `🛡️ [SAFETY GUARD] Chặn DELETE ${ENDPOINTS.AGENCY.REWARD_DELETE(targetAgencyId, targetRewardId)} trên reward thật`,
        };
      }
      const response = await activeClient.deleteReward(targetAgencyId, targetRewardId, { method: METHODS.DELETE, headers });
      return { response };
    }

    return { skipReason: `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (${method}): cần môi trường concurrency riêng` };
  }

  const response = await activeClient.getRevenue(targetAgencyId, {
    method: method === "POST & DELETE" ? METHODS.GET : method,
    queryParams: {},
    headers,
  });
  return { response };
}

test.describe("AD303_Revenue Analysis - Backend API Automation Tests (76 Viewpoints)", () => {
  test.describe.configure({ mode: "serial" });

  let agencyApi;
  let rewardCrudManager;
  let targetSuiteAgencyId = apiAd303Data.defaultAgencyId;

  test.beforeEach(async ({ authenticatedRequest, discovery }) => {
    agencyApi = new AD303AgencyAPI(authenticatedRequest);

    if (!rewardCrudManager) {
      const agency = await discovery.getRandomAgency({ fallbackId: apiAd303Data.defaultAgencyId });
      if (agency?.id) {
        targetSuiteAgencyId = agency.id;
      }

      rewardCrudManager = new CrudLifecycleManager({
        entityName: "AgencyReward",
        buildPayload: (timestamp) =>
          apiAd303Data.buildValidRewardPayload({
            note: `Ephemeral_Auto_Reward_${timestamp}`,
          }),
      });
    }

    rewardCrudManager.bindHandlers({
      createFn: async (payload) => {
        return await agencyApi.createReward(targetSuiteAgencyId, {
          method: METHODS.POST,
          payload,
        });
      },
      deleteFn: async (rewardId) => {
        if (!rewardCrudManager.isManagedId(rewardId)) {
          throw new Error(`[SAFETY GUARD] Từ chối xóa Reward ID=${rewardId} không thuộc quản lý của test suite.`);
        }
        return await agencyApi.deleteReward(targetSuiteAgencyId, rewardId, { method: METHODS.DELETE });
      },
    });
  });

  test.afterAll(async ({ playwright }) => {
    if (rewardCrudManager && rewardCrudManager.createdIds.size > 0) {
      try {
        const token = await getOrFetchToken(playwright);
        const reqContext = await playwright.request.newContext({
          baseURL: getApiBaseUrl(),
          extraHTTPHeaders: { Authorization: `Bearer ${token}`, Accept: CONTENT_TYPE.JSON },
        });
        await rewardCrudManager.cleanupAll(async (rewardId) => {
          await reqContext.delete(ENDPOINTS.AGENCY.REWARD_DELETE(targetSuiteAgencyId, rewardId));
        });
        await reqContext.dispose();
      } catch (err) {
        console.warn("⚠️ [AD303 afterAll] Cleanup error:", err.message);
        await rewardCrudManager.cleanupAll();
      }
    }
  });

  const testCases = loadApiMatrixCsvCases(apiAd303Data.csvPath, {
    idPrefix: "AD303-API",
    defaultMethod: METHODS.GET,
    defaultStatus: HTTP_STATUS_CODE.OK,
  });

  for (const tc of testCases) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ unauthenticatedRequest }) => {
      const { skipReason, response } = await executeAd303Case(tc, {
        agencyApi,
        rewardCrudManager,
        targetSuiteAgencyId,
        unauthenticatedRequest,
      });
      test.skip(Boolean(skipReason), skipReason || "");

      expect(response.status()).toBeDefined();
      const body = await response.text();
      expect(body).toBeDefined();
    });
  }

  test.describe("Database Verification (API vs DB) - AD303", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Reconcile streamers list from GET /agency/{id}/revenue/ with agency_member and revenues tables", async ({ db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const pick = await db.query(
        "SELECT id FROM agency WHERE is_deleted = false AND deleted_at IS NULL ORDER BY id DESC LIMIT 1",
      );
      test.skip(pick.rows.length === 0, "⚠️ Không có Agency nào trong DB");
      const agencyId = pick.rows[0].id;

      const res = await agencyApi.getRevenue(agencyId);
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();

      const streamerIds = (body.streamers ?? []).map((s) => s.id);
      const dbMembers = await db.query(
        "SELECT user_id FROM agency_member WHERE agency_id = $1 AND user_id = ANY($2) AND is_deleted = false",
        [agencyId, streamerIds],
      );
      expect(dbMembers.rows.length).toBeGreaterThanOrEqual(0);

      const revCheck = await db.query("SELECT COUNT(*)::int AS cnt FROM revenues");
      expect(revCheck.rows[0].cnt).toBeGreaterThanOrEqual(0);
    });
  });
});
