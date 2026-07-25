import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.noise-fanout",
] as const;

describe("MIT specialty labs on Living Device (tri-state, hazards, margins)", () => {
  it("registers specialty static_cert capsules with Law goals and blueprint phrases", () => {
    for (const id of SPECIALTY) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold).toBe("blueprint");
      expect(cap!.goal).toMatch(/^Law:/);
      expect(cap!.blurb).toMatch(/^Law:/);
      expect(cap!.goal + cap!.blurb).toMatch(/Living Device/);
      expect(cap!.blueprint?.prompt || "").toMatch(/Living Device|closed-tool/i);
      expect((cap!.blueprint?.keyPhrases || []).length).toBeGreaterThanOrEqual(3);
    }
    const tri = SIGNAL_FOUNDRY.find((c) => c.id === "sf.tri-state")!;
    expect(tri.goal + (tri.blueprint?.prompt || "")).toMatch(/tri-state|Z|fight|X/i);
    const od = SIGNAL_FOUNDRY.find((c) => c.id === "sf.open-drain")!;
    expect(od.goal + (od.blueprint?.prompt || "")).toMatch(/open-drain|pull-up|wired-AND/i);
    const sh = SIGNAL_FOUNDRY.find((c) => c.id === "sf.static-hazard")!;
    expect(sh.goal + (sh.blueprint?.prompt || "")).toMatch(/static-1|glitch|consensus/i);
    const nf = SIGNAL_FOUNDRY.find((c) => c.id === "sf.noise-fanout")!;
    expect(nf.goal + (nf.blueprint?.prompt || "")).toMatch(/noise margin|fanout|Vih|Vil/i);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    for (const id of SPECIALTY) expect(dl).toContain(id);
    expect(dl).toMatch(/digital_abstraction:[\s\S]*sf\.tri-state/);
    expect(dl).toMatch(/boolean_algebra:[\s\S]*sf\.static-hazard/);
  });

  it("quiz bank names clk-to-q beside setup/hold", () => {
    const q1 = readFileSync(join(__dirname, "quiz1Bank.ts"), "utf8");
    expect(q1).toMatch(/prac\.clk_to_q/);
    expect(q1).toMatch(/clk-to-q/);
    expect(q1).toMatch(/hold/);
  });
});
