import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { ENDPOINTS } from "../config/endpoint.js";
import { HTTP_STATUS_CODE, METHODS } from "./constants.js";

/**
 * Đọc và parse nội dung file CSV thành mảng records
 */
function readCsvRecords(csvRelativePath) {
  const absolutePath = path.resolve(process.cwd(), csvRelativePath);
  const fileContent = fs.readFileSync(absolutePath, "utf-8");
  return parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
}

/**
 * Chuyển đổi chuỗi từ CSV sang kiểu dữ liệu JavaScript tương ứng
 */
function parseCsvQueryValue(val) {
  if (val === undefined || val === "" || val === "__EMPTY__") return undefined;
  if (val === "<empty>" || val === "__BLANK__") return "";
  if (val === "null" || val === "__NULL__") return null;
  if (val === "true" || val === "__BOOL_TRUE__") return true;
  if (val === "false" || val === "__BOOL_FALSE__") return false;

  if (!isNaN(val) && val.trim() !== "") {
    return Number(val);
  }
  return val;
}

/**
 * Hàm chung đọc CSV dạng Query Params (User List, Gacha List, Limited Gacha Items)
 */
function loadQueryParamCsvCases(csvRelativePath, paramKeys) {
  return readCsvRecords(csvRelativePath).map((row, index) => {
    const headers = {};
    const accept = parseCsvQueryValue(row.accept);
    if (accept !== undefined) headers["Accept"] = accept;

    const queryParams = {};
    for (const key of paramKeys) {
      const parsed = parseCsvQueryValue(row[key]);
      if (parsed !== undefined) {
        queryParams[key] = parsed;
      }
    }

    return {
      tcId: row.tcId || row.tc_id || `TC_${index + 1}`,
      testName: row.testName || row.test_name || `Testcase ${index + 1}`,
      method: (row.method || METHODS.GET).toUpperCase(),
      headers,
      queryParams,
      expectedStatus: Number(row.expectedStatus || row.expected_status || HTTP_STATUS_CODE.OK),
    };
  });
}

/**
 * Hàm chung đọc CSV dạng API Viewpoint Matrix (AD100, AD200, AD301, AD302, AD303...)
 */
export function loadApiMatrixCsvCases(
  csvRelativePath,
  {
    idPrefix = "API",
    defaultMethod = METHODS.POST,
    defaultEndpoint = "",
    defaultStatus = HTTP_STATUS_CODE.OK,
  } = {},
) {
  return readCsvRecords(csvRelativePath).map((row, index) => ({
    id: row.id || `[${idPrefix}-${index + 1}]`,
    vpId: row.vpId || "",
    group: row.group || "General",
    title: row.title || `Testcase ${index + 1}`,
    method: (row.method || defaultMethod).toUpperCase(),
    endpoint: row.endpoint || defaultEndpoint,
    rawRequest: row.rawRequest || "",
    expectedStatus: Number(row.expectedStatus || defaultStatus),
    expectedBodyText: row.expectedBodyText || "",
    priority: row.priority || "Medium",
    testType: row.testType || "Positive",
    assumption: row.assumption || "-",
    note: row.note || "",
  }));
}

/**
 * Đọc file CSV cho User List (AE100)
 */
export function loadUserListCsvCases(csvRelativePath) {
  return loadQueryParamCsvCases(csvRelativePath, [
    "page",
    "items_per_page",
    "sort_field",
    "sort_order",
    "keyword",
    "user_status",
    "agency_status",
    "streamer_type",
    "can_livestream",
  ]);
}

/**
 * Đọc file CSV cho Gacha List (AQ100)
 */
export function loadGachaListCsvCases(csvRelativePath) {
  return loadQueryParamCsvCases(csvRelativePath, [
    "page",
    "items_per_page",
    "keyword",
    "status",
  ]);
}

/**
 * Đọc file CSV cho Limited Gacha Items (AQ201)
 */
export function loadGachaLimitedItemsCsvCases(csvRelativePath) {
  return loadQueryParamCsvCases(csvRelativePath, ["page", "items_per_page"]);
}

/**
 * Đọc file CSV cho Agency List (AD100)
 */
export function loadAgencyListCsvCases(csvRelativePath) {
  return loadApiMatrixCsvCases(csvRelativePath, {
    idPrefix: "AD100-API",
    defaultMethod: METHODS.POST,
    defaultEndpoint: ENDPOINTS.AGENCY.GET_LIST,
    defaultStatus: HTTP_STATUS_CODE.OK,
  });
}

/**
 * Đọc file CSV cho Create Agency (AD200)
 */
export function loadCreateAgencyCsvCases(csvRelativePath) {
  return loadApiMatrixCsvCases(csvRelativePath, {
    idPrefix: "AD200-API",
    defaultMethod: METHODS.POST,
    defaultEndpoint: ENDPOINTS.AGENCY.CREATE,
    defaultStatus: HTTP_STATUS_CODE.CREATED,
  });
}
