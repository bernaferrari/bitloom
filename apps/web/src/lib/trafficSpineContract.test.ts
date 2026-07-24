import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { isFsmCoachMission } from "./fsmCoach";

const open = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
];

describe("living traffic phases on sequential spine (MIT FSM pedagogy)", () => {
  it("places traffic decode after edge-rise and before Mealy seq-10 + capture window", () => {
    // cert already includes fsm-toggle — traffic is the post-cert FSM spine beat
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.fsm-toggle");
    expect(CERTIFICATION_CAPSULE_IDS).not.toContain("sf.traffic");

    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toEqual([
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
      "sf.ring3",
      "sf.edge-rise",
      "sf.traffic",
      "sf.mutex-light",
      "sf.seq-10",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.meta-sync",
      "sf.uart-shift",
    ]);
    expect(st.requiredIds).toContain("sf.traffic");
    expect(nextLabPathStep(open, "sf.edge-rise")).toBe("sf.traffic");
    expect(nextLabPathStep([...open, "sf.traffic"], "sf.traffic")).toBe(
      "sf.mutex-light",
    );
    expect(nextLabPathStep([...open, "sf.traffic", "sf.mutex-light", "sf.seq-10"], "sf.seq-10")).toBe(
      "sf.sr-nor",
    );
    expect(
      nextLabPathStep(
        [...open, "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor"],
        "sf.sr-nor",
      ),
    ).toBe("sf.jk-ff");
    expect(
      nextLabPathStep(
        [...open, "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff"],
        "sf.jk-ff",
      ),
    ).toBe("sf.setup-live");

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.traffic")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("fsm");
    expect(cap.goal).toMatch(/G|Y|R|Q1|Q0/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.traffic")).toBeTruthy();
    expect(isFsmCoachMission("sf.traffic")).toBe(true);
  });
});
