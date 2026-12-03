import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettierConfig,
  // "Small files" in AGENTS.md.
  {
    ignores: [
      "**/*.{stories,test,spec}.*",
      "**/{__tests__,__fixtures__,fixtures}/**",
      // shadcn CLI output: splitting it would make updates harder.
      "components/ui/**",
    ],
    rules: {
      "max-lines": [
        "error",
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // drizzle-kit pull output (drizzle.config.ts)
    ".drizzle-pull/**",
  ]),
]);

export default eslintConfig;
