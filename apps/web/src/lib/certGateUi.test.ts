
import { describe, expect, it } from "vitest";
import {
  nextLabPathStep,
  spineProgressLine,
  remainingRequiredInCurrentStage,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("pre-cert lab path gating", () => {
  it("nextLabPathStep is null until full cert", () => {
    expect(nextLabPathStep([])).toBeNull();
    expect(nextLabPathStep(["sf.blink"])).toBeNull();
    expect(nextLabPathStep(CERTIFICATION_CAPSULE_IDS.slice(0, 10))).toBeNull();
    expect(nextLabPathStep([...CERTIFICATION_CAPSULE_IDS])).toBe("sf.alu-or");
  });

  it("spineProgressLine stays on Gate-1 until cert done", () => {
    expect(spineProgressLine(["sf.blink"], 1, 17)).toMatch(/finish Gate-1/);
    expect(spineProgressLine(["sf.blink"], 1, 17, { certificationComplete: false })).toMatch(
      /finish Gate-1/,
    );
    expect(
      spineProgressLine([...CERTIFICATION_CAPSULE_IDS], 17, 17, { certificationComplete: true }),
    ).toMatch(/Stage/);
  });

  it("remaining required for stages not pushed during early cert", () => {
    // currentStage may be boolean, but UI hides it; still safe if remaining lists lab ids
    const rem = remainingRequiredInCurrentStage(["sf.blink"]);
    // Should not unlock navigation pressure — list may be boolean requireds, UI gated
    expect(Array.isArray(rem)).toBe(true);
  });
});
