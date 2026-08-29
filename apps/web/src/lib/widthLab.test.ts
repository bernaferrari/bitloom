import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
  stageClearEvent,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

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
];

function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

describe("width lab path", () => {
  it("alu-w4 CODE nibble clears", () => {
    const m = missionById("sf.alu-w4")!;
    const src = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
`;
    const cx = 320,
      cy = 200;
    const components = [
      ...["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3", "OP"].map((lab, i) => ({
        id: lab.toLowerCase(),
        typeId: "C-INPUT",
        x: 80,
        y: 100 + i * 44,
        label: lab,
      })),
      { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU4", code: src },
      ...["Y0", "Y1", "Y2", "Y3"].map((lab, i) => ({
        id: lab.toLowerCase(),
        typeId: "C-OUTPUT",
        x: 560,
        y: 180 + i * 48,
        label: lab,
      })),
    ] as never[];
    const wires = [
      ...["a0", "a1", "a2", "a3", "b0", "b1", "b2", "b3", "op"].map((id, i) => ({
        id: `wi${i}`,
        points: [108, 114 + i * 44, pinAt(src, cx, cy, id).x, pinAt(src, cx, cy, id).y],
      })),
      ...["y0", "y1", "y2", "y3"].map((id, i) => ({
        id: `wo${i}`,
        points: [pinAt(src, cx, cy, id).x, pinAt(src, cx, cy, id).y, 560, 194 + i * 48],
      })),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("reg-w4 rejects unwired structure free-pass", () => {
    const m = missionById("sf.reg-w4")!;
    const components = [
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
      { id: "m0", typeId: "C-MUX2", x: 0, y: 0, label: "m0" },
      { id: "m1", typeId: "C-MUX2", x: 0, y: 0, label: "m1" },
      { id: "m2", typeId: "C-MUX2", x: 0, y: 0, label: "m2" },
    ] as never[];
    const r = checkMission(m, components, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Wire|≥12|decode/i);
  });

  it("alu-w8 ports-style byte OP clears", () => {
    const m = missionById("sf.alu-w8")!;
    const src = `# ports: in a0, in a1, in a2, in a3, in a4, in a5, in a6, in a7, in b0, in b1, in b2, in b3, in b4, in b5, in b6, in b7, in op, out y0, out y1, out y2, out y3, out y4, out y5, out y6, out y7
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
y4 = (a4 xor b4) if not op else (a4 or b4)
y5 = (a5 xor b5) if not op else (a5 or b5)
y6 = (a6 xor b6) if not op else (a6 or b6)
y7 = (a7 xor b7) if not op else (a7 or b7)
`;
    const cx = 300,
      cy = 200;
    const inLabs = [
      "A0",
      "A1",
      "A2",
      "A3",
      "A4",
      "A5",
      "A6",
      "A7",
      "B0",
      "B1",
      "B2",
      "B3",
      "B4",
      "B5",
      "B6",
      "B7",
      "OP",
    ];
    const components = [
      ...inLabs.map((lab, i) => ({
        id: lab.toLowerCase(),
        typeId: "C-INPUT",
        x: 60,
        y: 80 + i * 32,
        label: lab,
      })),
      { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU8", code: src },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
        id: `y${i}`,
        typeId: "C-OUTPUT",
        x: 560,
        y: 120 + i * 36,
        label: `Y${i}`,
      })),
    ] as never[];
    const inIds = [
      "a0",
      "a1",
      "a2",
      "a3",
      "a4",
      "a5",
      "a6",
      "a7",
      "b0",
      "b1",
      "b2",
      "b3",
      "b4",
      "b5",
      "b6",
      "b7",
      "op",
    ];
    const wires = [
      ...inIds.map((id, i) => ({
        id: `wi${i}`,
        points: [88, 94 + i * 32, pinAt(src, cx, cy, id).x, pinAt(src, cx, cy, id).y],
      })),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
        id: `wo${i}`,
        points: [pinAt(src, cx, cy, `y${i}`).x, pinAt(src, cx, cy, `y${i}`).y, 560, 134 + i * 36],
      })),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("width lab path then structure handoff", () => {
    expect(nextLabPathStep(prior)).toBe("sf.alu-bit");
    const after = [
      ...prior,
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
    ];
    const before = [
      ...prior,
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
    ];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("width");
    expect(ev.next?.id).toBe("structure");
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(firstLabPathStep(st)).toBe("sf.wb-mux");
  });
});
