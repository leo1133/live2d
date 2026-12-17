import { zeroHardcodePlugin } from "./scripts/eslint-zero-hardcode.js";

export default [
  {
    ignores: ["node_modules/**", "test-results/**", "playwright-report/**", "src/test-data/**"],
  },
  {
    files: ["src/pages/**/*.js", "tests/**/*.js"],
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
    },
  },
];
