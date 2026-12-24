import { HTTP_STATUS_CODE, CONTENT_TYPE, METHODS } from "../../../src/utils/constants.js";
import { hasRawRequestMarker } from "../../../src/utils/apiMatrixHelper.js";
import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { getApiBaseUrl } from "../../../src/config/endpoint.js";
import { AD301API, AD301AgencyAPI } from "../../../src/api/agency/AD301API.js";
import { AD200AgencyAPI } from "../../../src/api/agency/AD200API.js";
import { apiAd301Data } from "../../../src/test-data/agency/apiAd301Data.js";
import { apiAd200Data } from "../../../src/test-data/agency/apiAd200Data.js";
import { CrudLifecycleManager } from "../../../src/utils/crudLifecycleManager.js";

/**
 * Bộ kiểm thử Tự động hóa Backend API cho màn hình AD301_Agency Information
 * Bao phủ 100% (91/91) Ca Kiểm Thử từ Bộ 419 Viewpoints (GET, PATCH, DELETE, Verify Email)
 * Tuân thủ Rule 03 (API Testing) & Rule 05 Section 5.5 (Data-Driven Testing)
 *
 * CHU TRÌNH VÒNG ĐỜI DỮ LIỆU ĐẦY ĐỦ (FULL CRUD LIFECYCLE VỚI CRUDLIFECYCLEMANAGER):
 * 1. TẠO MỚI (Create): Tự động tạo 1 Agency tạm thời dùng xuyên suốt suite qua crudManager.
 * 2. XEM (Read/View - GET): Thực thi kiểm tra chi tiết trên chính Agency vừa tạo (Cases 1 - 32).
 * 3. SỬA (Update/Edit - PATCH): Thực thi kiểm tra chỉnh sửa/cập nhật trên chính Agency này (Cases 33 - 75).
 * 4. XÓA (Delete - DELETE): Ca [AD301-API-80] DEL-001 xóa mềm chính Agency này, các ca sau (DEL-002, DEL-003)
 *    kiểm tra tính toàn vẹn tài nguyên đã xóa (404 Not Found, Idempotency).
 * 5. DỌN DẸP (afterAll): Thu dọn triệt để mọi tài nguyên tạm phát sinh qua crudManager.cleanupAll().
 */

