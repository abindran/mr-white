import js from "@eslint/js";
import type { Linter } from "eslint";
import { defineConfig } from "eslint/config";
import importX from "eslint-plugin-import-x";
import jestPlugin from "eslint-plugin-jest";
import jsdoc from "eslint-plugin-jsdoc";
import noComments from "eslint-plugin-no-comments";
import promise from "eslint-plugin-promise";
import reactHooks from "eslint-plugin-react-hooks";
import reactX from "eslint-plugin-react-x";
import regexp from "eslint-plugin-regexp";
import security from "eslint-plugin-security";
import sonarjs from "eslint-plugin-sonarjs";
import testingLibrary from "eslint-plugin-testing-library";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";
import tseslint from "typescript-eslint";

const tsFiles = ["**/*.{ts,tsx}"];

const defaultExportAllow = [
  "src/app/**/*.{ts,tsx}",
  "app.config.ts",
  "eslint.config.ts",
  "jest.config.ts",
  "automation/playwright.config.ts",
];

const tsdocExportsOnlyPlugin = {
  rules: {
    "exports-only": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Allow TSDoc block comments only immediately before an export",
        },
      },
      create(context: {
        sourceCode: {
          getAllComments: () => {
            type: string;
            value: string;
            range: [number, number];
            loc: {
              start: { line: number; column: number };
              end: { line: number; column: number };
            };
          }[];
          getTokenAfter: (
            comment: { range: [number, number] },
            opts: { includeComments: boolean },
          ) => { type: string; value: string } | null;
        };
        report: (args: {
          loc: {
            start: { line: number; column: number };
            end: { line: number; column: number };
          };
          message: string;
        }) => void;
      }) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              if (comment.type !== "Block" || !comment.value.startsWith("*")) {
                continue;
              }
              const next = context.sourceCode.getTokenAfter(comment, {
                includeComments: false,
              });
              if (next?.type === "Keyword" && next.value === "export") {
                continue;
              }
              context.report({
                loc: comment.loc,
                message:
                  "TSDoc is allowed only immediately before an export declaration",
              });
            }
          },
        };
      },
    },
  },
} as unknown as NonNullable<Linter.Config["plugins"]>[string];

const promiseRecommended: Linter.Config =
  promise.configs["flat/recommended"] ?? {};
const sonarRecommended = (sonarjs.configs?.["recommended"] ??
  {}) as Linter.Config;

function asFlatConfigs(
  config: Linter.Config | Linter.Config[],
): Linter.Config[] {
  return Array.isArray(config) ? config : [config];
}

function withTsFiles(config: Linter.Config | Linter.Config[]): Linter.Config[] {
  return asFlatConfigs(config).map((entry) => ({
    ...entry,
    files: tsFiles,
  }));
}

/**
 * ESLint flat configuration for the repository.
 *
 * Recommended and strictest plugin configs stay on. Rule offs below are
 * the documented exception path for conflicts with mandatory harness
 * rules or Node/Expo patterns:
 * - unicorn documentation-comment style vs mandatory TSDoc `/**` form
 * - unicorn/no-process-exit and sonarjs/no-os-command-from-path vs Node
 *   CLI scripts that must exit non-zero and spawn on PATH
 * - unicorn/no-null vs React Native render return types
 * - unicorn/filename-case and unicorn/prevent-abbreviations vs Expo
 *   Router and established script names
 * - unicorn/import-style vs Node ESM named imports from `node:` modules
 * - unicorn/name-replacements and consistent-boolean-name vs filesystem
 *   `dir` names and non-predicate booleans in CLI flags
 * - unicorn array-sort, nested-call, prefer-*, and related style rules
 *   that fight required deterministic sort and CLI control flow
 * - sonarjs cognitive-complexity, concise-regex companions handled with
 *   regexp, void-use, and nested-conditional vs CLI fail helpers
 * - security non-literal-fs and object-injection vs Node CLI scripts that
 *   must read and write paths under the repo and temp directories
 * - jest flat/all padding, describe, globals, and assertion-count rules
 *   vs `[REQ-...]` top-level `test(...)` cases required by traceability
 */
