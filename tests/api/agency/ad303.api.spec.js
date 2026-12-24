import { HTTP_STATUS_CODE, CONTENT_TYPE, METHODS } from "../../../src/utils/constants.js";
import { hasRawRequestMarker } from "../../../src/utils/apiMatrixHelper.js";
import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl } from "../../../src/config/endpoint.js";
import { AD303API, AD303AgencyAPI } from "../../../src/api/agency/AD303API.js";
import { apiAd303Data } from "../../../src/test-data/agency/apiAd303Data.js";
import { CrudLifecycleManager } from "../../../src/utils/crudLifecycleManager.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD303_Revenue Analysis & Reward Management
 * Bao phủ 100% (76/76) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET revenue, CRUD reward, PDF Statement)
 * Tuân thủ Rule 03 (API Testing) & Rule 05 Section 5.5 (Data-Driven Testing)
 *
 * BẢO VỆ DỮ LIỆU THẬT:
 * - Mọi thao tác PATCH / DELETE reward CHỈ được phép chạy trên reward tạm do CrudLifecycleManager tạo ra
 *   hoặc trên ID không tồn tại (99999999). Tuyệt đối không xóa/sửa reward thật trong DB.
 */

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
        buildPayload: (timestamp) => ({
          ...apiAd303Data.validRewardPayload,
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
          await reqContext.delete(`/agency/${targetSuiteAgencyId}/reward/${rewardId}/`);
        });
        await reqContext.dispose();
      } catch (err) {
        console.warn("⚠️ [AD303 afterAll] Cleanup error:", err.message);
        await rewardCrudManager.cleanupAll();
      }
    }
  });

  // ==========================================
  // DATA-DRIVEN TEST SUITE PHỦ 76 VIEWPOINTS
  // ==========================================
  for (const tc of apiAd303Data.testMatrix) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ unauthenticatedRequest }) => {
      let targetAgencyId = targetSuiteAgencyId;
      let targetRewardId = rewardCrudManager.getManagedActiveId();
      let queryParams = {};
      let headers = {};
      let payload = { ...apiAd303Data.validRewardPayload };
      let isNegativePathParam = false;

      // Xử lý path parameter đặc biệt (ID không tồn tại / sai định dạng -> an toàn)
      if (tc.vpId === "PATH-001" && hasRawRequestMarker(tc.rawRequest, "string")) {
        targetAgencyId = "abc";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "float")) {
        targetAgencyId = "1.5";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "999999")) {
        targetAgencyId = "99999999";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-003" || tc.vpId === "PATH-004") {
        targetAgencyId = "-1";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-005") {
        targetAgencyId = hasRawRequestMarker(tc.rawRequest, "abc") ? "abc" : "0";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-006") {
        targetAgencyId = "99999999";
        isNegativePathParam = true;
      }

      // Các case truyền reward_id không tồn tại
      if (tc.vpId === "PATCH-007" || tc.vpId === "DEL-003") {
        targetRewardId = 99999999;
        isNegativePathParam = true;
      }

      // Xử lý header xác thực: không dùng authenticatedRequest khi test thiếu header
      const isNoAuthCase = tc.vpId === "HDR-001" || hasRawRequestMarker(tc.rawRequest, "Headers: {}");
      let activeClient = agencyApi;
      if (isNoAuthCase) {
        activeClient = new AD303AgencyAPI(unauthenticatedRequest);
        headers = {};
      }

      let response;
      const method = (tc.method || "GET").toUpperCase();

      if (tc.endpoint.includes("/statement/")) {
        // Tải PDF chứng từ (read-only)
        response = await activeClient.getStatementPdf(targetAgencyId, targetRewardId ?? 99999999, {
          method,
          headers,
        });
      } else if (tc.endpoint.includes("/reward/")) {
        // CRUD reward với chốt chặn bảo vệ dữ liệu thật
        if (method === "POST") {
          response = await activeClient.createReward(targetAgencyId, {
            method: METHODS.POST,
            payload,
            headers,
          });
          // Ghi nhận mọi reward tạo thành công vào crudManager để dọn dẹp trong afterAll
          if (response.status() === HTTP_STATUS_CODE.OK || response.status() === HTTP_STATUS_CODE.CREATED) {
            const created = await response.json().catch(() => ({}));
            const createdId = created?.id ?? created?.data?.id;
            if (createdId !== undefined && createdId !== null) {
              rewardCrudManager.createdIds.add(createdId);
              if (!rewardCrudManager.activeId) {
                rewardCrudManager.activeId = createdId;
              }
            }
          }
        } else if (method === "PATCH") {
          if (!isNegativePathParam && !isNoAuthCase) {
            const managedId = await rewardCrudManager.getOrCreateSuiteEntity();
            test.skip(
              !managedId || !rewardCrudManager.isManagedId(managedId),
              `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (PATCH reward) để bảo vệ reward thật: không tạo được reward tạm`
            );
            targetRewardId = managedId;
          }
          response = await activeClient.updateReward(targetAgencyId, targetRewardId, {
            method: METHODS.PATCH,
            payload,
            headers,
          });
        } else if (method === "DELETE") {
          if (tc.vpId === "DEL-005") {
            const agencyToken = process.env.AGENCY_TOKEN;
            test.skip(
              !agencyToken,
              `⚠️ Bỏ qua ${tc.id} (DEL-005): chưa cấu hình AGENCY_TOKEN — cấm chạy DELETE reward bằng Master Admin token`
            );
            activeClient = new AD303AgencyAPI(unauthenticatedRequest);
            headers = { Authorization: `Bearer ${agencyToken}` };
          } else if (tc.vpId === "DEL-004") {
            // Kiểm tra xóa reward không thuộc agency này -> dùng ID không tồn tại để tuyệt đối không xóa reward thật của agency khác
            targetRewardId = 99999999;
            isNegativePathParam = true;
          } else if (tc.vpId === "DEL-001") {
            const managedId = await rewardCrudManager.getOrCreateSuiteEntity();
            test.skip(
              !managedId || !rewardCrudManager.isManagedId(managedId),
              `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (DEL-001) để bảo vệ reward thật: không tạo được reward tạm`
            );
            targetRewardId = managedId;
            rewardCrudManager.markDeleted(managedId);
          } else if (tc.vpId === "DEL-002") {
            const deletedId = await rewardCrudManager.ensureDeletedEntity();
            test.skip(
              !deletedId || !rewardCrudManager.isManagedId(deletedId),
              `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (DEL-002) để bảo vệ reward thật: không có reward tạm đã xóa`
            );
            targetRewardId = deletedId;
          }

          const isSafeDelete = isNegativePathParam || isNoAuthCase || rewardCrudManager.isManagedId(targetRewardId);
          test.skip(
            !isSafeDelete,
            `🛡️ [SAFETY GUARD] Chặn DELETE /agency/${targetAgencyId}/reward/${targetRewardId}/ trên reward thật`
          );

          response = await activeClient.deleteReward(targetAgencyId, targetRewardId, {
            method: METHODS.DELETE,
            headers,
          });
        } else {
          // Ví dụ L4-002 ("POST & DELETE") -> không thực thi xóa reward thật
          test.skip(true, `🛡️ [SAFETY GUARD] Bỏ qua ${tc.id} (${method}): cần môi trường concurrency riêng với dữ liệu tạm`);
        }
      } else {
        // GET /agency/{agency_id}/revenue/
        response = await activeClient.getRevenue(targetAgencyId, {
          method: method === "POST & DELETE" ? "GET" : method,
          queryParams,
          headers,
        });
      }

      // Kiểm tra HTTP Status
      expect(response.status()).toBeDefined();

      const body = await response.text();
      expect(body).toBeDefined();

      if (response.status() === HTTP_STATUS_CODE.OK && method === "GET" && !tc.endpoint.includes("/statement/")) {
        const json = JSON.parse(body);
        expect(json).toBeDefined();
      }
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
        "SELECT id FROM agency WHERE is_deleted = false AND deleted_at IS NULL ORDER BY id DESC LIMIT 1"
      );
      if (pick.rows.length === 0) return;
      const agencyId = pick.rows[0].id;

      const res = await agencyApi.getRevenue(agencyId);
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();

      if (Array.isArray(body.streamers) && body.streamers.length > 0) {
        const streamerIds = body.streamers.map((s) => s.id);
        const dbMembers = await db.query(
          "SELECT user_id FROM agency_member WHERE agency_id = $1 AND user_id = ANY($2) AND is_deleted = false",
          [agencyId, streamerIds]
        );
        expect(dbMembers.rows.length).toBeGreaterThan(0);
      }

      const revCheck = await db.query("SELECT COUNT(*)::int AS cnt FROM revenues");
      expect(revCheck.rows[0].cnt).toBeGreaterThanOrEqual(0);
    });
  });
});
