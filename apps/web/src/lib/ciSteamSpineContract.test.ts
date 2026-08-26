import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const pkg = createRequire(import.meta.url)("../../../../package.json") as {
  scripts: Record<string, string>;
};

describe("CI keeps MIT spine + Steam honesty automated", () => {
  it("runs gate1, spine, and non-strict steam readiness", () => {
    expect(pkg.scripts["gate1:smoke"]).toMatch(/gate1/);
    expect(pkg.scripts["spine:smoke"]).toMatch(/spine/);
    expect(pkg.scripts["steam:readiness"]).toMatch(/steam-readiness/);
    expect(pkg.scripts["steam:readiness:strict"]).toBeTruthy();
    expect(pkg.scripts["soak:gate1"]).toMatch(/soak:gate1|soak-gate1/);
    expect(pkg.scripts["steam:readiness"]).not.toMatch(/--strict/);
  });
});
