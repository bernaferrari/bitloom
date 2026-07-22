import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildClaSnap } from "./claCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("CLA coach UI", () => {
  it("contrasts ripple hops vs CLA depth", () => {
    const s = buildClaSnap({ aBits: [1, 0, 1, 0], bBits: [1, 1, 0, 0] });
    expect(s.rippleDepth).toBe(4);
    expect(s.claDepth).toBeLessThan(s.rippleDepth);
    expect(s.gpLine).toMatch(/g0=/);
    expect(s.blurb.toLowerCase()).toMatch(/g|p|carry|ripple|cla|parallel/);
  });

  it("dock shows GP, depth, bit sums", () => {
    expect(preferredLabCoachTab("sf.cla-idea")).toBe("cla");
    expect(dock).toMatch(/data-cla-depth/);
    expect(dock).toMatch(/data-cla-group-g/);
    expect(dock).toMatch(/data-cla-bits/);
    expect(dock).toMatch(/data-cla-blurb/);
    expect(dock).toMatch(/data-cla-gp-line/);
    expect(dock).toMatch(/from "\.\.\/lib\/claCoach"/);
    expect(dock).toMatch(/from "\.\.\/lib\/cacheCoach"/);
    expect(dock).toMatch(/from "\.\.\/lib\/fsmCoach"/);
  });
});
