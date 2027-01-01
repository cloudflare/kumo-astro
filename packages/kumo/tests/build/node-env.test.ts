import { describe, it, expect } from "vite-plus/test";
import { existsSync, readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const distDir = join(__dirname, "../../dist");
const isBuilt = existsSync(join(distDir, "index.js"));

describe.skipIf(!isBuilt)("Development warnings (Post-Build)", () => {
  it("should leave process.env.NODE_ENV for the app to replace", () => {
    const code = readdirSync(distDir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".js") && !file.startsWith("command-line"))
      .map((file) => readFileSync(join(distDir, file), "utf8"))
      .join("\n");

    // Input warns about a missing accessible name outside production.
    expect(code.includes("process.env.NODE_ENV")).toBe(true);
    expect(code.includes("Input must have an accessible name")).toBe(true);
  });
});
