
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@circuit-studio/simulator-js";
import {
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
  CURRICULUM_STAGES,
} from "./curriculumStages";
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
];

const STUB = `# ports: in a0, in a1, in a2, in a3, in a4, in a5, in a6, in a7, in b0, in b1, in b2, in b3, in b4, in b5, in b6, in b7, in op, out y0, out y1, out y2, out y3, out y4, out y5, out y6, out y7
y0 = a0
y1 = a1
y2 = a2
y3 = a3
y4 = a4
y5 = a5
y6 = a6
y7 = a7
`;

const GOOD = `# ports: in a0, in a1, in a2, in a3, in a4, in a5, in a6, in a7, in b0, in b1, in b2, in b3, in b4, in b5, in b6, in b7, in op, out y0, out y1, out y2, out y3, out y4, out y5, out y6, out y7
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
y4 = (a4 xor b4) if not op else (a4 or b4)
y5 = (a5 xor b5) if not op else (a5 or b5)
y6 = (a6 xor b6) if not op else (a6 or b6)
y7 = (a7 xor b7) if not op else (a7 or b7)
`;

function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

function board(src: string) {
  const cx = 300, cy = 200;
  const inLabs = [
    "A0","A1","A2","A3","A4","A5","A6","A7",
    "B0","B1","B2","B3","B4","B5","B6","B7","OP",
  ];
  const comps = [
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
  ];
  const inIds = [
    "a0","a1","a2","a3","a4","a5","a6","a7",
    "b0","b1","b2","b3","b4","b5","b6","b7","op",
  ];
  const wires = [
    ...inIds.map((id, i) => ({
      id: `wi${i}`,
      points: [{ x: 88, y: 94 + i * 32 }, pinAt(src, cx, cy, id)],
    })),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
      id: `wo${i}`,
      points: [pinAt(src, cx, cy, `y${i}`), { x: 560, y: 134 + i * 36 }],
    })),
  ];
  return { comps, wires };
}

describe("sf.alu-w8 width boss", () => {
  it("stub CODE seed focuses editor — not free byte ALU", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "width")!.bossId).toBe("sf.alu-w8");
    expect(nextLabPathStep(prior, "sf.reg-w4")).toBe("sf.alu-w8");
    const b = seedSrc.split('kind === "alu-w8"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/y0 = a0/);
    expect(b).not.toMatch(/a0 xor b0\) if not op/);
    expect(b).toMatch(/setSelectedIds|setInspectorTab/);
    expect(buildScaffoldHint(missionById("sf.alu-w8")!)).toMatch(/8-bit|OP|CODE/i);
  });

  it("stub fails; byte OP CODE clears; width → structure", () => {
    const m = missionById("sf.alu-w8")!;
    const fail = board(STUB);
    expect(checkMission(m, fail.comps as never[], fail.wires as never[]).ok).toBe(false);
    const okb = board(GOOD);
    const r = checkMission(m, okb.comps as never[], okb.wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const before = prior;
    const after = [...prior, "sf.alu-w8"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("width");
    expect(ev.next?.id).toBe("structure");
    expect(firstLabPathStep(ev.next!)).toBe("sf.wb-mux");
  });
});
