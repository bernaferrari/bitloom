import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isSetupHoldCoachMission } from "./setupHoldCoach";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const afterEdge = [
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

const afterTraffic = [...afterEdge, "sf.traffic"];

describe("living setup-live on sequential spine (MIT timing pedagogy)", () => {
  it("places capture window after traffic FSM and before static setup-hold desk", () => {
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
    expect(st.requiredIds).toContain("sf.setup-live");
    expect(nextLabPathStep(afterEdge, "sf.edge-rise")).toBe("sf.traffic");
    expect(nextLabPathStep(afterTraffic, "sf.traffic")).toBe("sf.mutex-light");
    expect(nextLabPathStep([...afterTraffic, "sf.mutex-light"], "sf.mutex-light")).toBe(
      "sf.seq-10",
    );
    expect(
      nextLabPathStep(
        [...afterTraffic, "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live"],
        "sf.setup-live",
      ),
    ).toBe("sf.setup-hold");

    const live = SIGNAL_FOUNDRY.find((c) => c.id === "sf.setup-live")!;
    expect(live.scaffold).toBe("living");
    expect(live.domainId).toBe("sequential_timing");
    expect(`${live.desire} ${live.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.setup-live")).toBe("setup-live");
    expect(isSetupHoldCoachMission("sf.setup-live")).toBe(true);

    const hold = SIGNAL_FOUNDRY.find((c) => c.id === "sf.setup-hold")!;
    expect(hold.scaffold).toBe("blueprint");

    const weak = livingLabsForWeakDomains(["sequential_timing"])[0];
    expect(weak).toBeDefined();
    expect(weak!.missionId).toMatch(/setup-live|edge-rise|reg-hold|two-ff|fsm|traffic/);
  });
});
