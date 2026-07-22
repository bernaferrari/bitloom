import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("CI keeps Steam software gates without 90% claims", () => {
  it("runs gate1 / spine / readiness and never auto-claims reviews", () => {
    const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
    expect(ci).toMatch(/gate1-smoke|gate1:smoke/);
    expect(ci).toMatch(/curriculum-spine-smoke|spine/);
    expect(ci).toMatch(/steam-readiness|steam:readiness/);
    expect(ci).not.toMatch(/readyForNinetyPlusClaim:\s*true|claim 90%|90%\+ positive/i);
  });
});
