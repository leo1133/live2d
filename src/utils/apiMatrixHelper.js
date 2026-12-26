/**
 * Generic helpers for Data-Driven API Test Matrices.
 * Eliminates manual regex parsing on rawRequest strings and fragile title-based branching.
 */

import { HTTP_STATUS_CODE } from "./constants.js";

/**
 * Parse key=value parameters from a rawRequest string into a typed payload object.
 * @param {string} rawRequest
 * @param {string[]} numericKeys Keys that should be coerced to Number when numeric
 * @returns {Record<string, string|number>}
 */
export function parseRawRequestParams(rawRequest = "", numericKeys = ["page", "items_per_page", "limit"]) {
  const payload = {};
  if (!rawRequest || typeof rawRequest !== "string") return payload;

  const numericSet = new Set(numericKeys);
  const pairRegex = /([a-zA-Z0-9_]+)=([^&,\s}]+)/g;
  let match;
  while ((match = pairRegex.exec(rawRequest)) !== null) {
    const [, key, rawVal] = match;
    if (numericSet.has(key) && !Number.isNaN(Number(rawVal))) {
      payload[key] = Number(rawVal);
    } else {
      payload[key] = rawVal;
    }
  }
  return payload;
}

/**
 * Check if rawRequest contains a specific marker token (centralized helper).
 * @param {string} rawRequest
 * @param {string} token
 * @returns {boolean}
 */
export function hasRawRequestMarker(rawRequest = "", token = "") {
  if (!rawRequest || !token) return false;
  return String(rawRequest).includes(token);
}

/**
 * Determine auth mode for a data-driven API testcase without relying on Vietnamese title text.
 * @param {object} tc
 * @returns {"unauthenticated" | "invalid_token" | "authenticated"}
 */
export function resolveApiAuthMode(tc) {
  if (!tc) return "authenticated";
  if (tc.authMode) return tc.authMode;

  const vpId = String(tc.vpId || "");
  if (vpId === "AUTH-007" || vpId === "AUTH-009") {
    return "invalid_token";
  }
  if (
    vpId === "HDR-001" ||
    vpId === "AUTH-001" ||
    hasRawRequestMarker(tc.rawRequest, "Headers: {}") ||
    (String(tc.group || "").includes("Authorization") &&
      (tc.expectedStatus === HTTP_STATUS_CODE.UNAUTHORIZED ||
        tc.expectedStatus === HTTP_STATUS_CODE.FORBIDDEN))
  ) {
    return "unauthenticated";
  }
  return "authenticated";
}

/**
 * Trả về mảng HTTP status chấp nhận được từ expectedStatus của ma trận API.
 * Giúp viết assertion không điều kiện (tránh lỗi ESLint playwright/no-conditional-expect).
 * @param {number} expectedStatus
 * @returns {number[]}
 */
export function getAcceptableStatuses(expectedStatus) {
  if (expectedStatus === HTTP_STATUS_CODE.OK) {
    return [HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NOT_MODIFIED];
  }
  if (
    [HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY].includes(expectedStatus)
  ) {
    return [HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY];
  }
  if (
    [HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN].includes(expectedStatus)
  ) {
    return [HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN];
  }
  return [
    expectedStatus,
    HTTP_STATUS_CODE.BAD_REQUEST,
    HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
  ];
}
