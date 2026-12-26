/**
 * Generic AST-based ESLint Plugin: Zero-Hardcode Guardrail (2 Core Rules)
 * Applies project-wide without any screen-specific logic.
 */

const STRING_OR_REGEX_ARG_METHODS = new Set([
  "locator",
  "querySelector",
  "querySelectorAll",
  "getByText",
  "getByLabel",
  "getByPlaceholder",
  "toHaveURL",
  "toContainText",
  "toHaveText",
  "fill",
  "toHaveValue",
]);

const NUMERIC_ARG_METHODS = new Set(["nth", "waitForTimeout"]);
const OPTION_TEXT_KEYS = new Set(["name", "hasText"]);
const JA_REGEX = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;

function isStringOrRegexLiteral(node) {
  if (!node) return false;
  if (node.type === "TemplateLiteral") return true;
  if (node.type === "Literal") {
    return typeof node.value === "string" || Boolean(node.regex);
  }
  return false;
}

function isNumericLiteral(node) {
  return Boolean(node && node.type === "Literal" && typeof node.value === "number");
}

function getPropertyKeyName(prop) {
  if (!prop || prop.type !== "Property" || prop.computed) return null;
  if (prop.key.type === "Identifier") return prop.key.name;
  if (prop.key.type === "Literal") return String(prop.key.value);
  return null;
}

export const zeroHardcodePlugin = {
  rules: {
    /**
     * Core Rule 1: Disallow hardcoded literals (string/regex/number) in Playwright APIs & timeout options.
     */
    "no-hardcoded-playwright-arg": {
      meta: {
        type: "problem",
        docs: {
          description: "Disallow hardcoded string/regex/numeric literals in Playwright APIs and timeouts.",
        },
        schema: [],
      },
      create(context) {
        return {
          CallExpression(node) {
            if (node.callee.type !== "MemberExpression" || node.callee.computed) return;
            const method = node.callee.property.name;
            const firstArg = node.arguments[0];

            if (STRING_OR_REGEX_ARG_METHODS.has(method) && isStringOrRegexLiteral(firstArg)) {
              const isEmptyClear = (method === "fill" || method === "toHaveValue") && firstArg.type === "Literal" && firstArg.value === "";
              if (!isEmptyClear) {
                context.report({
                  node: firstArg,
                  message: `Hardcoded literal in .${method}(). Centralize selectors, labels, or test values in src/test-data/.`,
                });
              }
            }

            if (NUMERIC_ARG_METHODS.has(method) && isNumericLiteral(firstArg)) {
              context.report({
                node: firstArg,
                message: `Hardcoded numeric literal in .${method}(). Use a named index or timeout constant from src/test-data/.`,
              });
            }

            if (method === "getByRole" || method === "filter") {
              const optArg = method === "getByRole" ? node.arguments[1] : node.arguments[0];
              if (optArg && optArg.type === "ObjectExpression") {
                for (const prop of optArg.properties) {
                  const key = getPropertyKeyName(prop);
                  if (key && OPTION_TEXT_KEYS.has(key) && isStringOrRegexLiteral(prop.value)) {
                    context.report({
                      node: prop.value,
                      message: `Hardcoded "${key}" literal in .${method}(). Move text/regex to src/test-data/.`,
                    });
                  }
                }
              }
            }
          },
          Property(node) {
            const key = getPropertyKeyName(node);
            if (key === "timeout" && isNumericLiteral(node.value)) {
              context.report({
                node: node.value,
                message: "Hardcoded numeric timeout. Centralize timeouts in src/test-data/.",
              });
            }
          },
        };
      },
    },

    /**
     * Core Rule 2: Disallow Japanese UI language literals outside src/test-data/.
     */
    "no-ui-language-literal": {
      meta: {
        type: "problem",
        docs: {
          description: "Disallow hardcoded Japanese UI text/regex outside src/test-data/.",
        },
        schema: [],
      },
      create(context) {
        return {
          Literal(node) {
            const text = node.regex ? node.regex.pattern : typeof node.value === "string" ? node.value : "";
            if (text && JA_REGEX.test(text)) {
              context.report({
                node,
                message: "Hardcoded Japanese UI text/regex outside src/test-data/. Move to src/test-data/.",
              });
            }
          },
          TemplateElement(node) {
            if (node.value?.raw && JA_REGEX.test(node.value.raw)) {
              context.report({
                node,
                message: "Hardcoded Japanese UI text in template literal outside src/test-data/. Move to src/test-data/.",
              });
            }
          },
        };
      },
    },

    /**
     * Core Rule 3: Disallow asserting HTTP status against an array (e.g., expect([400, 422]).toContain(res.status())).
     */
    "no-array-status-assertion": {
      meta: {
        type: "problem",
        docs: {
          description: "Disallow asserting HTTP status with .toContain(res.status()); require exact single status via .toBe().",
        },
        schema: [],
      },
      create(context) {
        return {
          CallExpression(node) {
            if (
              node.callee.type !== "MemberExpression" ||
              node.callee.computed ||
              node.callee.property.name !== "toContain"
            ) {
              return;
            }

            const statusArg = node.arguments[0];
            const isStatusCall =
              statusArg &&
              statusArg.type === "CallExpression" &&
              statusArg.callee.type === "MemberExpression" &&
              !statusArg.callee.computed &&
              statusArg.callee.property.name === "status";

            if (isStatusCall) {
              context.report({
                node,
                message:
                  "Do not assert HTTP status against an array with .toContain(res.status()). Use expect(res.status()).toBe(expectedStatus) for a single exact status code.",
              });
            }
          },
        };
      },
    },
  },
};
