import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.static-0-hazard",
  "sf.dynamic-hazard",
  "sf.noise-fanout",
  "sf.mealy-moore",
] as const;

describe("MIT specialty labs on Living Device (tri-state, hazards, Mealy/Moore)", () => {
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
      expect(cap!.relatedIds?.length ?? 0, id).toBeGreaterThanOrEqual(2);
    }
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.tri-state")!.goal).toMatch(/tri-state|Z|X/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.open-drain")!.goal).toMatch(/open-drain|pull-up|wired-AND/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.static-hazard")!.goal).toMatch(/static-1/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.static-0-hazard")!.goal).toMatch(/static-0/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.dynamic-hazard")!.goal).toMatch(/dynamic hazard/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.mealy-moore")!.goal).toMatch(/Mealy|Moore/i);
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.noise-fanout")!.goal).toMatch(/noise margin|fanout/i);

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    for (const id of SPECIALTY) expect(dl).toContain(id);
  });

  it("quiz bank names clk-to-q, dynamic/static-0 hazards, and Mealy/Moore", () => {
    const q1 = readFileSync(join(__dirname, "quiz1Bank.ts"), "utf8");
    expect(q1).toMatch(/prac\.clk_to_q/);
    expect(q1).toMatch(/clk-to-q/);
    expect(q1).toMatch(/prac\.dynamic_hazard/);
    expect(q1).toMatch(/prac\.static_0_hazard/);
    expect(q1).toMatch(/prac\.mealy_moore/);
  });
});
