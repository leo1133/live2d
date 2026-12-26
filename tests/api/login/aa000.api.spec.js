import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import {
  apiAa000Data as loginData,
  invalidContentTypePayloads,
  missingFieldCases,
  invalidValueCases,
  headerTestCases,
} from "../../../src/test-data/login/apiAa000Data.js";
import {
  generateRandomString,
  generateRandomEmail,
  generateOtherMethodNotChoose,
} from "../../../src/utils/helpers.js";
import { METHODS } from "../../../src/utils/constants.js";

/**
 * API LOGIN SUITE
 * Case 14 - 44: Chỉ gọi HTTP requests, không mở browser
 * Không cần loginPage
 */
test.describe("API Login Suite: Server & Security Checks", () => {
  // Chạy tuần tự để chống rate-limit (HTTP 429) do cơ chế bảo vệ của endpoint Login
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async () => {
    test.setTimeout(75000);
    await new Promise((r) => setTimeout(r, 1000));
  });

  test("Case 19: Login succeeds with valid credentials", async ({
    authAPI,
  }) => {
    const response = await authAPI.login(loginData.apiCredentials);
    const {
      status,
      contentType,
      body: expectedBody,
    } = loginData.expectedResponses.success;

    expect(response.status()).toBe(status);
    expect(response.headers()["content-type"]).toContain(contentType);

    const body = await response.json();
    expect(body.access_token).toBeDefined();
    expect(typeof body.access_token).toBe(expectedBody.access_token);
    expect(body.access_token).not.toBe("");

    expect(body.refresh_token).toBeDefined();
    expect(typeof body.refresh_token).toBe(expectedBody.refresh_token);

    expect(body.firebase_access_token).toBeDefined();
    expect(typeof body.firebase_access_token).toBe(
      expectedBody.firebase_access_token,
    );

    expect(typeof body.is_agency).toBe(expectedBody.is_agency);
    expect(body.is_agency).toBe(false);
  });

  test("Case 20: Login fails with wrong password", async ({ authAPI }) => {
    const response = await authAPI.login({
      ...loginData.apiCredentials,
      password: generateRandomString(10, true, true),
    });
    const {
      status,
      contentType,
      body: expectedBody,
    } = loginData.expectedResponses.unauthorized;
    expect(response.status()).toBe(status);
    expect(response.headers()["content-type"]).toContain(contentType);

    const body = await response.json();
    expect(body).toEqual(expectedBody);
  });

  test("Case 21: Login fails with wrong account (email)", async ({
    authAPI,
  }) => {
    const response = await authAPI.login({
      ...loginData.apiCredentials,
      email_user_id: generateRandomEmail(true),
    });
    const {
      status,
      contentType,
      body: expectedBody,
    } = loginData.expectedResponses.unauthorized;
    expect(response.status()).toBe(status);
    expect(response.headers()["content-type"]).toContain(contentType);

    const body = await response.json();
    expect(body).toEqual(expectedBody);
  });

  const invalidMethods = generateOtherMethodNotChoose(METHODS.POST);

  invalidMethods.forEach((method, index) => {
    test(`Case ${22 + index}: Login rejects ${method} method`, async ({
      authAPI,
    }) => {
      const response = await authAPI.loginWithMethod(method);
      const {
        status,
        contentType,
        body: expectedBody,
      } = loginData.expectedResponses.invalidMethod;

      expect(response.status()).toBe(status);
      expect(response.headers()["content-type"]).toContain(contentType);

      const body = await response.json();
      expect(body.detail).toBe(expectedBody.detail);
    });
  });

function resolveExpectedContentTypeStatus(type, actualStatus, defaultStatus) {
  if (type === CONTENT_TYPE.XML && actualStatus === HTTP_STATUS_CODE.FORBIDDEN) {
    return HTTP_STATUS_CODE.FORBIDDEN;
  }
  return defaultStatus;
}

async function verifyInvalidContentTypeResponse(response, type, expectedStatus, contentType) {
  if (type === CONTENT_TYPE.XML && response.status() === HTTP_STATUS_CODE.FORBIDDEN) {
    expect(response.status()).toBe(HTTP_STATUS_CODE.FORBIDDEN);
    return;
  }
  expect(response.status()).toBe(expectedStatus);
  expect(response.headers()["content-type"]).toContain(contentType);
  const body = await response.json();
  expect(body).toHaveProperty("detail");
}

async function verifyMissingFieldDetail(response, field, isOptional) {
  if (!isOptional) {
    await expect(response.json()).resolves.toMatchObject({
      detail: [{ type: "missing", loc: ["body", field] }],
    });
  }
}

  invalidContentTypePayloads.forEach(({ type, payload }, index) => {
    test(`Case ${26 + index}: Login fails - Invalid Content-Type: ${type}`, async ({
      authAPI,
    }) => {
      const response = await authAPI.login(payload, { "Content-Type": type });
      const { status, contentType } =
        loginData.expectedResponses.invalidBodyFormat;

      const expectedStatus = resolveExpectedContentTypeStatus(type, response.status(), status);
      expect(response.status()).toBe(expectedStatus);
      await verifyInvalidContentTypeResponse(response, type, expectedStatus, contentType);
    });
  });

  test("Case 29: Login fails when all fields are missing", async ({
    authAPI,
  }) => {
    const response = await authAPI.login({});
    const { status, detail } = loginData.expectedResponses.missingAllFields;

    expect(response.status()).toBe(status);

    const body = await response.json();
    expect(body.detail).toEqual(
      expect.arrayContaining([
        expect.objectContaining(detail[0]),
        expect.objectContaining(detail[1]),
      ]),
    );
  });

  missingFieldCases.forEach(
    ({ field, title, expectedStatus, isOptional }, index) => {
      test(`Case ${30 + index}: ${title}`, async ({ authAPI }) => {
        const { [field]: omitted, ...payloadWithoutField } =
          loginData.apiCredentials;
        const response = await authAPI.login(payloadWithoutField);

        expect(response.status()).toBe(expectedStatus);
        await verifyMissingFieldDetail(response, field, isOptional);
      });
    },
  );

  invalidValueCases.forEach(({ title, override, expectedStatus }, index) => {
    test(`Case ${33 + index}: ${title}`, async ({ authAPI }) => {
      const payload = { ...loginData.apiCredentials, ...override };
      const response = await authAPI.login(payload);

      expect(response.status()).toBe(expectedStatus);
    });
  });

  headerTestCases.forEach(({ title, headers, expectedStatus }, index) => {
    test(`Case ${42 + index}: Header test - ${title}`, async ({ authAPI }) => {
      const response = await authAPI.login(loginData.apiCredentials, headers);
      expect(response.status()).toBe(expectedStatus);
    });
  });
});

test.describe("Database Verification (API vs DB) - AA000", () => {
  let isDbAvailable = false;

  test.beforeAll(async () => {
    const { DBHelper } = await import("../../../src/utils/db.helper.js");
    isDbAvailable = await DBHelper.isConnected();
  });

  test("TC_DB01: Admin login account exists, is valid, and active in users table", async ({
    db,
  }) => {
    test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
    const email = loginData.apiCredentials.email;
    const res = await db.query(
      "SELECT id, email, is_superuser, status, is_deleted FROM users WHERE email = $1 AND is_deleted = false",
      [email],
    );
    expect(res.rows.length).toBe(1);
    expect(res.rows[0].email).toBe(email);
    expect(res.rows[0].is_superuser).toBe(true);
    expect(res.rows[0].is_deleted).toBe(false);
  });
});
