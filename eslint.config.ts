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
  "automation/playwright.seo.config.ts",
];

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
 * Recommended-rule severity is reduced only where a rule conflicts with
 * mandatory TSDoc on exports, Node CLI spawn and process.exit patterns,
 * Expo Router default exports, or untyped plugin packages required by the
 * tech stack.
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
      "pnpm-lock.yaml",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  ...withTsFiles(reactX.configs["recommended-typescript"]),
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
      "regexp/no-unused-capturing-group": "off",
      "regexp/prefer-d": "off",
      "regexp/prefer-w": "off",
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
      "unicorn/prefer-module": "off",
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
    ...jestPlugin.configs["flat/recommended"],
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    ...testingLibrary.configs["flat/react"],
  },
);
