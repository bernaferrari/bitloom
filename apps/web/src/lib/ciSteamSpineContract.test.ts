import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("CI keeps MIT spine + Steam honesty automated", () => {
  it("runs gate1, spine, and non-strict steam readiness", () => {
    const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
    const runs = [...ci.matchAll(/^\s*-?\s*run:\s*(.+)$/gm)].map((m) => m[1]!.trim());
    expect(runs.some((r) => r === "pnpm gate1:smoke")).toBe(true);
    expect(runs.some((r) => r === "pnpm spine:smoke")).toBe(true);
    expect(runs.some((r) => r === "pnpm steam:readiness")).toBe(true);
    expect(runs.some((r) => r.includes("steam:readiness:strict"))).toBe(false);
    expect(runs.some((r) => r.startsWith("pnpm soak:gate1"))).toBe(true);
  });
});
