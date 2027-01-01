import { defineConfig, esmExternalRequirePlugin } from "vite-plus";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { readdirSync } from "fs";
import type { UserConfig as PackUserConfig } from "vite-plus/pack";
import { rebuildSignalPlugin } from "./vite-plugin-rebuild-signal";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Dynamically discover primitive files
function getPrimitiveEntries() {
  const primitivesDir = resolve(__dirname, "src/primitives");
  const entries: Record<string, string> = {};

  try {
    const files = readdirSync(primitivesDir);
    for (const file of files) {
      if (file.endsWith(".ts") && file !== "index.ts") {
        const name = file.replace(".ts", "");
        entries[`primitives/${name}`] = resolve(primitivesDir, file);
      }
    }
  } catch (e) {
    // Primitives directory doesn't exist yet (first build)
  }

  return entries;
}

const packEntries = {
  // Main entry point
  index: resolve(__dirname, "src/index.ts"),
  // Dynamically add primitive entries
  ...getPrimitiveEntries(),
  // Component entry points
  "components/badge": resolve(__dirname, "src/components/badge/index.ts"),
  "components/banner": resolve(__dirname, "src/components/banner/index.ts"),
  "components/button": resolve(__dirname, "src/components/button/index.ts"),
  "components/date-range-picker": resolve(
    __dirname,
    "src/components/date-range-picker/index.ts",
  ),
  "components/chart": resolve(__dirname, "src/components/chart/index.ts"),
  "components/checkbox": resolve(__dirname, "src/components/checkbox/index.ts"),
  "components/clipboard-text": resolve(
    __dirname,
    "src/components/clipboard-text/index.ts",
  ),
  "components/code": resolve(__dirname, "src/components/code/index.ts"),
  "components/combobox": resolve(__dirname, "src/components/combobox/index.ts"),
  "components/dialog": resolve(__dirname, "src/components/dialog/index.ts"),
  "components/dropdown": resolve(__dirname, "src/components/dropdown/index.ts"),
  "components/collapsible": resolve(
    __dirname,
    "src/components/collapsible/index.ts",
  ),
  "components/field": resolve(__dirname, "src/components/field/index.ts"),

  "components/input": resolve(__dirname, "src/components/input/index.ts"),
  "components/input-group": resolve(
    __dirname,
    "src/components/input-group/index.ts",
  ),
  "components/layer-card": resolve(
    __dirname,
    "src/components/layer-card/index.ts",
  ),
  "components/label": resolve(__dirname, "src/components/label/index.ts"),
  "components/loader": resolve(__dirname, "src/components/loader/index.ts"),
  "components/menubar": resolve(__dirname, "src/components/menubar/index.ts"),
  "components/meter": resolve(__dirname, "src/components/meter/index.ts"),
  "components/pagination": resolve(
    __dirname,
    "src/components/pagination/index.ts",
  ),
  "components/select": resolve(__dirname, "src/components/select/index.ts"),
  "components/surface": resolve(__dirname, "src/components/surface/index.ts"),
  "components/switch": resolve(__dirname, "src/components/switch/index.ts"),
  "components/table": resolve(__dirname, "src/components/table/index.ts"),
  "components/tabs": resolve(__dirname, "src/components/tabs/index.ts"),
  "components/text": resolve(__dirname, "src/components/text/index.ts"),
  "components/toast": resolve(__dirname, "src/components/toast/index.ts"),
  "components/tooltip": resolve(__dirname, "src/components/tooltip/index.ts"),
  "components/popover": resolve(__dirname, "src/components/popover/index.ts"),
  "components/sensitive-input": resolve(
    __dirname,
    "src/components/sensitive-input/index.ts",
  ),
  "components/radio": resolve(__dirname, "src/components/radio/index.ts"),
  "components/command-palette": resolve(
    __dirname,
    "src/components/command-palette/index.ts",
  ),
  "components/link": resolve(__dirname, "src/components/link/index.ts"),
  "components/breadcrumbs": resolve(
    __dirname,
    "src/components/breadcrumbs/index.ts",
  ),
  "components/empty": resolve(__dirname, "src/components/empty/index.ts"),
  "components/grid": resolve(__dirname, "src/components/grid/index.ts"),
  "components/cloudflare-logo": resolve(
    __dirname,
    "src/components/cloudflare-logo/index.ts",
  ),
  "components/date-picker": resolve(
    __dirname,
    "src/components/date-picker/index.ts",
  ),
  "components/flow": resolve(__dirname, "src/components/flow/index.ts"),
  "components/autocomplete": resolve(
    __dirname,
    "src/components/autocomplete/index.ts",
  ),
  "components/sidebar": resolve(__dirname, "src/components/sidebar/index.ts"),
  "components/table-of-contents": resolve(
    __dirname,
    "src/components/table-of-contents/index.ts",
  ),
  "components/navigation-menu": resolve(
    __dirname,
    "src/components/navigation-menu/index.ts",
  ),
  "components/kbd": resolve(__dirname, "src/components/kbd/index.ts"),
  "components/separator": resolve(
    __dirname,
    "src/components/separator/index.ts",
  ),
  "components/aspect-ratio": resolve(
    __dirname,
    "src/components/aspect-ratio/index.ts",
  ),
  "components/card": resolve(__dirname, "src/components/card/index.ts"),
  "components/toggle": resolve(__dirname, "src/components/toggle/index.ts"),
  "components/toggle-group": resolve(
    __dirname,
    "src/components/toggle-group/index.ts",
  ),
  "components/scroll-area": resolve(
    __dirname,
    "src/components/scroll-area/index.ts",
  ),
  "components/native-select": resolve(
    __dirname,
    "src/components/native-select/index.ts",
  ),
  "components/hover-card": resolve(
    __dirname,
    "src/components/hover-card/index.ts",
  ),
  "components/resizable": resolve(
    __dirname,
    "src/components/resizable/index.ts",
  ),
  // PLOP_INJECT_COMPONENT_ENTRY
  // Utils entry point
  utils: resolve(__dirname, "src/utils/index.ts"),
  // Primitives entry point (base-ui re-exports)
  primitives: resolve(__dirname, "src/primitives/index.ts"),
  // Registry entry point (component metadata types)
  registry: resolve(__dirname, "src/registry/index.ts"),
  // Catalog module entry point (runtime validation, JSON UI rendering)
  catalog: resolve(__dirname, "src/catalog/index.ts"),
  // Shiki-powered code highlighting (separate entry to avoid bundle bloat)
  code: resolve(__dirname, "src/code/index.ts"),
  "code/server": resolve(__dirname, "src/code/server.tsx"),
  // AI schemas for runtime validation (compiled to avoid consumers type-checking raw .ts)
  "ai/schemas": resolve(__dirname, "ai/schemas.ts"),
  // Theme generator utilities for consumers extending the theme
  "scripts/theme-generator/config": resolve(
    __dirname,
    "scripts/theme-generator/config.ts",
  ),
  "scripts/theme-generator/types": resolve(
    __dirname,
    "scripts/theme-generator/types.ts",
  ),
};

