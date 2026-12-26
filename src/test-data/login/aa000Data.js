import dotenv from "dotenv";
import path from "path";
import { UI_ROUTES } from "../../config/endpoint.js";
import { COMMON_MESSAGES } from "../common/commonMessages.js";
import { COMMON_API_ERROR_MESSAGES } from "../common/commonApiData.js";
import { generateRandomString, generateRandomNumber, generateRandomEmail } from "../../utils/helpers.js";

const ENV = process.env.ENV || "dev";
dotenv.config({ path: path.resolve(process.cwd(), `.env.${ENV}`) });

const TOAST_SELECTOR =
  '[data-sonner-toast], [data-title], [data-description], [role="alert"], [role="status"], section[aria-label*="Notifications"] *';

export const ERROR_MESSAGES = {
  UNAUTHORIZED:
    "メールアドレス・IDまたはパスワードが一致しません。もう一度入力してください。",
  EMAIL_REQUIRED: `メール/ID${COMMON_MESSAGES.CMMSG29}`,
  PASSWORD_REQUIRED: `パスワード${COMMON_MESSAGES.CMMSG29}`,
  DEFAULT_REQUIRED: "Field required",
  INVALID_BODY:
    "Input should be a valid dictionary or object to extract fields from",
  METHOD_NOT_ALLOWED: COMMON_API_ERROR_MESSAGES.METHOD_NOT_ALLOWED,
  RATE_LIMITED: "Too many failed login attempts. Please try again later.",
  RATE_LIMITED_JA: "リクエスト回数が上限に達しました。しばらくしてから再度お試しください。",
  FIREBASE_LOGIN_ERROR_JA: "Firebaseでのログイン中にエラーが発生しました",
};

export const loginData = {
  url: UI_ROUTES.AUTH.SIGN_IN,

  items: {
    email: "メール/ID",
    password: "パスワード",
    loginButton: "ログイン",
    forgotPassword: "パスワードを忘れた方",
  },

  forgotPasswordScreen: {
    url: UI_ROUTES.AUTH.FORGOT_PASSWORD,
    title: "Surreal Dolls - パスワードを忘れた方",
    confirmButton: "はい",
  },

  selectors: {
    hydration: {
      input: "input",
      submitButton: 'button[type="submit"]',
      fallbackButton: "button",
    },
    toast: TOAST_SELECTOR,
    toastNotifications: TOAST_SELECTOR,
  },

  showToastMgs: {
    msg: "listitem",
  },

  timeouts: {
    hydration: 1500,
    hydrationWait: 7000,
    elementVisible: 15000,
    retryDelay: 500,
    shortCheck: 500,
    uiSettle: 1000,
    inputFill: 3000,
    loginResponse: 3500,
    polling: 5000,
    pollingLong: 10000,
    loginResponseRetry: 10000,
    redirect: 15000,
  },

  credentials: {
    get account() {
      return process.env.ADMIN_EMAIL || "";
    },
    get password() {
      return process.env.ADMIN_PASSWORD || "";
    },
    get accountId() {
      return process.env.ADMIN_ID || "";
    },
    textLoginSuccess: "Surreal Dolls - ダッシュボード",
    get wrongPassword() {
      return generateRandomString(10, true);
    },
    get wrongEmail() {
      return generateRandomEmail(true);
    },
  },

  validateEmail: {
    emptyEmail: "",
    alphabet: generateRandomString(6),
    numeric: String(generateRandomNumber(100000, 999999)),
    specialCharacters: "!@#$%^&*()_+=-[]{}|\\;:",
    spaceBeginEnd: ` ${generateRandomEmail(true)} `,
    spaceBetween: `${generateRandomString(5)} @${generateRandomString(5)}.com`,
    missingAt: `${generateRandomString(8)}.com`,
    missingDomain: `${generateRandomString(5)}@`,
    missingLocalPart: `@${generateRandomString(5)}.com`,
    duplicateAt: `${generateRandomString(5)}@@${generateRandomString(5)}.com`,
    invalidDomain: `${generateRandomString(5)}@${generateRandomString(5)}`,
  },

  validatePassword: {
    emptyPassword: "",
    alphabet: generateRandomString(8),
    numeric: String(generateRandomNumber(100000, 999999)),
    specialCharacters: `${generateRandomString(8)}#$`,
    spaceBeginEnd: `  ${generateRandomString(8)}  `,
    space: `${generateRandomString(5)} ${generateRandomString(5)}`,
    longPassword: `${generateRandomString(48, true)}!`,
  },

  messages: {
    accountRequired: ERROR_MESSAGES.EMAIL_REQUIRED,
    passwordRequired: ERROR_MESSAGES.PASSWORD_REQUIRED,
    invalidCredentials: ERROR_MESSAGES.UNAUTHORIZED,
    rateLimited: ERROR_MESSAGES.RATE_LIMITED,
    rateLimitedJa: ERROR_MESSAGES.RATE_LIMITED_JA,
  },
};

export const aa000Data = loginData;
