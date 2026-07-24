
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { nextLabPathStep, firstLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";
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
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake",
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.rv-decode Stage 5 open", () => {
  it("I/O seed arms XOR after structure", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(firstLabPathStep(st)).toBe("sf.rv-decode");
    expect(nextLabPathStep(prior, "sf.handshake")).toBe("sf.rv-decode");
    const b = seedSrc.split('kind === "rv-decode"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-XOR/);
    expect(b).not.toMatch(/addWire/);
    expect(buildScaffoldHint(missionById("sf.rv-decode")!)).toMatch(/XOR|OR|MUX|Decode/i);
  });

  it("place spine XOR → OR → MUX2", () => {
    const m = missionById("sf.rv-decode")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" } as never])).toBe("C-OR");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-XOR" } as never, { typeId: "C-OR" } as never]),
    ).toBe("C-MUX2");
  });

  it("decode geometry clears and unlocks rv32i-build", () => {
    const m = missionById("sf.rv-decode")!;
    // same pattern as alu-or / structure: A,B into XOR and OR; S selects
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 170, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 140, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 140, y: 320, label: "S" },
      { id: "x", typeId: "C-XOR", x: 320, y: 160 },
      { id: "o", typeId: "C-OR", x: 320, y: 260 },
      { id: "m", typeId: "C-MUX2", x: 500, y: 200, label: "sel" },
      { id: "y", typeId: "C-LED", x: 660, y: 218, label: "Y" },
    ] as never[];
    // Try geometry from rvLab first by reading - use alu-or style wires adapted
    const wires = [
      W("w1", [168, 184, 320, 172]),
      W("w2", [168, 254, 320, 188]),
      W("w3", [168, 184, 320, 272]),
      W("w4", [168, 254, 320, 288]),
      W("w5", [368, 180, 500, 210]),
      W("w6", [368, 280, 500, 222]),
      W("w7", [168, 334, 500, 234]),
      W("w8", [552, 222, 660, 232]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.rv-decode"], "sf.rv-decode")).toBe("sf.rv32i-build");
  });
});
