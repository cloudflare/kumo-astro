import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

// List the sources by hand: automatic tracking would also record files that
// these tasks generate. Same lists as cloudflare/kumo.
const toolchainInputs = [
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  ".nvmrc",
  "tsconfig.json",
  "vite.config.ts",
];
const demoInputs = [
  ...toolchainInputs,
  "packages/kumo-docs-astro/package.json",
  "packages/kumo-docs-astro/tsconfig.json",
  "packages/kumo-docs-astro/scripts/extract-demo-examples.ts",
  "packages/kumo-docs-astro/src/components/demos/**",
];
const registryInputs = [
  ...demoInputs,
  "packages/kumo/package.json",
  "packages/kumo/tsconfig.json",
  "packages/kumo/src/**",
  "packages/kumo/scripts/**",
];

export default defineConfig({
  run: {
    // The commands use pnpm because a task that calls `vp run` is not cached:
    // https://github.com/voidzero-dev/vite-plus/issues/2238
    tasks: {
      "gen:demos": {
        command: "pnpm --filter @cloudflare/kumo-docs-astro codegen:demos",
        cache: {
          input: demoInputs,
          output: ["packages/kumo-docs-astro/dist/demo-metadata.json"],
        },
      },
      "gen:registry": {
        command: "tsx packages/kumo/scripts/component-registry/index.ts",
        dependsOn: ["gen:demos"],
        cache: {
          input: registryInputs,
          // `build:kumo` runs this script again and reads its cache file.
          output: [
            "packages/kumo/ai/**",
            "packages/kumo/.cache/component-registry-cache.json",
          ],
        },
      },
      "build:kumo": {
        command: "pnpm --filter @cloudflare/kumo build",
        dependsOn: ["gen:registry"],
        cache: {
          input: [
            ...demoInputs,
            ".gitignore",
            "packages/kumo/**",
            "!packages/kumo/node_modules/**",
            "!packages/kumo/ai/**",
            "!packages/kumo/dist/**",
            "!packages/kumo/.cache/**",
            "!packages/kumo/**/*.tsbuildinfo",
          ],
          output: ["packages/kumo/dist/**", "packages/kumo/ai/**"],
        },
      },
      // The Figma sources import these files, so type checks need them.
      "gen:figma-data": {
        command: "pnpm --filter @cloudflare/kumo-figma build:data",
      },
      // Not cached: the site shows the commit and the build time.
      "build:docs": {
        command: "pnpm --filter @cloudflare/kumo-docs-astro build",
        dependsOn: ["build:kumo"],
        cache: false,
      },
    },
  },
  fmt: {
    printWidth: 80,
    sortPackageJson: false,
    ignorePatterns: [
      // Prettier did not format these file types here either.
      "**/*.{astro,hbs,html,jsonc,mdx,mjs,yaml,yml}",
      // Generated files.
      "**/.astro/**",
      "**/CHANGELOG.md",
      "**/theme-{fedramp,kumo}.css",
      "packages/{kumo-docs-astro,kumo-studio}/dist.md",
      // Formatting joins the import lines in its code samples.
      "DOCS/UPDATE-DOCS.md",
      "packages/kumo-screenshot-worker/worker-configuration.d.ts",
    ],
  },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    // The registry-based rules read files that `vp run build:kumo` generates.
    jsPlugins: [
      "./packages/kumo/lint/kumo-plugin.js",
      { name: "jsx-a11y-js", specifier: "eslint-plugin-jsx-a11y" },
    ],
    // Only `packages/*/src` is linted.
    ignorePatterns: [
      ...cloudflare.ignorePatterns,
      "/*",
      "!/packages",
      "/packages/*/*",
      "!/packages/*/src",
    ],
    categories: {
      correctness: "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
      // Some existing comments name rules that are off below.
      reportUnusedDisableDirectives: "off",
    },
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "kumo/no-cross-package-imports": "error",
      "kumo/no-primitive-colors": "error",
      "kumo/no-tailwind-dark-variant": "error",

      // `value != null` is used on purpose to check for both null and undefined.
      "eslint/eqeqeq": ["error", "always", { null: "ignore" }],

      // Style only. Enabling these rewrites hundreds of lines, and many of the
      // files are merged from cloudflare/kumo.
      "eslint/curly": "off",
      "eslint/no-useless-assignment": "off",
      "eslint/prefer-const": "off",
      "import/consistent-type-specifier-style": "off",
      "import/no-namespace": "off",
      "quality/no-array-filter-map": "off",
      "quality/no-conditional-empty-object-spread": "off",
      "react/display-name": "off",
      "react/no-children-prop": "off",
      "react/no-unescaped-entities": "off",
      "typescript/array-type": "off",
      "unicorn/catch-error-name": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/no-typeof-undefined": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/prefer-dom-node-append": "off",
      "unicorn/prefer-import-meta-properties": "off",
      "unicorn/prefer-node-protocol": "off",
      "unicorn/prefer-number-properties": "off",
      "unicorn/prefer-set-has": "off",
      "unicorn/prefer-single-call": "off",
      "unicorn/text-encoding-identifier-case": "off",

      // The library avoids newer runtime APIs in its published output.
      "unicorn/prefer-at": "off",
      "unicorn/prefer-string-replace-all": "off",

      // Registry data, Figma nodes and component props are loosely typed or
      // asserted today. Typing them needs its own review.
      "@nkzw/no-instanceof": "off",
      "quality/no-chained-type-assertions": "off",
      "quality/no-unknown-returns": "off",
      "quality/no-unsafe-dictionary-type": "off",
      "typescript/no-empty-object-type": "off",
      "typescript/no-explicit-any": "off",
      "typescript/no-non-null-assertion": "off",
      "typescript/no-require-imports": "off",
      "typescript/no-unnecessary-type-assertion": "off",
      "typescript/no-unsafe-argument": "off",
      "typescript/no-unsafe-assignment": "off",
      "typescript/no-unsafe-call": "off",
      "typescript/no-unsafe-function-type": "off",
      "typescript/no-unsafe-member-access": "off",
      "typescript/no-unsafe-return": "off",
      "typescript/no-unsafe-type-assertion": "off",
      "typescript/switch-exhaustiveness-check": "off",
      "typescript/use-unknown-in-catch-callback-variable": "off",

      // React Compiler rules and effect dependencies. Fixing these changes
      // render behavior, so each one needs its own review.
      "react/exhaustive-deps": "off",
      "react/immutability": "off",
      "react/purity": "off",
      "react/refs": "off",
      "react/set-state-in-effect": "off",
      "react/static-components": "off",
      "react/use-memo": "off",

      // Async event handlers and `new Promise((r) => setTimeout(r))` are common here.
      "eslint/no-promise-executor-return": "off",
      "typescript/no-misused-promises": "off",

      // False positives: `export *` from Base UI, and buttons that take `type`
      // from props.
      "import/export": "off",
      "react/button-has-type": "off",
    },
    overrides: [
      {
        files: ["**/*.astro"],
        // TypeScript already reports undefined names in `astro check`.
        rules: { "eslint/no-undef": "off" },
      },
      {
        files: ["**/*.test.{ts,tsx}"],
        rules: {
          "vitest/expect-expect": "off",
          "vitest/no-conditional-expect": "off",
          // Assertions are awaited together with `Promise.all`.
          "vitest/require-awaited-expect-poll": "off",
          "vitest/require-mock-type-parameters": "off",
          "vitest/require-to-throw-message": "off",
        },
      },
      {
        files: ["packages/kumo/**"],
        rules: {
          "kumo/enforce-variant-standard": "error",
          "kumo/no-deprecated-props": "error",
          "jsx-a11y/aria-proptypes": "error",
          "jsx-a11y/no-autofocus": "off",
          "jsx-a11y/no-static-element-interactions": "error",
          // The Oxlint versions of these report fewer elements and roles.
          "jsx-a11y/control-has-associated-label": "off",
          "jsx-a11y-js/control-has-associated-label": "warn",
          "jsx-a11y-js/interactive-supports-focus": "error",
          "jsx-a11y-js/no-interactive-element-to-noninteractive-role": "error",
          "jsx-a11y-js/no-noninteractive-element-interactions": "error",
          "jsx-a11y-js/no-noninteractive-element-to-interactive-role": "error",
        },
      },
      {
        files: [
          "packages/kumo-docs-astro/**",
          "packages/kumo-figma/**",
          "packages/kumo-studio/**",
        ],
        rules: { "typescript/restrict-template-expressions": "off" },
      },
      {
        // Demos use placeholder links and controls to show a component's states.
        files: [
          "packages/kumo-docs-astro/src/components/demos/**",
          "packages/kumo-studio/src/components/demos/**",
        ],
        rules: {
          "jsx-a11y/control-has-associated-label": "off",
          "jsx-a11y/no-static-element-interactions": "off",
          "react/jsx-no-target-blank": "off",
        },
      },
      // The docs and the component registry show the source of these demos, so
      // the exceptions are here and not in comments.
      {
        // Placeholder links.
        files: ["packages/*/src/components/demos/HoverCardDemo.tsx"],
        rules: { "jsx-a11y/anchor-is-valid": "off" },
      },
      {
        // The tab label is in the props.
        files: ["packages/*/src/components/demos/TabsDemo.tsx"],
        rules: { "jsx-a11y/anchor-has-content": "off" },
      },
      {
        // `kumo add` copies these tests to projects that may not have Vite+.
        files: ["packages/kumo/src/blocks/**/*.test.{ts,tsx}"],
        rules: { "vite-plus/prefer-vite-plus-imports": "off" },
      },
      {
        // Written for the Figma sandbox, where `var` and `@ts-ignore` work
        // around missing globals and typings.
        files: ["packages/kumo-figma/**"],
        rules: {
          "eslint/no-var": "off",
          "eslint/object-shorthand": "off",
          "eslint/prefer-arrow-callback": "off",
          "typescript/ban-ts-comment": "off",
          "unicorn/prefer-string-raw": "off",
        },
      },
      {
        // On before; the preset turns these off or makes them weaker for some
        // files, so this comes last.
        files: ["**/*"],
        rules: {
          "eslint/constructor-super": "error",
          "eslint/no-class-assign": "error",
          "eslint/no-const-assign": "error",
          "eslint/no-dupe-class-members": "error",
          "eslint/no-dupe-keys": "error",
          "eslint/no-func-assign": "error",
          "eslint/no-import-assign": "error",
          "eslint/no-new-native-nonconstructor": "error",
          "eslint/no-obj-calls": "error",
          "eslint/no-setter-return": "error",
          "eslint/no-this-before-super": "error",
          "eslint/no-unsafe-negation": "error",
          "eslint/no-unused-vars": [
            "error",
            {
              args: "after-used",
              argsIgnorePattern: "^_",
              varsIgnorePattern: "^_",
            },
          ],
          "eslint/no-with": "error",
          "typescript/await-thenable": [
            "error",
            { allowMixedPromiseArrays: false },
          ],
          "typescript/no-meaningless-void-operator": "error",
          "typescript/unbound-method": "error",
        },
      },
      {
        // The `suspicious` rules that these packages had as warnings. Rules that
        // are errors above are not repeated.
        files: [
          "packages/kumo/**",
          "packages/kumo-docs-astro/**",
          "packages/kumo-studio/**",
        ],
        rules: {
          "eslint/block-scoped-var": "warn",
          "eslint/no-extend-native": "warn",
          "eslint/no-new": "warn",
          "eslint/no-unneeded-ternary": "warn",
          "eslint/no-useless-concat": "warn",
          "eslint/no-useless-constructor": "warn",
          "oxc/no-async-endpoint-handlers": "warn",
          "oxc/no-this-in-exported-function": "warn",
          "typescript/no-extraneous-class": "warn",
          "typescript/no-unnecessary-boolean-literal-compare": "warn",
          "typescript/no-unnecessary-type-arguments": "warn",
          "typescript/no-unsafe-enum-comparison": "warn",
          "unicorn/consistent-function-scoping": "warn",
          "unicorn/no-accessor-recursion": "warn",
          "unicorn/no-instanceof-builtins": "warn",
          "unicorn/prefer-add-event-listener": "warn",
          "unicorn/require-module-specifiers": "warn",
          "unicorn/require-post-message-target-origin": "warn",
        },
      },
      {
        // Off in packages/kumo: the fixes use ES2023 array methods, which the
        // library avoids in its published output.
        files: ["packages/kumo-docs-astro/**", "packages/kumo-studio/**"],
        rules: {
          "unicorn/no-array-reverse": "warn",
          "unicorn/no-array-sort": "warn",
        },
      },
    ],
  },
});
