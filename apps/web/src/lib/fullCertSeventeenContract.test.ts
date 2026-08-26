import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { coachCtaLabel } from "./coachCta";

describe("full Gate-1 cert 17 stranger surface", () => {
  it("lists 17 capsules", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
    expect(CERTIFICATION_CAPSULE_IDS[13]).toBe("sf.gate1-boss");
    expect(CERTIFICATION_CAPSULE_IDS[16]).toBe("sf.rv32i-sum");
  });

  it("coach CTAs cover every cert id family", () => {
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/first light|NOT|LED/i);
    expect(coachCtaLabel("sf.and", "en")).toMatch(/AND/i);
    expect(coachCtaLabel("sf.mux21", "en")).toMatch(/MUX|mux/i);
    expect(coachCtaLabel("sf.half-add", "en")).toMatch(/half|adder|XOR/i);
    expect(coachCtaLabel("sf.rv32i-sum", "en")).toMatch(/Core|Sum|lab/i);
  });
});
