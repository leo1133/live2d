import playwright from "eslint-plugin-playwright";
import { zeroHardcodePlugin } from "./scripts/eslint-zero-hardcode.js";

export default [
  {
    ignores: ["node_modules/**", "test-results/**", "playwright-report/**", "src/test-data/**"],
  },
  {
    files: ["src/**/*.js", "tests/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    plugins: {
      "zero-hardcode": zeroHardcodePlugin,
    },
    rules: {
      "zero-hardcode/no-hardcoded-playwright-arg": "error",
      "zero-hardcode/no-ui-language-literal": "error",
      "zero-hardcode/no-array-status-assertion": "error",
    },
  },
  {
    files: ["tests/**/*.spec.js"],
    plugins: {
      playwright,
    },
    rules: {
      "playwright/no-focused-test": "error",
      "playwright/no-page-pause": "error",
      "playwright/no-duplicate-hooks": "error",
      "playwright/missing-playwright-await": "error",
      "playwright/no-wait-for-timeout": "warn",
      "playwright/no-conditional-in-test": "warn",
      "playwright/expect-expect": "warn",
    },
  },
];
