import { describe, expect, it } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
  stageClearEvent,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const cert = [...CERTIFICATION_CAPSULE_IDS];
const boolDone = [
  ...cert,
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
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sequential lab path", () => {
  it("counter4 seed geometry scores", () => {
    const m = missionById("sf.counter4")!;
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 80, y: 300, label: "CLK" },
      { id: "n0", typeId: "C-NOT", x: 260, y: 100 },
      { id: "r0", typeId: "C-REGISTER", x: 400, y: 100, label: "r0" },
      { id: "q0", typeId: "C-LED", x: 560, y: 106, label: "Q0" },
      { id: "x1", typeId: "C-XOR", x: 260, y: 200 },
      { id: "r1", typeId: "C-REGISTER", x: 400, y: 200, label: "r1" },
      { id: "q1", typeId: "C-LED", x: 560, y: 206, label: "Q1" },
      { id: "a2", typeId: "C-AND", x: 200, y: 300 },
      { id: "x2", typeId: "C-XOR", x: 300, y: 320 },
      { id: "r2", typeId: "C-REGISTER", x: 400, y: 300, label: "r2" },
      { id: "q2", typeId: "C-LED", x: 560, y: 306, label: "Q2" },
      { id: "a3a", typeId: "C-AND", x: 200, y: 420 },
      { id: "a3b", typeId: "C-AND", x: 280, y: 440 },
      { id: "x3", typeId: "C-XOR", x: 340, y: 440 },
      { id: "r3", typeId: "C-REGISTER", x: 400, y: 420, label: "r3" },
      { id: "q3", typeId: "C-LED", x: 560, y: 426, label: "Q3" },
    ] as never[];
    const wires = [
      W("c0", [108, 314, 400, 128]),
      W("c1", [108, 314, 400, 228]),
      W("c2", [108, 314, 400, 328]),
      W("c3", [108, 314, 400, 448]),
      W("d0", [300, 114, 400, 112]),
      W("f0", [456, 120, 260, 114]),
      W("o0", [456, 120, 560, 120]),
      W("d1a", [456, 120, 260, 212]),
      W("d1b", [456, 220, 260, 228]),
      W("d1o", [308, 220, 400, 212]),
      W("o1", [456, 220, 560, 220]),
      W("e2a", [456, 120, 200, 312]),
      W("e2b", [456, 220, 200, 328]),
      W("e2c", [248, 320, 300, 332]),
      W("e2d", [456, 320, 300, 348]),
      W("d2", [348, 340, 400, 312]),
      W("o2", [456, 320, 560, 320]),
      W("e3a", [456, 320, 200, 432]),
      W("e3b", [456, 220, 200, 448]),
      W("e3c", [248, 440, 280, 452]),
      W("e3d", [456, 120, 280, 468]),
      W("e3e", [328, 460, 340, 452]),
      W("e3f", [456, 440, 340, 468]),
      W("d3", [388, 460, 400, 432]),
      W("o3", [456, 440, 560, 440]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("gray2 and uart-shift seed geometries score", () => {
    const g = missionById("sf.gray2")!;
    const gr = checkMission(
      g,
      [
        { id: "clk", typeId: "C-INPUT", x: 100, y: 260, label: "CLK" },
        { id: "n", typeId: "C-NOT", x: 300, y: 160 },
        { id: "r0", typeId: "C-REGISTER", x: 460, y: 160, label: "r0" },
        { id: "r1", typeId: "C-REGISTER", x: 460, y: 280, label: "r1" },
        { id: "q0", typeId: "C-LED", x: 660, y: 166, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 660, y: 286, label: "Q1" },
      ] as never[],
      [
        W("c0", [128, 274, 460, 188]),
        W("c1", [128, 274, 460, 308]),
        W("d0a", [516, 300, 300, 174]),
        W("d0b", [340, 174, 460, 172]),
        W("d1", [516, 180, 460, 292]),
        W("o0", [516, 180, 660, 180]),
        W("o1", [516, 300, 660, 300]),
      ] as never[],
    );
    expect(gr.ok, gr.message).toBe(true);

    const u = missionById("sf.uart-shift")!;
    const ur = checkMission(
      u,
      [
        { id: "si", typeId: "C-INPUT", x: 100, y: 200, label: "SI" },
        { id: "clk", typeId: "C-INPUT", x: 100, y: 320, label: "CLK" },
        { id: "r0", typeId: "C-REGISTER", x: 280, y: 190, label: "r0" },
        { id: "r1", typeId: "C-REGISTER", x: 460, y: 190, label: "r1" },
        { id: "r2", typeId: "C-REGISTER", x: 640, y: 190, label: "r2" },
        { id: "q0", typeId: "C-LED", x: 280, y: 320, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 460, y: 320, label: "Q1" },
        { id: "q2", typeId: "C-LED", x: 640, y: 320, label: "Q2" },
      ] as never[],
      [
        W("w1", [128, 214, 280, 202]),
        W("w2", [128, 334, 280, 218]),
        W("w3", [128, 334, 460, 218]),
        W("w4", [128, 334, 640, 218]),
        W("w5", [336, 210, 460, 202]),
        W("w6", [516, 210, 640, 202]),
        W("w7", [336, 210, 280, 334]),
        W("w8", [516, 210, 460, 334]),
        W("w9", [696, 210, 640, 334]),
      ] as never[],
    );
    expect(ur.ok, ur.message).toBe(true);
  });

  it("setup-hold blueprint accepts timing answer", () => {
    const m = missionById("sf.setup-hold")!;
    const r = scoreBlueprintAnswer(
      "Min period 420ps = 40+300+80 setup before edge. Hold safe yes contamination 30+40 >= 25. D must be stable before CLK.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("lab path and sequential stage clear → width", () => {
    expect(nextLabPathStep(boolDone)).toBe("sf.counter2");
    expect(nextLabPathStep([...boolDone, "sf.counter4"], "sf.counter4")).toBe("sf.gray2");
    const after = [
      ...boolDone,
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
    ];
    const before = [
      ...boolDone,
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
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("sequential");
    expect(ev.next?.id).toBe("width");
    expect(firstLabPathStep(ev.next!)).toBeTruthy();
    const width = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(width.labPath[0]).toBe(firstLabPathStep(width));
  });
});
