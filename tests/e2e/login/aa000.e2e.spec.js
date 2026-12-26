import { test, expect } from "../../../src/fixtures/baseTest.js";
import { loginData } from "../../../src/test-data/login/aa000Data.js";
import { apiAa000Data } from "../../../src/test-data/login/apiAa000Data.js";
import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import {
  generateRandomEmail,
  generateRandomString,
} from "../../../src/utils/helpers.js";

const cooldown = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function verifyLoginOutcomeWithRetry(page, loginPage, apiStatus, identifier, password, caseLabel) {
  if (apiStatus !== HTTP_STATUS_CODE.OK) {
    await expect(loginPage.toastErrorMsg).toBeVisible();
    return;
  }
  try {
    await loginPage.verifyLoginSuccess(loginData.credentials.textLoginSuccess);
  } catch {
    console.warn(`Retrying UI login in ${caseLabel} after transient delay...`);
    await cooldown(loginData.timeouts.uiSettle);
    await page.context().clearCookies();
    await page
      .evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      })
      .catch(() => {});
    await loginPage.goto();
    await loginPage.login(identifier, password);
    await loginPage.verifyLoginSuccess(loginData.credentials.textLoginSuccess);
  }
}

// Ensure login E2E suite starts with a clean unauthenticated browser
test.use({ storageState: { cookies: [], origins: [] } });

/**
 * E2E LOGIN SUITE
 * Case 50 - 57: Kết hợp API (verify trạng thái hệ thống) + UI (verify giao diện người dùng)
 * Cả authAPI và loginPage đều được dùng
 */
test.describe("E2E Login Suite: Full UI + API Integration", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeEach(async () => {
    test.setTimeout(60000);
  });

  const baseApiPayload = {
    email_user_id: apiAa000Data.apiCredentials.email_user_id,
    password: apiAa000Data.apiCredentials.password,
    login_type: apiAa000Data.apiCredentials.login_type,
  };

  test("Case 50: Login succeeds with Email", async ({
    page,
    authAPI,
    loginPage,
  }) => {
    const [apiResponse] = await Promise.all([
      authAPI.login(baseApiPayload),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.OK);

    await loginPage.login(
      loginData.credentials.account,
      loginData.credentials.password,
    );

    await verifyLoginOutcomeWithRetry(
      page,
      loginPage,
      apiResponse.status(),
      loginData.credentials.account,
      loginData.credentials.password,
      "Case 50",
    );
  });

  test("Case 51: Login succeeds with ID", async ({
    page,
    authAPI,
    loginPage,
  }) => {
    await cooldown(loginData.timeouts.uiSettle);

    const idPayload = {
      ...baseApiPayload,
      email_user_id: process.env.ADMIN_ID,
    };
    const [apiResponse] = await Promise.all([
      authAPI.login(idPayload),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.OK);

    await loginPage.login(
      loginData.credentials.accountId,
      loginData.credentials.password,
    );

    await verifyLoginOutcomeWithRetry(
      page,
      loginPage,
      apiResponse.status(),
      loginData.credentials.accountId,
      loginData.credentials.password,
      "Case 51",
    );
  });

  test("Case 52: Login fails with wrong password", async ({
    authAPI,
    loginPage,
  }) => {
    await cooldown(loginData.timeouts.uiSettle);
    const wrongPassword = generateRandomString(10, true, true);

    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        password: wrongPassword,
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);

    await loginPage.login(loginData.credentials.account, wrongPassword);
    await expect(loginPage.anyAuthErrorMsg).toBeVisible();
  });

  test("Case 53: Login fails with wrong email", async ({
    authAPI,
    loginPage,
  }) => {
    await cooldown(loginData.timeouts.uiSettle);
    const wrongEmail = generateRandomEmail(true);

    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        email_user_id: wrongEmail,
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);

    await loginPage.login(wrongEmail, loginData.credentials.password);
    await expect(loginPage.anyAuthErrorMsg).toBeVisible();
  });

  test("Case 54: Login fails with both wrong email and password", async ({
    authAPI,
    loginPage,
  }) => {
    await cooldown(loginData.timeouts.uiSettle);
    const wrongEmail = generateRandomEmail(true);
    const wrongPassword = generateRandomString(10, true, true);

    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        email_user_id: wrongEmail,
        password: wrongPassword,
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);

    await loginPage.login(wrongEmail, wrongPassword);
    await expect(loginPage.anyAuthErrorMsg).toBeVisible();
  });

  test("Case 55: Empty Email - API rejects 422, UI shows required error", async ({
    page,
    authAPI,
    loginPage,
  }) => {
    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        email_user_id: "",
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    await loginPage.passwordInput.fill(loginData.credentials.password);
    await loginPage.loginButton.click();
    await expect(async () => {
      if (
        !(await page
          .getByText(loginData.messages.accountRequired)
          .isVisible())
      ) {
        await loginPage.loginButton.click().catch(() => {});
      }
      await expect(
        page.getByText(loginData.messages.accountRequired),
      ).toBeVisible();
    }).toPass({ timeout: loginData.timeouts.polling });
  });

  test("Case 56: Empty Password - API rejects 422, UI shows required error", async ({
    page,
    authAPI,
    loginPage,
  }) => {
    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        password: "",
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    await loginPage.accountInput.fill(loginData.credentials.account);
    await loginPage.loginButton.click();
    await expect(async () => {
      if (
        !(await page
          .getByText(loginData.messages.passwordRequired)
          .isVisible())
      ) {
        await loginPage.loginButton.click().catch(() => {});
      }
      await expect(
        page.getByText(loginData.messages.passwordRequired),
      ).toBeVisible();
    }).toPass({ timeout: loginData.timeouts.polling });
  });

  test("Case 57: Empty Email and Password - API 422, UI shows both errors", async ({
    page,
    authAPI,
    loginPage,
  }) => {
    const [apiResponse] = await Promise.all([
      authAPI.login({
        ...baseApiPayload,
        email_user_id: "",
        password: "",
      }),
      loginPage.goto(),
    ]);
    expect(apiResponse.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);

    await loginPage.loginButton.click();
    await expect(async () => {
      if (
        !(await page
          .getByText(loginData.messages.accountRequired)
          .isVisible())
      ) {
        await loginPage.loginButton.click().catch(() => {});
      }
      await expect(
        page.getByText(loginData.messages.accountRequired),
      ).toBeVisible();
      await expect(
        page.getByText(loginData.messages.passwordRequired),
      ).toBeVisible();
    }).toPass({ timeout: loginData.timeouts.polling });
  });
});
