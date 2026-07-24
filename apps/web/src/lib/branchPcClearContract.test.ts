
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { nextLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

const prior = [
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
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.branch-pc structure lab clear", () => {
  it("I/O seed arms MUX2 — NEXT = TAKEN ? TGT : PC4", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "structure")!.labPath[2]).toBe("sf.branch-pc");
    expect(nextLabPathStep(prior, "sf.datapath1")).toBe("sf.branch-pc");
    const b = seedSrc.split('kind === "branch-pc"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-MUX2/);
    expect(b).not.toMatch(/addWire/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(buildScaffoldHint(missionById("sf.branch-pc")!)).toMatch(/MUX|NEXT|TAKEN/i);
  });

  it("place spine MUX2 then wire", () => {
    const m = missionById("sf.branch-pc")!;
    expect(recommendedPlaceType(m, [])).toBe("C-MUX2");
    expect(recommendedPlaceType(m, [{ typeId: "C-MUX2" } as never])).toBeNull();
  });

  it("mux geometry clears and unlocks regfile2", () => {
    const m = missionById("sf.branch-pc")!;
    const components = [
      { id: "pc4", typeId: "C-INPUT", x: 140, y: 160, label: "PC4" },
      { id: "tgt", typeId: "C-INPUT", x: 140, y: 240, label: "TGT" },
      { id: "tk", typeId: "C-INPUT", x: 140, y: 320, label: "TAKEN" },
      { id: "mx", typeId: "C-MUX2", x: 360, y: 200, label: "npc" },
      { id: "n", typeId: "C-LED", x: 560, y: 210, label: "NEXT" },
    ] as never[];
    const wires = [
      W("w1", [168, 174, 360, 210]),
      W("w2", [168, 254, 360, 222]),
      W("w3", [168, 334, 360, 234]),
      W("w4", [412, 222, 560, 224]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.branch-pc"], "sf.branch-pc")).toBe("sf.mem-bit");
  });
});
