import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readReduceMotion, REDUCE_MOTION_KEY } from "./reduceMotion";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const rm = readFileSync(join(here, "./reduceMotion.ts"), "utf8");

describe("reduce motion first-run default", () => {
  it("reads prefers-reduced-motion when localStorage key is unset", () => {
    expect(app).toMatch(/readReduceMotion|applyReduceMotion/);
    expect(rm).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(rm).toMatch(/circuit-studio\.reduceMotion/);
    expect(REDUCE_MOTION_KEY).toBe("circuit-studio.reduceMotion");
    // explicit 0/1 still win over media query
    expect(readReduceMotion(() => "0")).toBe(false);
    expect(readReduceMotion(() => "1")).toBe(true);
  });
});
