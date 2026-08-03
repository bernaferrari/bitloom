
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import {
  nextLabPathStep,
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
];

function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

describe("sf.alu-w4 width lab open", () => {
  it("stub CODE seed focuses editor — not free nibble ALU", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(firstLabPathStep(st)).toBe("sf.alu-bit");
    expect(nextLabPathStep(prior, "sf.uart-shift")).toBe("sf.alu-bit");
    const b = seedSrc.split('kind === "alu-w4"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/y0 = a0/);
    expect(b).not.toMatch(/a0 xor b0\) if not op/);
    expect(b).toMatch(/setSelectedIds|setInspectorTab/);
    expect(buildScaffoldHint(missionById("sf.alu-w4")!)).toMatch(/4-bit|XOR|OP/i);
  });

  it("stub fails; full OP mux CODE clears; next add-w4", () => {
    const m = missionById("sf.alu-w4")!;
    const cx = 320, cy = 200;
    const stub = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = a0
y1 = a1
y2 = a2
y3 = a3
`;
    const good = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
`;
    const baseIO = [
      ...["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3", "OP"].map((lab, i) => ({
        id: lab.toLowerCase(),
        typeId: "C-INPUT",
        x: 80,
        y: 100 + i * 44,
        label: lab,
      })),
      ...["Y0", "Y1", "Y2", "Y3"].map((lab, i) => ({
        id: lab.toLowerCase(),
        typeId: "C-OUTPUT",
        x: 560,
        y: 180 + i * 48,
        label: lab,
      })),
    ];
    const wiresFor = (src: string) => [
      ...["a0", "a1", "a2", "a3", "b0", "b1", "b2", "b3", "op"].map((id, i) => ({
        id: `wi${i}`,
        points: [
          { x: 108, y: 114 + i * 44 },
          pinAt(src, cx, cy, id),
        ],
      })),
      ...["y0", "y1", "y2", "y3"].map((id, i) => ({
        id: `wo${i}`,
        points: [pinAt(src, cx, cy, id), { x: 560, y: 194 + i * 48 }],
      })),
    ];
    const fail = checkMission(
      m,
      [...baseIO, { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU4", code: stub }] as never[],
      wiresFor(stub) as never[],
    );
    expect(fail.ok).toBe(false);
    const ok = checkMission(
      m,
      [...baseIO, { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU4", code: good }] as never[],
      wiresFor(good) as never[],
    );
    expect(ok.ok, ok.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.alu-w4"], "sf.alu-w4")).toBe("sf.add2");
  });
});
