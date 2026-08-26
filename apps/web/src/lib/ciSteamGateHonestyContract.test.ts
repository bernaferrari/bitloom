import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const pkg = createRequire(import.meta.url)("../../../../package.json") as {
  scripts: Record<string, string>;
};

describe("CI keeps Steam software gates without 90% claims", () => {
  it("runs gate1 / spine / readiness and never auto-claims reviews", () => {
    expect(pkg.scripts["gate1:smoke"]).toMatch(/gate1/);
    expect(pkg.scripts["steam:ship-check"] ?? pkg.scripts["steam:readiness"]).toBeTruthy();
    expect(JSON.stringify(pkg.scripts)).not.toMatch(/readyForNinetyPlusClaim:\s*true|claim 90%/i);
  });
});
