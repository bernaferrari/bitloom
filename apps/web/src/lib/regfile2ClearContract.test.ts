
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
  "sf.branch-pc",
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.regfile2 structure lab clear", () => {
  it("I/O seed arms REGISTER after branch-pc", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "structure")!.labPath[4]).toBe("sf.regfile2");
    expect(nextLabPathStep(prior, "sf.branch-pc")).toBe("sf.mem-bit");
    const b = seedSrc.split('kind === "regfile2"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-REGISTER/);
    expect(b).not.toMatch(/addWire/);
    expect(buildScaffoldHint(missionById("sf.regfile2")!)).toMatch(/Two-slot|RF|MUX/i);
  });

  it("place spine 2×REGISTER → MUX2 → NOT → AND", () => {
    const m = missionById("sf.regfile2")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
      ]),
    ).toBe("C-MUX2");
  });

  it("hold-mux geometry clears and unlocks ready-valid then handshake boss", () => {
    const m = missionById("sf.regfile2")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 80, y: 120, label: "D" },
      { id: "sel", typeId: "C-INPUT", x: 80, y: 200, label: "SEL" },
      { id: "we", typeId: "C-INPUT", x: 80, y: 280, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 80, y: 400, label: "CLK" },
      { id: "ns", typeId: "C-NOT", x: 220, y: 190 },
      { id: "we0", typeId: "C-AND", x: 320, y: 140, label: "we0" },
      { id: "we1", typeId: "C-AND", x: 320, y: 260, label: "we1" },
      { id: "a0", typeId: "C-AND", x: 440, y: 100 },
      { id: "n0", typeId: "C-NOT", x: 440, y: 160 },
      { id: "h0", typeId: "C-AND", x: 520, y: 160 },
      { id: "o0", typeId: "C-OR", x: 600, y: 120 },
      { id: "r0", typeId: "C-REGISTER", x: 700, y: 120, label: "r0" },
      { id: "a1", typeId: "C-AND", x: 440, y: 240 },
      { id: "n1", typeId: "C-NOT", x: 440, y: 300 },
      { id: "h1", typeId: "C-AND", x: 520, y: 300 },
      { id: "o1", typeId: "C-OR", x: 600, y: 260 },
      { id: "r1", typeId: "C-REGISTER", x: 700, y: 260, label: "r1" },
      { id: "mx", typeId: "C-MUX2", x: 860, y: 180, label: "rd" },
      { id: "q", typeId: "C-LED", x: 1020, y: 190, label: "Q" },
    ] as never[];
    const wires = [
      W("s1", [108, 214, 220, 204]),
      W("s2", [108, 294, 320, 152]),
      W("s3", [260, 204, 320, 168]),
      W("s4", [108, 294, 320, 272]),
      W("s5", [108, 214, 320, 288]),
      W("c0", [108, 414, 700, 148]),
      W("c1", [108, 414, 700, 288]),
      W("d0", [108, 134, 440, 112]),
      W("d1", [368, 160, 440, 128]),
      W("d2", [368, 160, 440, 174]),
      W("d3", [480, 174, 520, 172]),
      W("d4", [756, 140, 520, 188]),
      W("d5", [488, 120, 600, 132]),
      W("d6", [568, 180, 600, 148]),
      W("d7", [648, 140, 700, 132]),
      W("e0", [108, 134, 440, 252]),
      W("e1", [368, 280, 440, 268]),
      W("e2", [368, 280, 440, 314]),
      W("e3", [480, 314, 520, 312]),
      W("e4", [756, 280, 520, 328]),
      W("e5", [488, 260, 600, 272]),
      W("e6", [568, 320, 600, 288]),
      W("e7", [648, 280, 700, 272]),
      W("m0", [756, 140, 860, 190]),
      W("m1", [756, 280, 860, 202]),
      W("m2", [108, 214, 860, 214]),
      W("m3", [912, 202, 1020, 204]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.regfile2"], "sf.regfile2")).toBe("sf.tag-hit");
  });
});