// Each of these is a script of its own.
const cliFiles = [
  "cli",
  "commands/ls",
  "commands/doc",
  "commands/init",
  "commands/blocks",
  "commands/add",
  "commands/ai",
];

const alias = { "@": resolve(__dirname, "src") };

// Vendor chunks for large dependencies
function vendorChunk(id: string): string | null {
  if (!id.includes("node_modules")) return null;
  // clsx + tailwind-merge utilities
  if (id.includes("clsx") || id.includes("tailwind-merge")) {
    return "vendor-styling";
  }
  // Floating UI positioning libraries
  if (id.includes("@floating-ui")) return "vendor-floating-ui";
  // Base UI components
  if (id.includes("@base-ui")) return "vendor-base-ui";
  // Other vendor dependencies
  if (
    id.includes("tabbable") ||
    id.includes("use-sync-external-store") ||
    id.includes("reselect")
  ) {
    return "vendor-utils";
  }
  return null;
}

// `vp pack` does not fail on type errors. `vp check` and `typecheck` do.
export default defineConfig({
  resolve: { alias },
  // Bundled code and declarations need opposite settings: the code includes its
  // dependencies, the declarations only refer to them.
  pack: ({ watch }) => [
    {
      name: "js",
      entry: packEntries,
      format: "esm",
      platform: "browser",
      // Rolldown replaces NODE_ENV for browser builds. Keep it, so that apps
      // still get the development warnings.
      define: { "process.env.NODE_ENV": "process.env.NODE_ENV" },
      dts: false,
      alias,
      // Don't clear dist/ on every rebuild in dev
      clean: !watch,
      // Faster sourcemaps in dev
      sourcemap: watch ? "inline" : true,
      // The Vite 7 default. Vite 8 raised it, which would drop older browsers.
      target: ["chrome107", "edge107", "firefox104", "safari16"],
      deps: {
        // Bundle everything except peer dependencies. This includes
        // @base-ui/react and what it uses (tabbable, floating-ui, etc).
        alwaysBundle: [/./],
        onlyBundle: false,
        // React is externalized by `esmExternalRequirePlugin` below.
        neverBundle: (id, importer) =>
          id === "@phosphor-icons/react" ||
          // The server entry loads shiki at runtime in Node.js. Bundling it
          // would add "use client" directives to it.
          ((id === "shiki" || id.startsWith("shiki/")) &&
            !!importer?.includes("code/server")),
      },
      plugins: [
        // Some bundled dependencies are CommonJS and call `require("react")`.
        // Rolldown keeps those calls as they are, which fails when Node imports
        // the published ESM. This plugin turns them into imports.
        esmExternalRequirePlugin({
          external: [/^react(\/|$)/, /^react-dom(\/|$)/],
        }),
        rebuildSignalPlugin(),
      ],
      // The banner below adds "use client" back to every client chunk.
      checks: { moduleLevelDirective: false },
      // Leave out the comments that name the source file of each module.
      inputOptions: { experimental: { attachDebugInfo: "none" } },
      outputOptions: {
        entryFileNames: "[name].js",
        // Chunk filenames without double-dashes (fixes Jest resolution issues)
        chunkFileNames: (chunk) =>
          `chunks/${chunk.name.replace(/[-_]+$/, "") || "chunk"}-[hash:16].js`,
        // Use only alphanumeric characters in hashes to avoid filename issues
        hashCharacters: "base36",
        hoistTransitiveImports: false,
        // Keep whitespace, so that bundlers can still read the pure annotations.
        minify: watch
          ? false
          : { compress: true, mangle: true, codegen: false },
        minifyInternalExports: true,
        topLevelVar: true,
        comments: { annotation: true, jsdoc: false, legal: true },
        // RSC apps need this directive on all components that use hooks/events.
        // Exception: server utilities should NOT have "use client"
        banner: (chunk) =>
          chunk.name === "code/server" || chunk.fileName.includes("code/server")
            ? ""
            : '"use client";\n',
        codeSplitting: { groups: [{ name: vendorChunk, debugName: "vendor" }] },
      },
    },
    {
      name: "types",
      // One declaration file for each source file.
      entry: [
        "src/**/*.{ts,tsx}",
        "ai/**/*.ts",
        "scripts/theme-generator/**/*.ts",
        "!**/*.{test,stories}.{ts,tsx}",
        "!**/*.d.ts",
      ],
      root: ".",
      format: "esm",
      platform: "neutral",
      unbundle: true,
      dts: { dtsOnly: true, sourcemap: true },
      deps: { neverBundle: true },
      outExtensions: () => ({ dts: ".d.ts" }),
      clean: false,
    },
    // One build per script, so that they share no chunks.
    ...cliFiles.map((file): PackUserConfig => ({
      name: `cli/${file}`,
      entry: { [`command-line/${file}`]: `src/command-line/${file}.ts` },
      format: "esm",
      platform: "node",
      target: "node18",
      dts: false,
      deps: { neverBundle: true },
      outExtensions: () => ({ js: ".js" }),
      clean: false,
    })),
  ],
});
