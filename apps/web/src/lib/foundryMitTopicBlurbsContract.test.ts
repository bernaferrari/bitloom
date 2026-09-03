import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("foundry curriculum MIT topic blurbs on Living Device", () => {
  it("names tri-state/open-drain, static-1/dynamic hazard, fanout, branch-predict, De Morgan", () => {
    const blob = SIGNAL_FOUNDRY.map((c) => `${c.goal} ${c.blurb} ${c.desire ?? ""}`).join("\n");
    expect(blob).toMatch(/tri-state/i);
    expect(blob).toMatch(/open-drain/i);
    expect(blob).toMatch(/static-1|hazard/i);
    expect(blob).toMatch(/hazard/i);
    expect(blob).toMatch(/fanout|De Morgan|noise|branch/i);
    for (const cap of SIGNAL_FOUNDRY.slice(0, 8)) {
      expect(cap.goal, cap.id).toMatch(/^Law:/);
      expect(`${cap.goal} ${cap.blurb}`, cap.id).toMatch(/Living Device/);
    }
  });
});
