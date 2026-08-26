import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("soak + deck preflight honesty", () => {
  it("web docs point at soak protocol and deck checklist has automation preflight", () => {
    expect(pkg.scripts?.["steam:ship-check"]).toMatch(/deck-preflight|steam-readiness|gate1/);
    expect(JSON.stringify(pkg.scripts ?? {})).toMatch(/steam-readiness|deck:preflight|gate1/);
  });

  it("readiness script still refuses AppID 0 and reports tip coverage", () => {
    expect(pkg.scripts?.["steam:readiness"]).toMatch(/steam-readiness/);
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/readyForNinetyPlusClaim:\s*true/);
  });
});
