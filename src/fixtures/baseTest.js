import { HTTP_STATUS_CODE } from "../utils/constants.js";
import { test as base } from '@playwright/test';
import { AA000Page as LoginPage } from '../pages/login/AA000Page.js';
import {
  SidebarComponent,
  BreadcrumbComponent,
  ToastComponent,
  ConfirmModalComponent,
} from '../components/index.js';
import { AA000API as AuthAPI } from '../api/login/AA000API.js';
import { ENDPOINTS, getApiBaseUrl, getApiTokenFile, getEnv, getUiSessionFile } from '../config/endpoint.js';
import { DataDiscovery } from '../utils/dataDiscovery.js';
import fs from "fs";
import path from "path";

const authDir = path.join(process.cwd(), "tests", "auth");
const authFile = getApiTokenFile();

let inMemoryToken = null;

export class CustomApiClient {
  constructor(requestContext, isAuthRequest = true) {
    this.requestContext = requestContext;
    this.isAuthRequest = isAuthRequest;
  }

  async handleRequest(requestFn) {
    let response = await requestFn();
    let retries = 0;
    let totalWaited = 0;
    const MAX_TOTAL_WAIT_MS = 45000;
    // Tự động thử lại với Exponential Backoff + Jitter nếu gặp lỗi mạng tạm thời hoặc rate-limit (429/502/503/504)
    while ([429, 502, 503, 504].includes(response.status()) && retries < 3) {
      retries++;
      const retryAfter = response.headers()['retry-after'];
      const parsedRetryAfter = retryAfter ? parseInt(retryAfter, 10) * 1000 : NaN;
      const waitTime = !Number.isNaN(parsedRetryAfter)
        ? Math.max(parsedRetryAfter, 500) + 500
        : (response.status() === HTTP_STATUS_CODE.TOO_MANY_REQUESTS
            ? Math.pow(2, retries) * 1500 + Math.floor(Math.random() * 500)
            : 600 + Math.floor(Math.random() * 300));
      if (waitTime > MAX_TOTAL_WAIT_MS || totalWaited + waitTime > MAX_TOTAL_WAIT_MS) {
        break;
      }
      totalWaited += waitTime;
      await new Promise((resolve) => setTimeout(resolve, waitTime));
      response = await requestFn();
    }
    if (this.isAuthRequest && (response.status() === HTTP_STATUS_CODE.UNAUTHORIZED || response.status() === HTTP_STATUS_CODE.FORBIDDEN)) {
      // Vô hiệu hóa token trong RAM khi gặp lỗi xác thực, tránh xóa file token của các test song song
      inMemoryToken = null;
    }
    return response;
  }

  async get(url, options) { return this.handleRequest(() => this.requestContext.get(url, options)); }
  async post(url, options) { return this.handleRequest(() => this.requestContext.post(url, options)); }
  async put(url, options) { return this.handleRequest(() => this.requestContext.put(url, options)); }
  async patch(url, options) { return this.handleRequest(() => this.requestContext.patch(url, options)); }
  async delete(url, options) { return this.handleRequest(() => this.requestContext.delete(url, options)); }
  async fetch(urlOrRequest, options) { return this.handleRequest(() => this.requestContext.fetch(urlOrRequest, options)); }
}

