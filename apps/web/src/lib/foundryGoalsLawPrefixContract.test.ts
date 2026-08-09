import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("foundry capsule goals lead with Law: on Living Device", () => {
  it("every goal is Law-/Blueprint-/Edit-prefixed and instructional goals name Living Device", () => {
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
    const goals = [...fc.matchAll(/goal:\s*"([^"]+)"/g)].flatMap((m) => (m[1] ? [m[1]] : []));
    expect(goals.length).toBeGreaterThan(50);
    for (const g of goals) {
      expect(
        /^(Law:|Blueprint|Edit Code|Blueprint Desk)/.test(g),
        g.slice(0, 80),
      ).toBe(true);
    }
    const law = goals.filter((g) => g.startsWith("Law:"));
    expect(law.length).toBeGreaterThan(40);
    // MIT-critical goals stay concrete
    const blob = law.join("\n");
    expect(blob).toMatch(/Living Device/);
    expect(blob).toMatch(/mux|Sum|register|hazard|CMOS|NAND|CPI|forward|stall|one-hot/i);
    expect(blob).not.toMatch(/Law: Law:/);
  });
});
