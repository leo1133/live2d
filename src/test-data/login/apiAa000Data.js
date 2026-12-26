import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";
import { ERROR_MESSAGES } from "./aa000Data.js";

const createMissingDetail = (field, msg) => ({
  type: "missing",
  loc: ["body", field],
  msg,
});

export const apiAa000Data = {
  apiCredentials: {
    get email_user_id() {
      return process.env.ADMIN_EMAIL || "";
    },
    get password() {
      return process.env.ADMIN_PASSWORD || "";
    },
    get login_type() {
      return Number(process.env.LOGIN_TYPE) || 1;
    },
  },

  expectedResponses: {
    success: {
      status: HTTP_STATUS_CODE.OK,
      contentType: CONTENT_TYPE.JSON,
      body: {
        access_token: "string",
        refresh_token: "string",
        firebase_access_token: "string",
        is_agency: "boolean",
      },
    },
    unauthorized: {
      status: HTTP_STATUS_CODE.UNAUTHORIZED,
      contentType: CONTENT_TYPE.JSON,
      body: { detail: ERROR_MESSAGES.UNAUTHORIZED },
    },
    invalidMethod: {
      status: HTTP_STATUS_CODE.METHOD_NOT_ALLOWED,
      contentType: CONTENT_TYPE.JSON,
      body: { detail: ERROR_MESSAGES.METHOD_NOT_ALLOWED },
    },
    invalidBodyFormat: {
      status: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
      contentType: CONTENT_TYPE.JSON,
      detail: [
        {
          type: "model_attributes_type",
          loc: ["body"],
          msg: ERROR_MESSAGES.INVALID_BODY,
        },
      ],
    },
    missingAllFields: {
      status: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
      detail: [
        createMissingDetail("email_user_id", ERROR_MESSAGES.EMAIL_REQUIRED),
        createMissingDetail("password", ERROR_MESSAGES.PASSWORD_REQUIRED),
      ],
    },
  },
};

export const invalidContentTypePayloads = [
  {
    type: CONTENT_TYPE.TEXT_PLAIN,
    get payload() {
      return `email_user_id=${apiAa000Data.apiCredentials.email_user_id}&password=${apiAa000Data.apiCredentials.password}`;
    },
  },
  {
    type: CONTENT_TYPE.URL_ENCODED,
    get payload() {
      return `email_user_id=${apiAa000Data.apiCredentials.email_user_id}&password=${apiAa000Data.apiCredentials.password}`;
    },
  },
  {
    type: CONTENT_TYPE.XML,
    get payload() {
      return `<xml><email>${apiAa000Data.apiCredentials.email_user_id}</email><password>${apiAa000Data.apiCredentials.password}</password></xml>`;
    },
  },
];

export const headerTestCases = [
  { title: "No header", headers: {}, expectedStatus: HTTP_STATUS_CODE.OK },
  {
    title: "Empty header",
    headers: { accept: "", "Content-Type": "" },
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "No Accept header",
    headers: {},
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "Empty Accept header",
    headers: { accept: "" },
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "Invalid Accept header",
    headers: { accept: "text/html" },
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "No Content-Type header",
    headers: {},
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "Empty Content-Type header",
    headers: { "Content-Type": "" },
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
  {
    title: "Invalid Content-Type header",
    headers: { "Content-Type": CONTENT_TYPE.TEXT_PLAIN },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
];

export const missingFieldCases = [
  {
    field: "email_user_id",
    title: "Missing email field",
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
    isOptional: false,
  },
  {
    field: "password",
    title: "Missing password field",
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
    isOptional: false,
  },
  {
    field: "login_type",
    title: "Missing login_type field (optional)",
    expectedStatus: HTTP_STATUS_CODE.OK,
    isOptional: true,
  },
];

export const invalidValueCases = [
  {
    title: "Email blank",
    override: { email_user_id: "" },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Email null",
    override: { email_user_id: null },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Invalid email format (no @)",
    override: { email_user_id: generateRandomString(10) },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    title: "Email not string (number)",
    override: { email_user_id: generateRandomNumber(100000000, 999999999) },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Password blank",
    override: { password: "" },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Password null",
    override: { password: null },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Password not string (boolean)",
    override: { password: true },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Login type blank",
    override: { login_type: "" },
    expectedStatus: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  },
  {
    title: "Login type null",
    override: { login_type: null },
    expectedStatus: HTTP_STATUS_CODE.OK,
  },
];
