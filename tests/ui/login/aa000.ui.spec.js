import { test, expect } from '../../../src/fixtures/baseTest.js';
import { AA000Page, LoginPage } from '../../../src/pages/login/AA000Page.js';
import { aa000Data, loginData } from '../../../src/test-data/login/aa000Data.js';

/**
 * UI LOGIN SUITE
 * Case 1 - 18: Chỉ test thao tác DOM, nhập liệu, hiển thị giao diện
 * Không gọi API -> Không cần authAPI
 */
test.describe.serial('UI Login Suite: DOM UI Interaction Checks', () => {
  let sharedPage;
  let loginPage;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(60000);
    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: { cookies: [], origins: [] },
      httpCredentials: process.env.BASIC_AUTH_USER
        ? {
            username: process.env.BASIC_AUTH_USER,
            password: process.env.BASIC_AUTH_PASS,
          }
        : undefined,
    });
    sharedPage = await context.newPage();
    loginPage = new LoginPage(sharedPage);
    await loginPage.goto();
  });

  test.afterAll(async () => {
    if (sharedPage) await sharedPage.close();
  });

  test.beforeEach(async () => {
    if (!sharedPage.url().includes(loginData.url)) {
      await loginPage.goto();
    } else {
      await loginPage.accountInput.fill("").catch(() => {});
      await loginPage.passwordInput.fill("").catch(() => {});
    }
  });

  test('Case 1: Verify login form display', async () => {
    await expect(loginPage.accountInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('Case 2: Email input accepts letters', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.alphabet);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.alphabet);
  });

  test('Case 3: Email input accepts numbers', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.numeric);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.numeric);
  });

  test('Case 4: Email input accepts special characters', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.specialCharacters);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.specialCharacters);
  });

  test('Case 5: Email input accepts email with leading/trailing spaces', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.spaceBeginEnd);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.spaceBeginEnd);
  });

  test('Case 6: Email input accepts email with spaces in the middle', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.spaceBetween);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.spaceBetween);
  });

  test('Case 7: Email input accepts email missing @ symbol', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.missingAt);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.missingAt);
  });

  test('Case 8: Email input accepts email missing domain', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.missingDomain);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.missingDomain);
  });

  test('Case 9: Email input accepts email missing local part', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.missingLocalPart);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.missingLocalPart);
  });

  test('Case 10: Email input accepts email with two @ symbols', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.duplicateAt);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.duplicateAt);
  });

  test('Case 11: Email input accepts email with invalid domain', async () => {
    await loginPage.accountInput.fill(loginData.validateEmail.invalidDomain);
    await expect(loginPage.accountInput).toHaveValue(loginData.validateEmail.invalidDomain);
  });

  test('Case 12: Password input accepts letters', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.alphabet);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.alphabet);
  });

  test('Case 13: Password input accepts numbers', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.numeric);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.numeric);
  });

  test('Case 14: Password input accepts special characters', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.specialCharacters);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.specialCharacters);
  });

  test('Case 15: Password input accepts password with leading/trailing spaces', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.spaceBeginEnd);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.spaceBeginEnd);
  });

  test('Case 16: Password input accepts password with spaces', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.space);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.space);
  });

  test('Case 17: Password input accepts long input', async () => {
    await loginPage.passwordInput.fill(loginData.validatePassword.longPassword);
    await expect(loginPage.passwordInput).toHaveValue(loginData.validatePassword.longPassword);
  });

  test('Case 18: Verify clicking Forgot password hyperlink', async () => {
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(async () => {
      if (!sharedPage.url().includes(loginData.forgotPasswordScreen.url)) {
        await loginPage.forgotPasswordLink.click().catch(() => {});
        const confirmBtn = sharedPage.getByRole('button', {
          name: loginData.forgotPasswordScreen.confirmButton,
        });
        if (await confirmBtn.isVisible({ timeout: loginData.timeouts.shortCheck }).catch(() => false)) {
          await confirmBtn.click().catch(() => {});
        }
      }
      await expect(sharedPage).toHaveURL(
        new RegExp(loginData.forgotPasswordScreen.url),
      );
    }).toPass({ timeout: loginData.timeouts.pollingLong });
  });

});
