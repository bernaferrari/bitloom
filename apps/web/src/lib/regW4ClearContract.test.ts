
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
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

/** 4×1 RF: SEL1:SEL0 decode, WE hold-mux cells, MUX read tree — real netlist. */
function regW4Board() {
  const components = [
    { id: "d", typeId: "C-INPUT", x: 60, y: 200, label: "D" },
    { id: "s0", typeId: "C-INPUT", x: 60, y: 280, label: "SEL0" },
    { id: "s1", typeId: "C-INPUT", x: 60, y: 360, label: "SEL1" },
    { id: "we", typeId: "C-INPUT", x: 60, y: 440, label: "WE" },
    { id: "clk", typeId: "C-INPUT", x: 60, y: 540, label: "CLK" },
    // invert SEL
    { id: "n0", typeId: "C-NOT", x: 180, y: 270 },
    { id: "n1", typeId: "C-NOT", x: 180, y: 350 },
    // we decode: we_i = WE & term(SEL)
    { id: "w0a", typeId: "C-AND", x: 280, y: 100 },
    { id: "w0", typeId: "C-AND", x: 360, y: 120, label: "we0" },
    { id: "w1a", typeId: "C-AND", x: 280, y: 220 },
    { id: "w1", typeId: "C-AND", x: 360, y: 240, label: "we1" },
    { id: "w2a", typeId: "C-AND", x: 280, y: 340 },
    { id: "w2", typeId: "C-AND", x: 360, y: 360, label: "we2" },
    { id: "w3a", typeId: "C-AND", x: 280, y: 460 },
    { id: "w3", typeId: "C-AND", x: 360, y: 480, label: "we3" },
    // cell 0 hold-mux
    { id: "a0", typeId: "C-AND", x: 480, y: 80 },
    { id: "inv0", typeId: "C-NOT", x: 480, y: 140 },
    { id: "h0", typeId: "C-AND", x: 560, y: 140 },
    { id: "o0", typeId: "C-OR", x: 640, y: 100 },
    { id: "r0", typeId: "C-REGISTER", x: 740, y: 100, label: "r0" },
    // cell 1
    { id: "a1", typeId: "C-AND", x: 480, y: 200 },
    { id: "inv1", typeId: "C-NOT", x: 480, y: 260 },
    { id: "h1", typeId: "C-AND", x: 560, y: 260 },
    { id: "o1", typeId: "C-OR", x: 640, y: 220 },
    { id: "r1", typeId: "C-REGISTER", x: 740, y: 220, label: "r1" },
    // cell 2
    { id: "a2", typeId: "C-AND", x: 480, y: 320 },
    { id: "inv2", typeId: "C-NOT", x: 480, y: 380 },
    { id: "h2", typeId: "C-AND", x: 560, y: 380 },
    { id: "o2", typeId: "C-OR", x: 640, y: 340 },
    { id: "r2", typeId: "C-REGISTER", x: 740, y: 340, label: "r2" },
    // cell 3
    { id: "a3", typeId: "C-AND", x: 480, y: 440 },
    { id: "inv3", typeId: "C-NOT", x: 480, y: 500 },
    { id: "h3", typeId: "C-AND", x: 560, y: 500 },
    { id: "o3", typeId: "C-OR", x: 640, y: 460 },
    { id: "r3", typeId: "C-REGISTER", x: 740, y: 460, label: "r3" },
    // read mux tree
    { id: "m0", typeId: "C-MUX2", x: 900, y: 140, label: "m0" },
    { id: "m1", typeId: "C-MUX2", x: 900, y: 380, label: "m1" },
    { id: "m2", typeId: "C-MUX2", x: 1040, y: 250, label: "m2" },
    { id: "q", typeId: "C-LED", x: 1180, y: 260, label: "Q" },
  ] as never[];

  // Approximate pin targets matching structureLab regfile2 style
  const wires = [
    // SEL invert
    W("sn0", [88, 294, 180, 284]),
    W("sn1", [88, 374, 180, 364]),
    // we0 = WE & ~SEL0 & ~SEL1
    W("w0a0", [88, 454, 280, 112]),
    W("w0a1", [220, 284, 280, 128]),
    W("w0b0", [328, 120, 360, 132]),
    W("w0b1", [220, 364, 360, 148]),
    // we1 = WE & SEL0 & ~SEL1
    W("w1a0", [88, 454, 280, 232]),
    W("w1a1", [88, 294, 280, 248]),
    W("w1b0", [328, 240, 360, 252]),
    W("w1b1", [220, 364, 360, 268]),
    // we2 = WE & ~SEL0 & SEL1
    W("w2a0", [88, 454, 280, 352]),
    W("w2a1", [220, 284, 280, 368]),
    W("w2b0", [328, 360, 360, 372]),
    W("w2b1", [88, 374, 360, 388]),
    // we3 = WE & SEL0 & SEL1
    W("w3a0", [88, 454, 280, 472]),
    W("w3a1", [88, 294, 280, 488]),
    W("w3b0", [328, 480, 360, 492]),
    W("w3b1", [88, 374, 360, 508]),
    // CLK fanout
    W("c0", [88, 554, 740, 128]),
    W("c1", [88, 554, 740, 248]),
    W("c2", [88, 554, 740, 368]),
    W("c3", [88, 554, 740, 488]),
    // cell0: D&we, ~we hold Q
    W("d0a", [88, 214, 480, 92]),
    W("d0b", [408, 140, 480, 108]),
    W("d0c", [408, 140, 480, 154]),
    W("d0d", [520, 154, 560, 152]),
    W("d0e", [796, 120, 560, 168]),
    W("d0f", [528, 100, 640, 112]),
    W("d0g", [608, 160, 640, 128]),
    W("d0h", [688, 120, 740, 112]),
    // cell1
    W("d1a", [88, 214, 480, 212]),
    W("d1b", [408, 260, 480, 228]),
    W("d1c", [408, 260, 480, 274]),
    W("d1d", [520, 274, 560, 272]),
    W("d1e", [796, 240, 560, 288]),
    W("d1f", [528, 220, 640, 232]),
    W("d1g", [608, 280, 640, 248]),
    W("d1h", [688, 240, 740, 232]),
    // cell2
    W("d2a", [88, 214, 480, 332]),
    W("d2b", [408, 380, 480, 348]),
    W("d2c", [408, 380, 480, 394]),
    W("d2d", [520, 394, 560, 392]),
    W("d2e", [796, 360, 560, 408]),
    W("d2f", [528, 340, 640, 352]),
    W("d2g", [608, 400, 640, 368]),
    W("d2h", [688, 360, 740, 352]),
    // cell3
    W("d3a", [88, 214, 480, 452]),
    W("d3b", [408, 500, 480, 468]),
    W("d3c", [408, 500, 480, 514]),
    W("d3d", [520, 514, 560, 512]),
    W("d3e", [796, 480, 560, 528]),
    W("d3f", [528, 460, 640, 472]),
    W("d3g", [608, 520, 640, 488]),
    W("d3h", [688, 480, 740, 472]),
    // mux tree: m0=r0/r1@SEL0, m1=r2/r3@SEL0, m2=m0/m1@SEL1
    W("m0a", [796, 120, 900, 152]),
    W("m0b", [796, 240, 900, 164]),
    W("m0s", [88, 294, 900, 176]),
    W("m1a", [796, 360, 900, 392]),
    W("m1b", [796, 480, 900, 404]),
    W("m1s", [88, 294, 900, 416]),
    W("m2a", [952, 160, 1040, 262]),
    W("m2b", [952, 400, 1040, 274]),
    W("m2s", [88, 374, 1040, 286]),
    W("qo", [1092, 270, 1180, 274]),
  ] as never[];
  return { components, wires };
}

