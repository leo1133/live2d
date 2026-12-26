import { expect } from "@playwright/test";
import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../utils/constants.js";
import { generateRandomString } from "../../utils/helpers.js";
import {
  COMMON_API_ERROR_MESSAGES,
  testTokens,
  commonAcceptTestCases,
  createAuthTestCases,
  commonExpectedResponses,
  commonPaginationSchema,
} from "../common/commonApiData.js";

export const ERROR_MESSAGES = {
  ...COMMON_API_ERROR_MESSAGES,
  PAGE_MIN: "pageは1以上の値を入力してください。",
  ITEMS_PER_PAGE_MIN: "items_per_pageは1以上の値を入力してください。",
};

export const apiGachaData = {
  csvPath: "src/test-data/csv/getListGacha.csv",
  defaultParams: {
    page: 1,
    items_per_page: 10,
    keyword: "",
    status: 1,
  },

  filterParams: {
    status: {
      all: undefined,
      public: 1,
      private: 2,
    },
    keyword: {
      valid: "string",
      get invalid() {
        return `NOT_FOUND_${generateRandomString(6, true)}`;
      },
      specialChar: "@#$%",
    },
  },

  testTokens,

  acceptTestCases: commonAcceptTestCases,

  get authTestCases() {
    return createAuthTestCases(this.testTokens);
  },

  expectedResponses: {
    ...commonExpectedResponses,

    success: {
      status: HTTP_STATUS_CODE.OK,
      contentType: CONTENT_TYPE.JSON,
      bodySchema: commonPaginationSchema,
    },

    getParamErrorResponse: (paramName, overrideMsg = null) => {
      const errorMap = {
        page: ERROR_MESSAGES.PAGE_MIN,
        items_per_page: ERROR_MESSAGES.ITEMS_PER_PAGE_MIN,
      };

      return {
        status: HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY,
        contentType: CONTENT_TYPE.JSON,
        detail: [
          {
            loc: ["query", paramName],
            msg: overrideMsg || errorMap[paramName] || expect.any(String),
          },
        ],
      };
    },
  },
};

export const apiAq100Data = apiGachaData;
