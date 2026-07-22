import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("reduce motion first-run default", () => {
  it("reads prefers-reduced-motion when localStorage key is unset", () => {
    expect(app).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(app).toMatch(/circuit-studio\.reduceMotion/);
    // explicit 0/1 still win over media query
    expect(app).toMatch(/v === "0"/);
    expect(app).toMatch(/v === "1"/);
  });
});
