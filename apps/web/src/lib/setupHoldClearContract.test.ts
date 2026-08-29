import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
import { nextLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { blueprintMisses } from "./steamBridge";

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
];

describe("sf.setup-hold timing desk", () => {
  it("is blueprint after living capture window on sequential path", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toContain("sf.setup-live");
    expect(st.labPath[3]).toBe("sf.ring3");
    expect(st.labPath[4]).toBe("sf.edge-rise");
    expect(st.labPath[5]).toBe("sf.traffic");
    expect(st.labPath[10]).toBe("sf.setup-live");
    expect(st.labPath[11]).toBe("sf.setup-hold");
    expect(nextLabPathStep(open, "sf.gray2")).toBe("sf.ring3");
    expect(nextLabPathStep([...open, "sf.ring3"], "sf.ring3")).toBe("sf.edge-rise");
    expect(nextLabPathStep([...open, "sf.ring3", "sf.edge-rise"], "sf.edge-rise")).toBe(
      "sf.traffic",
    );
    expect(nextLabPathStep([...open, "sf.edge-rise", "sf.traffic"], "sf.traffic")).toBe(
      "sf.mutex-light",
    );
    expect(
      nextLabPathStep(
        [
          ...open,
          "sf.edge-rise",
          "sf.traffic",
          "sf.mutex-light",
          "sf.seq-10",
          "sf.sr-nor",
          "sf.jk-ff",
          "sf.setup-live",
        ],
        "sf.setup-live",
      ),
    ).toBe("sf.setup-hold");
    const m = missionById("sf.setup-hold")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/Timing|setup|period/i);
  });

  it("accepts MIT period/hold answer; rejects fluff", () => {
    const m = missionById("sf.setup-hold")!;
    const good = scoreBlueprintAnswer(
      "Min period 420ps = 40 clk-q + 300 logic max + 80 setup. Hold safe yes: contamination 30+40 >= 25. D must be stable before the CLK edge.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    expect(good.hits.length).toBeGreaterThanOrEqual(4);

    const bad = scoreBlueprintAnswer("clocks are fast sometimes", m.blueprint!);
    expect(bad.ok).toBe(false);
    expect(
      blueprintMisses("clocks are fast sometimes", m.blueprint!.keyPhrases).length,
    ).toBeGreaterThan(0);
  });

  it("next after setup-hold is two-ff then meta-sync then uart-shift boss", () => {
    expect(
      nextLabPathStep(
        [
          ...open,
          "sf.edge-rise",
          "sf.traffic",
          "sf.mutex-light",
          "sf.seq-10",
          "sf.sr-nor",
          "sf.jk-ff",
          "sf.setup-live",
          "sf.setup-hold",
        ],
        "sf.setup-hold",
      ),
    ).toBe("sf.two-ff");
    expect(
      nextLabPathStep(
        [
          ...open,
          "sf.edge-rise",
          "sf.traffic",
          "sf.mutex-light",
          "sf.seq-10",
          "sf.sr-nor",
          "sf.jk-ff",
          "sf.setup-live",
          "sf.setup-hold",
          "sf.two-ff",
        ],
        "sf.two-ff",
      ),
    ).toBe("sf.meta-sync");
    expect(
      nextLabPathStep(
        [
          ...open,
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
        ],
        "sf.meta-sync",
      ),
    ).toBe("sf.uart-shift");
  });
});
