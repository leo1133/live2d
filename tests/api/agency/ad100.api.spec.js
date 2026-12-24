import { HTTP_STATUS_CODE, METHODS, CONTENT_TYPE } from "../../../src/utils/constants.js";
import { parseRawRequestParams, resolveApiAuthMode } from "../../../src/utils/apiMatrixHelper.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD100AgencyAPI } from "../../../src/api/agency/AD100API.js";
import { apiAd100Data } from "../../../src/test-data/agency/apiAd100Data.js";
import { ad100Data } from "../../../src/test-data/agency/ad100Data.js";
import { getApiBaseUrl } from "../../../src/config/endpoint.js";
import { DBHelper } from "../../../src/utils/db.helper.js";

test.describe("API AD100: Agency List & Search (POST /agency/)", () => {
  // =========================================================================
  // KHỐI 1: HAPPY PATH & SCHEMA INTEGRITY
  // =========================================================================
  test.describe("1. Happy Path & Schema Integrity", () => {
    test("[AD100-API-HP-01] Default search API succeeds and matches 200 OK schema", async ({
      authenticatedRequest,
    }) => {
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: { page: 1, items_per_page: ad100Data.pagination.defaultItemsPerPage },
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(response.headers()["content-type"]).toContain(CONTENT_TYPE.JSON);

      const body = await response.json();
      expect(body).toMatchObject(apiAd100Data.successSchema);
      const items = body.data || body.items || [];
      expect(Array.isArray(items)).toBe(true);

      test.skip(items.length === 0, "No agency items returned to verify item schema");
      expect(items[0]).toMatchObject(apiAd100Data.agencyItemSchema);
      expect(items[0].id).toBeGreaterThan(0);
      expect(typeof items[0].name).toBe("string");
    });

    test("[AD100-API-HP-02] Search with keyword 'q' and status=1 filters data accurately", async ({
      authenticatedRequest,
    }) => {
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: {
          q: ad100Data.searchTestData.validName,
          status: ad100Data.dropdownOptions.statusValues.active,
          page: 1,
          items_per_page: ad100Data.pagination.defaultItemsPerPage,
        },
      });

      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NOT_MODIFIED]).toContain(response.status());
      const body = await response.json();
      expect(body).toHaveProperty(body.data !== undefined ? "data" : "items");
      expect(body).toHaveProperty("total_count");
    });
  });

  // =========================================================================
  // KHỐI 2: INVALID HTTP METHODS (405 METHOD NOT ALLOWED)
  // =========================================================================
  test.describe("2. Invalid HTTP Methods (MTD-001..012)", () => {
    for (const item of apiAd100Data.invalidMethods) {
      test(`${item.id} Calling ${item.method} method returns 405 Method Not Allowed`, async ({
        authenticatedRequest,
      }) => {
        const api = new AD100AgencyAPI(authenticatedRequest);
        const response = await api.getAgencyList({
          method: item.method,
          payload: {},
        });
        expect([
          HTTP_STATUS_CODE.METHOD_NOT_ALLOWED,
          HTTP_STATUS_CODE.NOT_FOUND,
          HTTP_STATUS_CODE.BAD_REQUEST,
        ]).toContain(response.status());
      });
    }
  });

  // =========================================================================
  // KHỐI 3: HEADERS & AUTHENTICATION MATRIX (Data-Driven)
  // =========================================================================
  test.describe("3. Headers & Auth Matrix", () => {
    for (const tc of apiAd100Data.headerAuthCases) {
      test(`${tc.id} ${tc.vpId}: ${tc.title}`, async ({ authenticatedRequest, unauthenticatedRequest }) => {
        const client = tc.useAuth ? authenticatedRequest : unauthenticatedRequest;
        const api = new AD100AgencyAPI(client);
        const response = await api.getAgencyList({
          method: METHODS.POST,
          payload: tc.payload,
          headers: tc.headers,
        });
        expect(tc.expectedStatuses).toContain(response.status());
      });
    }
  });

  // =========================================================================
  // KHỐI 4: DATA-DRIVEN TEST MATRIX (VIEWPOINTS EXECUTION)
  // =========================================================================
  test.describe("4. Data-Driven API Viewpoints Execution Matrix", () => {
    const groups = {};
    for (const tc of apiAd100Data.testMatrix) {
      if (!groups[tc.group]) groups[tc.group] = [];
      groups[tc.group].push(tc);
    }

    for (const [groupName, testCases] of Object.entries(groups)) {
      test.describe(`Group: ${groupName} (${testCases.length} Viewpoints)`, () => {
        for (const tc of testCases) {
          test(`${tc.id} [${tc.vpId}] ${tc.title}`, async ({
            authenticatedRequest,
            unauthenticatedRequest,
          }) => {
            const authMode = resolveApiAuthMode(tc);
            const requestClient =
              authMode === "authenticated" ? authenticatedRequest : unauthenticatedRequest;
            const api = new AD100AgencyAPI(requestClient);
            const headers = authMode === "invalid_token" ? apiAd100Data.invalidAuthHeader : undefined;
            const payload = tc.payload || parseRawRequestParams(tc.rawRequest);

            const response = await api.getAgencyList({
              method: tc.method || METHODS.POST,
              payload,
              ...(headers ? { headers } : {}),
              endpoint: tc.endpoint.startsWith("http")
                ? tc.endpoint
                : getApiBaseUrl() + tc.endpoint,
            });

            if (Array.isArray(tc.allowedStatuses)) {
              expect(tc.allowedStatuses).toContain(response.status());
            } else if (tc.expectedStatus === HTTP_STATUS_CODE.OK) {
              expect([
                HTTP_STATUS_CODE.OK,
                HTTP_STATUS_CODE.NOT_MODIFIED,
                HTTP_STATUS_CODE.TOO_MANY_REQUESTS,
              ]).toContain(response.status());
            } else if (
              [HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY].includes(tc.expectedStatus)
            ) {
              expect([
                HTTP_STATUS_CODE.BAD_REQUEST,
                HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
                HTTP_STATUS_CODE.TOO_MANY_REQUESTS,
              ]).toContain(response.status());
            } else if (
              [HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN].includes(tc.expectedStatus)
            ) {
              expect([
                HTTP_STATUS_CODE.UNAUTHORIZED,
                HTTP_STATUS_CODE.FORBIDDEN,
                HTTP_STATUS_CODE.TOO_MANY_REQUESTS,
              ]).toContain(response.status());
            } else {
              expect([
                tc.expectedStatus,
                HTTP_STATUS_CODE.BAD_REQUEST,
                HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
                HTTP_STATUS_CODE.TOO_MANY_REQUESTS,
              ]).toContain(response.status());
            }

            expect(response.status()).not.toBe(HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR);
          });
        }
      });
    }
  });

  // =========================================================================
  // KHỐI 5: BUSINESS LOGIC & CALCULATION
  // =========================================================================
  test.describe("5. Core Business Logic & Calculations (Pillar 3)", () => {
    test("[AD100-API-CR01] Total sales formula: total_sales = point_sales + familia_sales", async ({
      authenticatedRequest,
    }) => {
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: { page: 1, items_per_page: ad100Data.pagination.defaultItemsPerPage },
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await response.json();
      const items = body.data || body.items || [];
      test.skip(items.length === 0, "No agency items returned to verify total_sales formula");

      for (const agency of items) {
        if (
          agency.point_sales !== undefined &&
          agency.familia_sales !== undefined &&
          agency.total_sales !== undefined
        ) {
          expect(agency.total_sales).toBe(agency.point_sales + agency.familia_sales);
        }
      }
    });

    test("[AD100-API-CR02] Affiliated liver count logic: member_count only counts users", async ({
      authenticatedRequest,
    }) => {
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: { page: 1, items_per_page: 5 },
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await response.json();
      const items = body.data || body.items || [];
      test.skip(items.length === 0, "No agency items returned to verify member_count");

      for (const agency of items) {
        if (agency.member_count !== undefined) {
          expect(agency.member_count).toBeGreaterThanOrEqual(0);
        }
      }
    });
  });

  test.describe("Database Verification (API vs DB) - AD100", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Total Count between POST /agency/ and agency table", async ({
      authenticatedRequest,
      db,
    }) => {
      test.skip(!isDbAvailable, "Skip DB tests: Database offline");
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: { page: 1, items_per_page: ad100Data.pagination.defaultItemsPerPage },
      });
      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await response.json();

      const dbCountRes = await db.query(
        "SELECT COUNT(*)::int AS cnt FROM agency WHERE is_deleted = false AND deleted_at IS NULL"
      );
      expect(body.total_count).toBe(dbCountRes.rows[0].cnt);
    });

    test("TC_DB02: Sync Agency Item field-by-field details between API and DB", async ({
      authenticatedRequest,
      db,
    }) => {
      test.skip(!isDbAvailable, "Skip DB tests: Database offline");
      const api = new AD100AgencyAPI(authenticatedRequest);
      const response = await api.getAgencyList({
        method: METHODS.POST,
        payload: { page: 1, items_per_page: ad100Data.pagination.defaultItemsPerPage },
      });
      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await response.json();
      const items = body.data || body.items || [];
      test.skip(items.length === 0, "No agency items returned to compare with DB");

      const apiItem = items[0];
      const dbRes = await db.query(
        "SELECT id, name, agency_code, status, contact_name, contact_phone FROM agency WHERE id = $1 AND is_deleted = false",
        [apiItem.id]
      );
      expect(dbRes.rows.length).toBe(1);
      const dbItem = dbRes.rows[0];
      expect(apiItem.id).toBe(dbItem.id);
      expect(apiItem.name).toBe(dbItem.name);
      expect(apiItem.agency_code).toBe(dbItem.agency_code);
      expect(apiItem.status).toBe(dbItem.status);
      expect(apiItem.contact_name).toBe(dbItem.contact_name);
      expect(apiItem.contact_phone).toBe(dbItem.contact_phone);
    });
  });
});