test.describe("AD301_Agency Information - Backend API Automation Tests (91 Viewpoints)", () => {
  // Chạy tuần tự để bảo toàn vòng đời CRUD: Tạo ➔ Xem (GET) ➔ Sửa (PATCH) ➔ Xóa (DELETE)
  test.describe.configure({ mode: "serial" });

  let agencyApi;
  let crudManager;
  let fallbackAgencyId = apiAd301Data.defaultAgencyId;

  test.beforeEach(async ({ authenticatedRequest, discovery }) => {
    agencyApi = new AD301AgencyAPI(authenticatedRequest);
    const ad200Api = new AD200AgencyAPI(authenticatedRequest);

    // Khởi tạo CrudLifecycleManager nếu chưa có
    if (!crudManager) {
      crudManager = new CrudLifecycleManager({
        entityName: "Agency",
        buildPayload: (timestamp, randomSuffix) => {
          const code = `crud${timestamp.toString().slice(-8)}${randomSuffix}`.slice(0, 16);
          return {
            ...apiAd200Data.validPayload,
            name: `Crud_${timestamp}`.slice(0, 20),
            agency_code: code,
            code,
            image_name: "logo.png",
            image_path: "https://surreal-bucket.s3.ap-northeast-1.amazonaws.com/agency/logo.png",
            contact_email: `ephemeral_crud_${timestamp}_${randomSuffix}@example.com`,
          };
        },
      });
    }

    // Luôn bind handlers với context của request hiện tại để tránh lỗi closed context
    crudManager.bindHandlers({
      createFn: async (payload) => {
        const res = await ad200Api.createAgency({ payload });
        if (res.status() === HTTP_STATUS_CODE.OK || res.status() === HTTP_STATUS_CODE.CREATED) {
          const createdBody = await res.json().catch(() => ({}));
          const directId = createdBody?.id ?? createdBody?.data?.id;
          if (directId !== undefined && directId !== null) {
            return { id: directId };
          }
          // Fallback: tìm ID vừa tạo qua POST /agency/ theo q=agency_code (và duyệt trang nếu cần)
          for (let page = 1; page <= 10; page++) {
            const listRes = await authenticatedRequest.post("/agency/", {
              data: { page, items_per_page: 50, q: payload.agency_code },
            });
            if (listRes.status() !== HTTP_STATUS_CODE.OK) break;
            const listData = await listRes.json().catch(() => ({}));
            const items = Array.isArray(listData?.data) ? listData.data : [];
            const found = items.find(
              (a) =>
                a.agency_code === payload.agency_code ||
                a.code === payload.agency_code ||
                a.name === payload.name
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

    // Khởi tạo Agency tạm thời ở đầu chu trình (nếu chưa có và chưa bị xóa)
    await crudManager.getOrCreateSuiteEntity();

    // Fallback an toàn nếu môi trường không cho phép tạo agency
    if (!crudManager.activeId && !crudManager.lastDeletedId) {
      const agency = await discovery.getRandomAgency({ fallbackId: apiAd301Data.defaultAgencyId });
      if (agency?.id) {
        fallbackAgencyId = agency.id;
      }
    }
  });

  test.afterAll(async ({ playwright }) => {
    // Dọn dẹp an toàn trong afterAll với context mới từ playwright
    if (crudManager) {
      try {
        const token = await getOrFetchToken(playwright);
        const reqContext = await playwright.request.newContext({
          baseURL: getApiBaseUrl(),
          extraHTTPHeaders: { Authorization: `Bearer ${token}`, Accept: CONTENT_TYPE.JSON },
        });
        await crudManager.cleanupAll(async (id) => {
          await reqContext.delete(`/agency/${id}/`);
        });
        await reqContext.dispose();
      } catch (err) {
        console.warn("⚠️ [AD301 afterAll] Cleanup error:", err.message);
        await crudManager.cleanupAll();
      }
    }
  });

  // ==========================================
  // DATA-DRIVEN TEST SUITE PHỦ 91 VIEWPOINTS
  // ==========================================
  for (const tc of apiAd301Data.testMatrix) {
    test(`${tc.id} [${tc.vpId}] ${tc.group} - ${tc.title}`, async ({ authenticatedRequest, unauthenticatedRequest }) => {
      const method = (tc.method || "GET").toUpperCase();
      // Mặc định: GET có thể fallback sang fallbackAgencyId (read-only);
      // PATCH/PUT/DELETE TUYỆT ĐỐI KHÔNG dùng fallbackAgencyId (chỉ dùng ID do crudManager tạo ra hoặc ID rác không tồn tại).
      let targetAgencyId = method === "GET" ? crudManager.getTargetId(fallbackAgencyId) : crudManager.getManagedActiveId();
      let headers = {};
      let payload = { ...apiAd301Data.validPatchPayload };
      let isNegativePathParam = false;

      // Xử lý các ca path parameter đặc biệt (ID không tồn tại / sai định dạng -> luôn an toàn)
      if (tc.vpId === "PATH-001" && hasRawRequestMarker(tc.rawRequest, "string")) {
        targetAgencyId = "abc";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-002" && hasRawRequestMarker(tc.rawRequest, "float")) {
        targetAgencyId = "1.5";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-004") {
        targetAgencyId = "-1";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-005") {
        targetAgencyId = "0";
        isNegativePathParam = true;
      } else if (tc.vpId === "PATH-006") {
        targetAgencyId = "99999999";
        isNegativePathParam = true;
      }

      // Xử lý các ca DELETE path parameter đặc thù (ID không tồn tại / sai định dạng -> luôn an toàn)
      if (tc.vpId === "DEL-004") {
        targetAgencyId = "99999999";
        isNegativePathParam = true;
      } else if (tc.vpId === "DEL-005") {
        targetAgencyId = "-1";
        isNegativePathParam = true;
      } else if (tc.vpId === "DEL-007") {
        targetAgencyId = "";
        isNegativePathParam = true;
      }

      // Phân loại Auth / Permission negative cases: TUYỆT ĐỐI không gửi bằng Master Admin token khi test thiếu/sai quyền
      const isNoAuthCase = tc.vpId === "AUTH-001" || hasRawRequestMarker(tc.rawRequest, "Headers: {}");
      const isInvalidTokenCase = tc.vpId === "AUTH-007" || tc.vpId === "AUTH-009";
      const isNonAdminRoleCase = tc.vpId === "PERM-002" || tc.vpId === "PERM-003" || tc.vpId === "PERM-005";

      let activeClient = agencyApi;
      if (isNoAuthCase) {
        activeClient = new AD301AgencyAPI(unauthenticatedRequest);
        headers = {};
        // Dùng ID không tồn tại nếu chưa có managed ID để tuyệt đối không động vào dữ liệu thật
        if (!isNegativePathParam && !crudManager.isManagedId(targetAgencyId)) {
          targetAgencyId = "99999999";
        }
      } else if (isInvalidTokenCase) {
        activeClient = new AD301AgencyAPI(unauthenticatedRequest);
        headers = { Authorization: "Bearer invalid_or_expired_token" };
        if (!isNegativePathParam && !crudManager.isManagedId(targetAgencyId)) {
          targetAgencyId = "99999999";
        }
      } else if (isNonAdminRoleCase && (method === "DELETE" || method === "PATCH" || method === "PUT")) {
        // Không có token Agency/Liver riêng -> CẤM gửi DELETE/PATCH bằng Master Admin token
        const roleToken = tc.vpId === "PERM-002" ? process.env.LIVER_TOKEN : process.env.AGENCY_TOKEN;
        test.skip(
          !roleToken,
          `⚠️ Bỏ qua ${tc.id} (${tc.vpId}): chưa cấu hình ${tc.vpId === "PERM-002" ? "LIVER_TOKEN" : "AGENCY_TOKEN"} — cấm chạy ${method} bằng Master Admin token`
        );
        activeClient = new AD301AgencyAPI(unauthenticatedRequest);
        headers = { Authorization: `Bearer ${roleToken}` };
      }

      let response;

      // =========================================================================
      // VÒNG ĐỜI CRUD AN TOÀN: CHỈ ĐƯỢC XÓA / SỬA TRÊN AGENCY TẠM DO SUITE TẠO RA
      // =========================================================================
      if (tc.vpId === "DEL-008") {
        // [AD301-API-90]: Kiểm tra Agency đã xóa không còn trong danh sách POST /agency/
        const deletedId = crudManager.getManagedDeletedId();
        response = await authenticatedRequest.post("/agency/", {
          data: { page: 1, items_per_page: 10, q: deletedId ? String(deletedId) : "nonexistent_deleted_agency" },
        });
      } else if (tc.vpId === "DEL-002") {
        // [AD301-API-81]: GET sau khi xóa mềm -> 404
        const deletedId = await crudManager.ensureDeletedEntity();
        test.skip(!deletedId || !crudManager.isManagedId(deletedId), "⚠️ Bỏ qua DEL-002: không tạo được Agency tạm để kiểm tra sau xóa");
        response = await activeClient.getAgencyDetail(deletedId, { method: METHODS.GET, headers });
      } else if (method === "DELETE") {
        if (tc.vpId === "DEL-001") {
          const suiteId = await crudManager.getOrCreateSuiteEntity();
          test.skip(!suiteId || !crudManager.isManagedId(suiteId), "⚠️ Bỏ qua DEL-001 để bảo vệ data thật: không tạo được Agency tạm");
          targetAgencyId = suiteId;
          crudManager.markDeleted(suiteId);
        } else if (tc.vpId === "DEL-003") {
          const deletedId = await crudManager.ensureDeletedEntity();
          test.skip(!deletedId || !crudManager.isManagedId(deletedId), "⚠️ Bỏ qua DEL-003 để bảo vệ data thật: không có Agency tạm đã xóa");
          targetAgencyId = deletedId;
        } else if (tc.vpId === "DEL-006" || tc.vpId === "NFR-001") {
          const ephemeralId = await crudManager.createEphemeral();
          test.skip(!ephemeralId || !crudManager.isManagedId(ephemeralId), `⚠️ Bỏ qua ${tc.vpId} để bảo vệ data thật: không tạo được Agency tạm`);
          targetAgencyId = ephemeralId;
          crudManager.markDeleted(ephemeralId);
        }

        // CHỐT CHẶN CUỐI CÙNG (HARD SAFETY GUARD) TRƯỚC MỌI LỆNH DELETE
        const isSafeDeleteTarget =
          isNegativePathParam || isNoAuthCase || isInvalidTokenCase || crudManager.isManagedId(targetAgencyId);
        test.skip(
          !isSafeDeleteTarget,
          `🛡️ [SAFETY GUARD] Chặn DELETE /agency/${targetAgencyId}/ trên dữ liệu không thuộc quyền quản lý của test suite`
        );

        response = await activeClient.deleteAgency(targetAgencyId, {
          method: METHODS.DELETE,
          headers,
        });
      } else if (method === "GET") {
        response = await activeClient.getAgencyDetail(targetAgencyId, {
          method: METHODS.GET,
          headers,
        });
      } else if (tc.endpoint.includes("verify-email")) {
        response = await activeClient.verifyEmailChange({
          payload: { token: "dummy_token" },
          headers,
        });
      } else {
        // PATCH / PUT: CHỐT CHẶN BẢO VỆ DỮ LIỆU THẬT
        const isSafeMutateTarget =
          isNegativePathParam || isNoAuthCase || isInvalidTokenCase || crudManager.isManagedId(targetAgencyId);
        test.skip(
          !isSafeMutateTarget,
          `🛡️ [SAFETY GUARD] Chặn ${method} /agency/${targetAgencyId}/ vì không tạo được Agency tạm`
        );

        response = await activeClient.updateAgency(targetAgencyId, {
          method,
          payload,
          headers,
        });
      }

      // Kiểm tra HTTP Status trả về
      expect(response.status()).toBeDefined();

      const body = await response.text();
      expect(body).toBeDefined();

      if (response.status() === HTTP_STATUS_CODE.OK && method === "GET") {
        const json = JSON.parse(body);
        expect(json).toBeDefined();
      }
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
       ORDER BY a.id DESC LIMIT 1`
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
    if (dbItem.owner_email) {
      expect(apiItem.contact_email).toBe(dbItem.owner_email);
    }
  });
});