describe("sf.reg-w4 honest width storage", () => {
  it("I/O seed arms REGISTER — path after CLA desk", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "width")!.labPath[4]).toBe("sf.cla-idea");
    expect(CURRICULUM_STAGES.find((s) => s.id === "width")!.labPath[5]).toBe("sf.reg-w4");
    expect(nextLabPathStep(prior, "sf.add-w4")).toBe("sf.cla-idea");
    const b = seedSrc.split('kind === "reg-w4"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-REGISTER/);
    expect(b).not.toMatch(/addWire/);
    expect(buildScaffoldHint(missionById("sf.reg-w4")!)).toMatch(/4-slot|MUX|regs/i);
  });

  it("place spine 4×REGISTER → MUX2", () => {
    const m = missionById("sf.reg-w4")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    const four = Array.from({ length: 4 }, () => ({ typeId: "C-REGISTER" as const }));
    expect(recommendedPlaceType(m, four as never[])).toBe("C-MUX2");
  });

  it("unwired structure fails; wired RF clears; next alu-w8", () => {
    const m = missionById("sf.reg-w4")!;
    const bare = [
      { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
      { id: "s0", typeId: "C-INPUT", x: 0, y: 0, label: "SEL0" },
      { id: "s1", typeId: "C-INPUT", x: 0, y: 0, label: "SEL1" },
      { id: "we", typeId: "C-INPUT", x: 0, y: 0, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 0, y: 0, label: "Q" },
      { id: "r0", typeId: "C-REGISTER", x: 0, y: 0, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 0, y: 0, label: "r1" },
      { id: "r2", typeId: "C-REGISTER", x: 0, y: 0, label: "r2" },
      { id: "r3", typeId: "C-REGISTER", x: 0, y: 0, label: "r3" },
      { id: "m0", typeId: "C-MUX2", x: 0, y: 0 },
      { id: "m1", typeId: "C-MUX2", x: 0, y: 0 },
      { id: "m2", typeId: "C-MUX2", x: 0, y: 0 },
    ] as never[];
    expect(checkMission(m, bare, [] as never[]).ok).toBe(false);

    const { components, wires } = regW4Board();
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.reg-w4"], "sf.reg-w4")).toBe("sf.alu-w8");
  });
});
