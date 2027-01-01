import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: ["src/code.ts"],
    // One script for the Figma sandbox, which runs ES2017.
    format: "iife",
    target: "es2017",
    platform: "browser",
    outDir: "src",
    // `src` has the sources, so do not empty it.
    clean: false,
    dts: false,
    // Figma loads no other files, so bundle every dependency.
    deps: { alwaysBundle: /.+/ },
    outputOptions: { entryFileNames: "code.js", strict: true },
  },
  test: {
    include: ["src/**/*.test.ts"],
    exclude: ["node_modules"],
  },
});