function saveTokenToFile(tokenData) {
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
  const tempFile = `${authFile}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(tokenData, null, 2));
  fs.renameSync(tempFile, authFile);
}

function isTokenValid(token) {
  if (!token) return false;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64").toString()
    );
    return Boolean(payload.exp && payload.exp * 1000 > Date.now() + 15000);
  } catch {
    return false;
  }
}

export async function getOrFetchToken(playwright) {
  // 1. In-memory cache check
  if (isTokenValid(inMemoryToken)) {
    return inMemoryToken;
  }

  // 2. File cache check
  let cachedRefreshToken = null;
  if (fs.existsSync(authFile)) {
    try {
      const fileContent = fs.readFileSync(authFile, "utf-8");
      const data = JSON.parse(fileContent);
      const { access_token, refresh_token } = data;
      cachedRefreshToken = refresh_token;

      if (isTokenValid(access_token)) {
        inMemoryToken = access_token;
        return access_token;
      }
    } catch (e) {
      if (fs.existsSync(authFile)) {
        try { fs.unlinkSync(authFile); } catch {}
      }
    }
  }

  // 2.b Fallback: Kiểm tra và tái sử dụng session từ UI Session Storage (ui_session_<env>.json)
  const uiSessionFile = getUiSessionFile();
  if (fs.existsSync(uiSessionFile)) {
    try {
      const sessionData = JSON.parse(fs.readFileSync(uiSessionFile, "utf-8"));
      if (sessionData.cookies && sessionData.cookies.length > 0) {
        const tokenCookie = sessionData.cookies.find(
          (c) => c.name === "access_token" && isTokenValid(c.value)
        );
        const refreshCookie = sessionData.cookies.find(
          (c) => c.name === "refresh_token"
        );
        if (tokenCookie) {
          inMemoryToken = tokenCookie.value;
          saveTokenToFile({
            access_token: tokenCookie.value,
            refresh_token: refreshCookie ? refreshCookie.value : null,
          });
          return tokenCookie.value;
        }
        if (refreshCookie) {
          cachedRefreshToken = refreshCookie.value;
        }
      }
    } catch {}
  }

  const apiBaseUrl = getApiBaseUrl();
  const requestContext = await playwright.request.newContext({
    baseURL: apiBaseUrl,
    httpCredentials: process.env.BASIC_AUTH_USER
      ? {
          username: process.env.BASIC_AUTH_USER,
          password: process.env.BASIC_AUTH_PASS || "",
        }
      : undefined,
  });

  // 3. Try refresh token if available
  if (cachedRefreshToken) {
    try {
      const refreshResponse = await requestContext.post(ENDPOINTS.AUTH.REFRESH_TOKEN, {
        data: { refresh_token: cachedRefreshToken },
      });
      if (refreshResponse.status() === HTTP_STATUS_CODE.OK) {
        const body = await refreshResponse.json();
        if (body.access_token) {
          saveTokenToFile({
            access_token: body.access_token,
            refresh_token: body.refresh_token || cachedRefreshToken,
          });
          inMemoryToken = body.access_token;
          await requestContext.dispose();
          return body.access_token;
        }
      }
    } catch {
      // Fall through to full login
    }
  }

  // 4. Full Login (100% từ biến môi trường, không hardcode mật khẩu)
  const loginPayload = {
    email_user_id: process.env.ADMIN_EMAIL || process.env.ADMIN_ID,
    password: process.env.ADMIN_PASSWORD,
    login_type:
      process.env.LOGIN_TYPE && !isNaN(parseInt(process.env.LOGIN_TYPE, 10))
        ? parseInt(process.env.LOGIN_TYPE, 10)
        : 1,
  };

  let response = await requestContext.post(ENDPOINTS.AUTH.LOGIN, {
    data: loginPayload,
  });

  let retries = 0;
  while ([429, 502, 503, 504].includes(response.status()) && retries < 4) {
    retries++;
    const waitTime =
      response.status() === HTTP_STATUS_CODE.TOO_MANY_REQUESTS
        ? Math.pow(2, retries) * 1000 + Math.floor(Math.random() * 800)
        : 800 + Math.floor(Math.random() * 400);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
    response = await requestContext.post(ENDPOINTS.AUTH.LOGIN, {
      data: loginPayload,
    });
  }

  if (response.status() !== HTTP_STATUS_CODE.OK) {
    await requestContext.dispose();
    throw new Error(`Auto-login failed with status ${response.status()}`);
  }

  const body = await response.json();
  saveTokenToFile({
    access_token: body.access_token,
    refresh_token: body.refresh_token,
  });
  inMemoryToken = body.access_token;

  await requestContext.dispose();
  return body.access_token;
}

export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  sidebar: async ({ page }, use) => {
    await use(new SidebarComponent(page));
  },

  breadcrumb: async ({ page }, use) => {
    await use(new BreadcrumbComponent(page));
  },

  toast: async ({ page }, use) => {
    await use(new ToastComponent(page));
  },

  confirmModal: async ({ page }, use) => {
    await use(new ConfirmModalComponent(page));
  },
  
  authAPI: async ({ playwright }, use) => {
    const standaloneContext = await playwright.request.newContext({
      httpCredentials: process.env.BASIC_AUTH_USER
        ? {
            username: process.env.BASIC_AUTH_USER,
            password: process.env.BASIC_AUTH_PASS || "",
          }
        : undefined,
    });
    const client = new CustomApiClient(standaloneContext, false);
    await use(new AuthAPI(client));
    await standaloneContext.dispose();
  },

  authenticatedRequest: async ({ playwright }, use) => {
    const access_token = await getOrFetchToken(playwright);
    const rawContext = await playwright.request.newContext({
      baseURL: getApiBaseUrl(),
      extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
      httpCredentials: process.env.BASIC_AUTH_USER
        ? {
            username: process.env.BASIC_AUTH_USER,
            password: process.env.BASIC_AUTH_PASS || "",
          }
        : undefined,
    });
    await use(new CustomApiClient(rawContext, true));
    await rawContext.dispose();
  },

  unauthenticatedRequest: async ({ playwright }, use) => {
    const rawContext = await playwright.request.newContext({
      baseURL: getApiBaseUrl(),
      extraHTTPHeaders: {},
      httpCredentials: process.env.BASIC_AUTH_USER
        ? {
            username: process.env.BASIC_AUTH_USER,
            password: process.env.BASIC_AUTH_PASS || "",
          }
        : undefined,
    });
    await use(new CustomApiClient(rawContext, false));
    await rawContext.dispose();
  },

  db: async ({}, use) => {
    const { DBHelper } = await import('../utils/db.helper.js');
    await use(DBHelper);
  },

  discovery: async ({ authenticatedRequest }, use) => {
    await use(new DataDiscovery(authenticatedRequest));
  }
});

export { DataDiscovery };

export const expect = base.expect;