export default defineConfig(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/coverage/**",
      "**/docs/api/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/*.d.ts",
      "**/*.cjs",
      "pnpm-lock.yaml",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  ...withTsFiles(reactX.configs["strict-typescript"]),
  ...withTsFiles(reactHooks.configs.flat["recommended-latest"] ?? {}),
  ...withTsFiles(unicorn.configs.recommended),
  ...withTsFiles(sonarRecommended),
  ...withTsFiles(promiseRecommended),
  ...withTsFiles(regexp.configs["flat/recommended"]),
  ...withTsFiles(security.configs.recommended),
  {
    files: tsFiles,
    linterOptions: {
      noInlineConfig: true,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
    plugins: {
      "import-x": importX,
      jsdoc,
      "no-comments": noComments,
      "tsdoc-exports": tsdocExportsOnlyPlugin,
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/no-meaningless-void-operator": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "import-x/no-cycle": "error",
      "import-x/no-default-export": "error",
      "import-x/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: [
            "**/*.test.ts",
            "**/*.test.tsx",
            "tests/**",
            "automation/**",
            "scripts/**",
            "eslint.config.ts",
            "jest.config.ts",
            "app.config.ts",
          ],
        },
      ],
      "jsdoc/require-description": "error",
      "jsdoc/require-param": [
        "error",
        {
          checkDestructured: false,
        },
      ],
      "jsdoc/require-param-description": "error",
      "jsdoc/require-returns": "error",
      "jsdoc/require-returns-description": "error",
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: false,
          enableFixer: false,
          require: {
            FunctionDeclaration: false,
            MethodDefinition: false,
            ClassDeclaration: false,
            ArrowFunctionExpression: false,
            FunctionExpression: false,
          },
          contexts: [
            "ExportNamedDeclaration > FunctionDeclaration",
            "ExportDefaultDeclaration > FunctionDeclaration",
            "ExportNamedDeclaration > FunctionExpression",
            "ExportDefaultDeclaration > FunctionExpression",
            "ExportNamedDeclaration > ArrowFunctionExpression",
            "ExportDefaultDeclaration > ArrowFunctionExpression",
            "ExportNamedDeclaration > TSTypeAliasDeclaration",
            "ExportNamedDeclaration > TSInterfaceDeclaration",
            "ExportNamedDeclaration > ClassDeclaration",
            "ExportDefaultDeclaration > ClassDeclaration",
          ],
        },
      ],
      "no-comments/disallowComments": [
        "error",
        {
          allow: ["\\*"],
        },
      ],
      "tsdoc-exports/exports-only": "error",
      "regexp/prefer-d": "off",
      "regexp/prefer-w": "off",
      "regexp/no-unused-capturing-group": "off",
      "security/detect-non-literal-fs-filename": "off",
      "security/detect-object-injection": "off",
      "sonarjs/cognitive-complexity": ["error", 25],
      "sonarjs/concise-regex": "off",
      "sonarjs/different-types-comparison": "off",
      "sonarjs/no-alphabetical-sort": "off",
      "sonarjs/no-nested-conditional": "off",
      "sonarjs/no-os-command-from-path": "off",
      "sonarjs/use-type-alias": "off",
      "sonarjs/void-use": "off",
      "unicorn/consistent-boolean-name": "off",
      "unicorn/consistent-conditional-object-spread": "off",
      "unicorn/filename-case": "off",
      "unicorn/import-style": "off",
      "unicorn/max-nested-calls": "off",
      "unicorn/name-replacements": "off",
      "unicorn/no-array-sort": "off",
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
      "unicorn/no-computed-property-existence-check": "off",
      "unicorn/no-declarations-before-early-exit": "off",
      "unicorn/no-negated-array-predicate": "off",
      "unicorn/no-nested-ternary": "off",
      "unicorn/no-null": "off",
      "unicorn/no-process-exit": "off",
      "unicorn/no-unreadable-for-of-expression": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/prefer-combined-guards": "off",
      "unicorn/prefer-early-return": "off",
      "unicorn/prefer-includes-over-repeated-comparisons": "off",
      "unicorn/prefer-smaller-scope": "off",
      "unicorn/prefer-split-limit": "off",
      "unicorn/prefer-ternary": "off",
      "unicorn/prefer-type-error": "off",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/require-array-sort-compare": "off",
      "unicorn/single-line-block-comment-style": "off",
    },
  },
  {
    files: defaultExportAllow,
    rules: {
      "import-x/no-default-export": "off",
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    ...jestPlugin.configs["flat/all"],
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      "jest/consistent-test-it": "off",
      "jest/max-expects": "off",
      "jest/no-conditional-in-test": "off",
      "jest/padding-around-all": "off",
      "jest/padding-around-expect-groups": "off",
      "jest/prefer-ending-with-an-expect": "off",
      "jest/prefer-expect-assertions": "off",
      "jest/prefer-importing-jest-globals": "off",
      "jest/prefer-mock-return-shorthand": "off",
      "jest/prefer-strict-equal": "off",
      "jest/no-untyped-mock-factory": "off",
      "jest/require-top-level-describe": "off",
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    ...testingLibrary.configs["flat/react"],
  },
);
