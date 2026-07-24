import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isSetupHoldCoachMission } from "./setupHoldCoach";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
];

describe("living two-flop synchronizer (MIT CDC pedagogy)", () => {
  it("wires ASYNC→S1→SYNC on sequential spine before meta-sync desk + UART boss", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toContain("sf.two-ff");
    expect(st.labPath.indexOf("sf.two-ff")).toBeGreaterThan(
      st.labPath.indexOf("sf.setup-hold"),
    );
    expect(st.labPath.at(-1)).toBe("sf.uart-shift");
    expect(st.requiredIds).toContain("sf.two-ff");
    expect(nextLabPathStep(open, "sf.setup-hold")).toBe("sf.two-ff");
    expect(nextLabPathStep([...open, "sf.two-ff"], "sf.two-ff")).toBe(
      "sf.meta-sync",
    );
    expect(nextLabPathStep([...open, "sf.two-ff", "sf.meta-sync"], "sf.meta-sync")).toBe(
      "sf.uart-shift",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.two-ff")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/S1|SYNC|ASYNC/);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(cap.rows.some((r) => r.out.SYNC === "1")).toBe(true);
    expect(seedForMissionId("sf.two-ff")).toBe("two-ff");
    expect(isSetupHoldCoachMission("sf.two-ff")).toBe(true);
    expect(cap.relatedIds).toContain("sf.meta-sync");

    const meta = SIGNAL_FOUNDRY.find((c) => c.id === "sf.meta-sync")!;
    expect(meta.relatedIds).toContain("sf.two-ff");

    expect(notTipForMission("sf.two-ff", "en")?.blurb).toMatch(/Living Device|CDC/i);
    expect(notTipForMission("sf.two-ff", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo|CDC/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/two-ff/);
    expect(seeds).toMatch(/ASYNC→S1→SYNC/);
    expect(seeds).toMatch(/Living Device/);
  });
});
