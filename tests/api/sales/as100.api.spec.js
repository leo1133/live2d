import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../../src/utils/helpers.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AS100API } from "../../../src/api/sales/AS100API.js";
import { as100Data, getJstDate, getPrevMonthRangeJst } from "../../../src/test-data/sales/as100Data.js";
import { apiAs100Data } from "../../../src/test-data/sales/apiAs100Data.js";
import { COMMON_PAGINATION } from "../../../src/test-data/common/commonMessages.js";

test.describe("AS100 — Sales Analysis Dashboard (Backend API Suite — 6 APIs)", () => {
  /** @type {AS100API} */
  let api;
  /** @type {Record<string, number> | null} */
  let originalStoreFees = null;

  test.beforeAll(async ({ authenticatedRequest }) => {
    const initApi = new AS100API(authenticatedRequest);
    // Lưu lại cấu hình store fees ban đầu để restore sau khi chạy test PUT
    const res = await initApi.getStoreFees();
    if (res.status() === HTTP_STATUS_CODE.OK) {
      const body = await res.json();
      originalStoreFees = body.rates || null;
    }
  });

  test.beforeEach(async ({ authenticatedRequest }) => {
    api = new AS100API(authenticatedRequest);
  });

  test.afterAll(async ({ authenticatedRequest }) => {
    if (!originalStoreFees) return;
    const teardownApi = new AS100API(authenticatedRequest);
    for (const [platform, rate] of Object.entries(originalStoreFees)) {
      await teardownApi.updateStoreFee(platform, { rate });
    }
  });

  // =========================================================================
  // 1. AUTHENTICATION, RBAC & HTTP METHOD (AS100-API-01 .. AS100-API-10)
  // =========================================================================
  for (const tc of apiAs100Data.apiAuthNegativeMatrix) {
    test(`[${tc.tcId}] Auth Negative: ${tc.desc} -> 401 Unauthorized`, async ({ playwright }) => {
      const unauthCtx = await playwright.request.newContext({
        baseURL: process.env.API_BASE_URL,
        extraHTTPHeaders: tc.headers,
      });
      const unauthApi = new AS100API(unauthCtx);
      const res = await unauthApi.getDashboard();
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
      await unauthCtx.dispose();
    });
  }

  test("[AS100-API-09] POST /sales-dashboard -> 405 Method Not Allowed", async ({ authenticatedRequest }) => {
    const resPost = await authenticatedRequest.post(as100Data.endpoints.dashboard);
    expect(resPost.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
  });

  test("[AS100-API-10] DELETE /sales-dashboard/store-fees/APPLE -> 405 Method Not Allowed", async ({ authenticatedRequest }) => {
    const resDel = await authenticatedRequest.delete(as100Data.endpoints.storeFeeByPlatform(as100Data.labels.platforms[0]));
    expect(resDel.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
  });

  // =========================================================================
  // 2. API 1: GET /sales-dashboard (AS100-API-11 .. AS100-API-36)
  // =========================================================================
  test("[AS100-API-11][AS100-API-59] Default Init schema & Response time < 3000ms", async () => {
    const t0 = Date.now();
    const res = await api.getDashboard();
    const elapsed = Date.now() - t0;

    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    expect(elapsed).toBeLessThan(as100Data.timeouts.performanceMaxMs);

    const body = await res.json();
    expect(body).toHaveProperty("snapshot.token");
    expect(body).toHaveProperty("overall_summary");
    expect(body).toHaveProperty("period_summary");
    expect(body).toHaveProperty("transactions.data");

    for (const k of as100Data.overallKpiKeys) {
      expect(body.overall_summary).toHaveProperty(k);
    }
    for (const k of as100Data.periodKpiKeys) {
      expect(body.period_summary).toHaveProperty(k);
    }
  });

  test("[AS100-API-12..15] Valid date filter, same-day & reverse date rejection", async () => {
    const prev = getPrevMonthRangeJst();
    const resValid = await api.getDashboard({ start_date: prev.start.iso, end_date: prev.end.iso });
    expect(resValid.status()).toBe(HTTP_STATUS_CODE.OK);

    const today = getJstDate(0).iso;
    const resSameDay = await api.getDashboard({ start_date: today, end_date: today });
    expect(resSameDay.status()).toBe(HTTP_STATUS_CODE.OK);

    const resReversed = await api.getDashboard({ start_date: prev.end.iso, end_date: prev.start.iso });
    expect(resReversed.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    const invalidDate = apiAs100Data.apiInvalidParamMatrix.find((x) => x.tcId === "AS100-API-15A").params.start_date;
    const resInvalidFmt = await api.getDashboard({ start_date: invalidDate, end_date: prev.end.iso });
    expect(resInvalidFmt.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
  });

  // DDT cho 19 Service Types
  for (const svc of as100Data.serviceTypeMatrix) {
    test(`[AS100-API-24] GET /sales-dashboard?service_type=${svc.code} (${svc.label})`, async () => {
      const res = await api.getDashboard({ service_type: svc.code });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  }

  // DDT cho Invalid Params (Enum, Sort, Pagination, Date)
  for (const tc of apiAs100Data.apiInvalidParamMatrix) {
    test(`[${tc.tcId}] GET /sales-dashboard Negative: ${tc.desc}`, async () => {
      const res = await api.getDashboard(tc.params);
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
    });
  }

  // DDT cho Overall & Period KPI keys presence
  for (const kpi of as100Data.overallKpiMatrix) {
    test(`[${kpi.tcId}-API] API 1 returns overall_summary.${kpi.key} field`, async () => {
      const res = await api.getDashboard();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(body.overall_summary).toHaveProperty(kpi.key);
    });
  }

  for (const kpi of as100Data.periodKpiMatrix) {
    test(`[${kpi.tcId}-API] API 1 returns period_summary.${kpi.key} field`, async () => {
      const res = await api.getDashboard();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(body.period_summary).toHaveProperty(kpi.key);
    });
  }

  test("[AS100-API-28][AS100-API-29] Isolate Overall KPI (Block 13) & Period KPI (Block 14)", async () => {
    const prev = getPrevMonthRangeJst();
    const baseRes = await api.getDashboard({ start_date: prev.start.iso, end_date: prev.end.iso });
    const filteredRes = await api.getDashboard({
      start_date: prev.start.iso,
      end_date: prev.end.iso,
      service_type: as100Data.serviceTypeMatrix[1].code,
      currency_type: as100Data.currencyFilterMatrix[1].paramVal,
    });

    expect(baseRes.status()).toBe(HTTP_STATUS_CODE.OK);
    expect(filteredRes.status()).toBe(HTTP_STATUS_CODE.OK);

    const baseBody = await baseRes.json();
    const filteredBody = await filteredRes.json();
    expect(filteredBody.overall_summary).toEqual(baseBody.overall_summary);
    expect(filteredBody.period_summary).toEqual(baseBody.period_summary);
  });

  test("[AS100-API-30] Verify internal total_revenue & gross_profit formula", async () => {
    const res = await api.getDashboard();
    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    const { overall_summary: o, period_summary: p } = await res.json();

    const checkFormula = (s) => {
      expect(s.total_revenue.value).toBe(
        s.non_karaoke_revenue.value + s.karaoke_revenue.value + s.familia_revenue.value
      );
      expect(s.gross_profit.value).toBe(
        s.total_revenue.value - (s.store_fee.value + s.karaoke_fee.value) - (s.streamer_reward.value + s.agency_reward.value)
      );
    };
    checkFormula(o);
    checkFormula(p);
  });

  // =========================================================================
  // 3. API 2 & 3: STORE FEES (AS100-API-37 .. AS100-API-45)
  // =========================================================================
  test("[AS100-API-37][AS100-API-38] GET & PUT /store-fees/{platform} + DB Persistence", async () => {
    const getRes = await api.getStoreFees();
    expect(getRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const { rates } = await getRes.json();
    expect(rates).toHaveProperty("APPLE");
    expect(rates).toHaveProperty("GOOGLE");
    expect(rates).toHaveProperty("GMO");

    const testRate = generateRandomNumber(1, 50) + 0.5;
    const putRes = await api.updateStoreFee("APPLE", { rate: testRate });
    expect(putRes.status()).toBe(HTTP_STATUS_CODE.OK);

    const verifyRes = await api.getStoreFees();
    const verifyBody = await verifyRes.json();
    expect(Number(verifyBody.rates.APPLE)).toBe(testRate);
  });

  for (const tc of apiAs100Data.apiStoreFeeBoundaryValidMatrix) {
    test(`[${tc.tcId}] PUT /store-fees/${tc.platform} Boundary Valid rate=${tc.rate}`, async () => {
      const res = await api.updateStoreFee(tc.platform, { rate: tc.rate });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  }

  for (const tc of apiAs100Data.apiStoreFeeNegativeMatrix) {
    test(`[${tc.tcId}] PUT /store-fees/${tc.platform} Negative: ${tc.desc}`, async () => {
      const res = await api.updateStoreFee(tc.platform, tc.payload);
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
    });
  }

  // =========================================================================
  // 4. API 4 & 5: MODAL AS101 (AS100-API-46 .. AS100-API-53)
  // =========================================================================
  test("[AS100-API-46][AS100-API-50][AS100-API-51] GET /store-transactions & PUT /fees Negative", async () => {
    const listRes = await api.getStoreTransactions({
      page: 1,
      items_per_page: COMMON_PAGINATION.defaultItemsPerPage,
    });
    expect(listRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const listBody = await listRes.json();
    const token = listBody.snapshot?.token;

    // Chưa chọn dòng nào -> MSG247
    const emptyRes = await api.bulkUpdateStoreTransactionsFees({
      rate: Number(as100Data.routes.defaultModalRate),
      snapshot_token: token,
      row_keys: [],
      all_matching: false,
    });
    expect(emptyRes.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    // Invalid snapshot_token
    const badTokRes = await api.bulkUpdateStoreTransactionsFees({
      rate: Number(as100Data.routes.defaultModalRate),
      snapshot_token: `invalid_${generateRandomString(10)}`,
      row_keys: [`key_${generateRandomString(6)}`],
    });
    expect(badTokRes.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
  });

  // =========================================================================
  // 5. API 6: CSV EXPORT (AS100-API-54 .. AS100-API-58)
  // =========================================================================
  test("[AS100-API-54..56] Export CSV with snapshot_token (21 columns) & missing snapshot_token", async () => {
    // Thiếu snapshot_token -> 422
    const noTokRes = await api.exportCsv({});
    expect(noTokRes.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    // Có snapshot_token -> 200 & 21 cột tiếng Nhật
    const dashRes = await api.getDashboard();
    const { snapshot } = await dashRes.json();

    const csvRes = await api.exportCsv({ snapshot_token: snapshot.token });
    expect(csvRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const csvText = await csvRes.text();
    const headerLine = csvText.split(/\r?\n/)[0].replace(/^\uFEFF/, "").replace(/\s+（/g, "（");
    for (const col of as100Data.csvExpectedHeaders) {
      expect(headerLine).toContain(col);
    }
  });
});
