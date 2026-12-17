import { expect } from "@playwright/test";
import { aa000Data, loginData, ERROR_MESSAGES } from "../../test-data/login/aa000Data.js";
import { ENDPOINTS } from "../../config/endpoint.js";
import { HTTP_STATUS_CODE } from "../../utils/constants.js";

export class AA000Page {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    this.accountInput = page.getByRole("textbox", {
      name: loginData.items.email,
    });
    this.passwordInput = page.getByRole("textbox", {
      name: loginData.items.password,
    });
    this.loginButton = page.getByRole("button", {
      name: loginData.items.loginButton,
      exact: true,
    });
    this.forgotPasswordLink = page.getByRole("link", {
      name: loginData.items.forgotPassword,
      exact: true,
    });

    this.toastErrorMsg = page.getByText(loginData.messages.invalidCredentials);
    this.rateLimitErrorMsg = page.getByText(loginData.messages.rateLimited);
    this.rateLimitJaErrorMsg = page.getByText(loginData.messages.rateLimitedJa);
    this.anyAuthErrorMsg = this.toastErrorMsg
      .or(this.rateLimitErrorMsg)
      .or(this.rateLimitJaErrorMsg);
    this.toastNotifications = page.locator(
      loginData.selectors.toastNotifications,
    );
  }

  async goto() {
    try {
      await this.page.goto(loginData.url, { waitUntil: "domcontentloaded" });
      await this.accountInput.waitFor({ state: "visible", timeout: loginData.timeouts.elementVisible });
      await this.loginButton.waitFor({ state: "visible", timeout: loginData.timeouts.elementVisible });
    } catch {
      await this.page.waitForTimeout(loginData.timeouts.retryDelay);
      await this.page.goto(loginData.url, { waitUntil: "domcontentloaded" });
      await this.accountInput.waitFor({ state: "visible", timeout: loginData.timeouts.elementVisible });
      await this.loginButton.waitFor({ state: "visible", timeout: loginData.timeouts.elementVisible });
    }

    // Đảm bảo Next.js React hydration hoàn tất và gắn xong event listener
    await this.page
      .waitForFunction(
        (sel) => {
          const input = document.querySelector(sel.input);
          const btn =
            document.querySelector(sel.submitButton) ||
            document.querySelector(sel.fallbackButton);
          return Boolean(
            input &&
              Object.keys(input).some((k) => k.startsWith("__reactFiber")) &&
              btn &&
              Object.keys(btn).some((k) => k.startsWith("__reactFiber")),
          );
        },
        loginData.selectors.hydration,
        { timeout: loginData.timeouts.hydrationWait },
      )
      .catch(() => null);
  }

  async login(account, password) {
    if (account !== undefined) {
      await this.accountInput.fill(account);
      if (account) {
        await expect(this.accountInput)
          .toHaveValue(account, { timeout: loginData.timeouts.inputFill })
          .catch(async () => {
            await this.accountInput.click();
            await this.accountInput.fill(account);
          });
      }
    }
    if (password !== undefined) {
      await this.passwordInput.fill(password);
      if (password) {
        await expect(this.passwordInput)
          .toHaveValue(password, { timeout: loginData.timeouts.inputFill })
          .catch(async () => {
            await this.passwordInput.click();
            await this.passwordInput.fill(password);
          });
      }
    }

    // Guard: React hydration in Next.js can reset inputs if mounting coincided with fill
    if (account && (await this.accountInput.inputValue()) !== account) {
      await this.accountInput.fill(account);
    }
    if (password && (await this.passwordInput.inputValue()) !== password) {
      await this.passwordInput.fill(password);
    }

    let loginResponse = null;
    try {
      const loginRespPromise = this.page.waitForResponse(
        (resp) => resp.url().includes(ENDPOINTS.AUTH.LOGIN),
        { timeout: loginData.timeouts.loginResponse },
      );
      await this.loginButton.click();
      loginResponse = await loginRespPromise;
    } catch {
      // Nếu click đầu tiên bị trôi do React chưa hydrate xong onSubmit, click lại lần 2
      try {
        const retryRespPromise = this.page.waitForResponse(
          (resp) => resp.url().includes(ENDPOINTS.AUTH.LOGIN),
          { timeout: loginData.timeouts.loginResponseRetry },
        );
        await this.loginButton.click();
        loginResponse = await retryRespPromise;
      } catch {}
    }

    if (loginResponse) {
      const status = loginResponse.status();
      if (status !== HTTP_STATUS_CODE.OK) {
        const respText = await loginResponse.text().catch(() => "");
        console.error(
          `\n[LOGIN API ERROR] Status: ${status}, Body: ${respText}\n`,
        );
      }
    }

    return loginResponse;
  }

  async verifyLoginSuccess(expectedTitle) {
    let clientAuthError = null;
    let clientAuthErrorAt = 0;
    let checkInterval = null;
    const errorHandler = (msg) => {
      const text = msg.text();
      if (
        text.includes(ERROR_MESSAGES.FIREBASE_LOGIN_ERROR_JA) ||
        text.includes("auth/network-request-failed")
      ) {
        clientAuthError = text;
        if (!clientAuthErrorAt) {
          clientAuthErrorAt = Date.now();
        }
      }
    };
    this.page.on("console", errorHandler);

    try {
      const waitAuth = Promise.all([
        expect(this.page).not.toHaveURL(new RegExp(loginData.url), {
          timeout: loginData.timeouts.redirect,
        }),
        expectedTitle
          ? expect(this.page).toHaveTitle(expectedTitle, {
              timeout: loginData.timeouts.redirect,
            })
          : Promise.resolve(),
      ]);

      const abortOnClientError = new Promise((_, reject) => {
        checkInterval = setInterval(() => {
          if (
            clientAuthError &&
            Date.now() - clientAuthErrorAt >= 2000 &&
            this.page.url().includes(loginData.url)
          ) {
            clearInterval(checkInterval);
            reject(
              new Error(`[CLIENT FIREBASE AUTH FAILED]: ${clientAuthError}`),
            );
          }
        }, 150);
      });

      await Promise.race([waitAuth, abortOnClientError]);
    } catch (e) {
      const texts = await this.toastNotifications.allInnerTexts().catch(() => []);
      const uniqueTexts = [
        ...new Set(texts.map((t) => (t || "").trim()).filter(Boolean)),
      ];
      console.error("\n[LOGIN FAILED - URL]:", this.page.url());
      console.error("[LOGIN FAILED - TOASTS]:", uniqueTexts, "\n");
      throw e;
    } finally {
      if (checkInterval) clearInterval(checkInterval);
      this.page.off("console", errorHandler);
    }
  }
}

export { AA000Page as AA000LoginPage, AA000Page as LoginPage };
