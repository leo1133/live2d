import { expect } from "@playwright/test";
import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../utils/constants.js";

/**
 * Common API error message constants
 */
export const COMMON_API_ERROR_MESSAGES = {
  UNAUTHORIZED: "Not authenticated",
  FORBIDDEN: "Permission denied",
  METHOD_NOT_ALLOWED: "Method Not Allowed",
  INVALID_BOOLEAN: "value is not a valid boolean",
  INVALID_ENUM: "value is not a valid enumeration member",
};

/**
 * Reusable JWT and Auth tokens for API testing
 */
export const testTokens = {
  get expiredToken() {
    return (
      process.env.TEST_EXPIRED_TOKEN ||
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE2MDA0MDAwMDB9.invalid_sig"
    );
  },
  invalidToken: "invalid_bearer_format_12345",
  get nonAdminToken() {
    return (
      process.env.NON_ADMIN_TOKEN ||
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock_non_admin_payload.mock_signature"
    );
  },
};

/**
 * Reusable invalid Authorization header for negative auth test cases
 */
export const invalidAuthHeader = {
  Authorization: `Bearer ${testTokens.invalidToken}`,
};

/**
 * Common Content-Type negative test cases for APIs accepting JSON body
 */
export const commonContentTypeTestCases = [
  {
    vpId: "CT-005",
    title: "Non-JSON Content-Type (text/plain) returns 415, 422, or 400",
    useAuth: true,
    payload: "plain text body",
    headers: { "Content-Type": CONTENT_TYPE.TEXT_PLAIN },
    expectedStatuses: [
      HTTP_STATUS_CODE.UNSUPPORTED_MEDIA_TYPE,
      HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
      HTTP_STATUS_CODE.BAD_REQUEST,
    ],
  },
  {
    vpId: "CT-006",
    title: "XML Content-Type (application/xml) returns 415, 422, or 400",
    useAuth: true,
    payload: "<xml></xml>",
    headers: { "Content-Type": CONTENT_TYPE.XML },
    expectedStatuses: [
      HTTP_STATUS_CODE.UNSUPPORTED_MEDIA_TYPE,
      HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
      HTTP_STATUS_CODE.BAD_REQUEST,
    ],
  },
];

/**
 * Reusable Header & Auth test matrix (Missing Auth, Invalid Token, Unsupported Accept, Non-JSON Content-Type)
 * @param {string} idPrefix Tiền tố mã TC (VD: "AD100-API")
 */
export const createHeaderAuthCases = (idPrefix = "COMMON-API") => [
  {
    id: `[${idPrefix}-AUTH-01]`,
    vpId: "AUTH-001",
    title: "Missing Authorization header returns 401 Unauthorized",
    useAuth: false,
    payload: {},
    headers: { "Content-Type": CONTENT_TYPE.JSON },
    expectedStatuses: [HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN],
  },
  {
    id: `[${idPrefix}-AUTH-02]`,
    vpId: "AUTH-007",
    title: "Malformed JWT token returns 401",
    useAuth: false,
    payload: {},
    headers: invalidAuthHeader,
    expectedStatuses: [HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN],
  },
  {
    id: `[${idPrefix}-ACC-01]`,
    vpId: "ACC-006",
    title: "Unsupported Accept header (text/xml) returns 406 or 400",
    useAuth: true,
    payload: {},
    headers: { Accept: "text/xml" },
    expectedStatuses: [
      HTTP_STATUS_CODE.NOT_ACCEPTABLE,
      HTTP_STATUS_CODE.BAD_REQUEST,
    ],
  },
  {
    id: `[${idPrefix}-CT-01]`,
    ...commonContentTypeTestCases[0],
  },
];

/**
 * Common Accept header test cases
 */
export const commonAcceptTestCases = [
  {
    tcId: "TC_HEADER_01",
    title: "Default headers / No header",
    headers: {},
    expectedStatus: [HTTP_STATUS_CODE.OK],
  },
  {
    tcId: "TC_HEADER_02",
    title: "No Accept header (With Content-Type)",
    headers: { "Content-Type": CONTENT_TYPE.JSON },
    expectedStatus: [HTTP_STATUS_CODE.OK],
  },
  {
    tcId: "TC_HEADER_03",
    title: "Empty Accept header",
    headers: { Accept: "" },
    expectedStatus: [HTTP_STATUS_CODE.OK],
  },
  {
    tcId: "TC_HEADER_04",
    title: "Unsupported Accept header (application/xml)",
    headers: { Accept: "application/xml" },
    expectedStatus: [HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NOT_ACCEPTABLE],
  },
];

/**
 * Generates common Authorization header test cases using provided or default tokens
 * @param {typeof testTokens} [tokens=testTokens]
 */
export const createAuthTestCases = (tokens = testTokens) => [
  {
    tcId: "TC_AUTH_01",
    title: "No Authorization header",
    headers: {},
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    tcId: "TC_AUTH_02",
    title: "Empty Authorization header",
    headers: { Authorization: "" },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    tcId: "TC_AUTH_03",
    title: "Invalid Authorization format (Not Bearer)",
    headers: { Authorization: "Basic invalid_format_123" },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    tcId: "TC_AUTH_04",
    title: "Malformed / Invalid JWT Token",
    headers: { Authorization: `Bearer ${tokens.invalidToken}` },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    tcId: "TC_AUTH_05",
    title: "Expired JWT Token",
    headers: { Authorization: `Bearer ${tokens.expiredToken}` },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
  {
    tcId: "TC_AUTH_06",
    title: "Non-Admin role access",
    headers: { Authorization: `Bearer ${tokens.nonAdminToken}` },
    expectedStatus: HTTP_STATUS_CODE.UNAUTHORIZED,
  },
];

/**
 * Common expected responses for standard HTTP status codes
 */
export const commonExpectedResponses = {
  unauthorized: {
    status: HTTP_STATUS_CODE.UNAUTHORIZED,
    contentType: CONTENT_TYPE.JSON,
    body: { detail: COMMON_API_ERROR_MESSAGES.UNAUTHORIZED },
  },
  forbidden: {
    status: HTTP_STATUS_CODE.FORBIDDEN,
    contentType: CONTENT_TYPE.JSON,
    body: { detail: COMMON_API_ERROR_MESSAGES.FORBIDDEN },
  },
  invalidMethod: {
    status: HTTP_STATUS_CODE.METHOD_NOT_ALLOWED,
    contentType: CONTENT_TYPE.JSON,
    body: { detail: COMMON_API_ERROR_MESSAGES.METHOD_NOT_ALLOWED },
  },
};

/**
 * Common pagination response schema for List APIs
 */
export const commonPaginationSchema = {
  page: expect.any(Number),
  items_per_page: expect.any(Number),
  total_count: expect.any(Number),
  data: expect.any(Array),
};
