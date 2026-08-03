
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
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
];

const STUB = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, out s0, out s1, out s2, out s3, out cout
s0 = a0
s1 = a1
s2 = a2
s3 = a3
cout = 0
`;

const GOOD = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, out s0, out s1, out s2, out s3, out cout
c0 = a0 and b0
s0 = a0 xor b0
t1 = a1 xor b1
s1 = t1 xor c0
c1 = (a1 and b1) or (t1 and c0)
t2 = a2 xor b2
s2 = t2 xor c1
c2 = (a2 and b2) or (t2 and c1)
t3 = a3 xor b3
s3 = t3 xor c2
cout = (a3 and b3) or (t3 and c2)
`;

function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

function board(src: string) {
  const cx = 320, cy = 180;
  const comps = [
    ...["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3"].map((lab, i) => ({
      id: lab.toLowerCase(),
      typeId: "C-INPUT",
      x: 80,
      y: 100 + i * 44,
      label: lab,
    })),
    { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ADD4", code: src },
    ...["S0", "S1", "S2", "S3", "Cout"].map((lab, i) => ({
      id: lab.toLowerCase(),
      typeId: "C-OUTPUT",
      x: 560,
      y: 140 + i * 44,
      label: lab,
    })),
  ];
  const wires = [
    ...["a0", "a1", "a2", "a3", "b0", "b1", "b2", "b3"].map((id, i) => ({
      id: `wi${i}`,
      points: [{ x: 108, y: 114 + i * 44 }, pinAt(src, cx, cy, id)],
    })),
    ...["s0", "s1", "s2", "s3", "cout"].map((id, i) => ({
      id: `wo${i}`,
      points: [pinAt(src, cx, cy, id), { x: 560, y: 154 + i * 44 }],
    })),
  ];
  return { comps, wires };
}

describe("sf.add-w4 width lab clear", () => {
  it("stub seed focuses CODE — not free ripple", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "width")!.labPath[3]).toBe("sf.add-w4");
    expect(nextLabPathStep(prior.filter((id) => id !== "sf.add2"), "sf.alu-w4")).toBe("sf.add2");
    expect(nextLabPathStep(prior, "sf.add2")).toBe("sf.add-w4");
    const b = seedSrc.split('kind === "add-w4"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/s0 = a0/);
    expect(b).toMatch(/cout = 0/);
    expect(b).not.toMatch(/t1 = a1 xor b1/);
    expect(b).toMatch(/setSelectedIds|setInspectorTab/);
    expect(buildScaffoldHint(missionById("sf.add-w4")!)).toMatch(/4-bit|ripple|CODE/i);
  });

  it("stub fails; ripple CODE clears; next reg-w4", () => {
    const m = missionById("sf.add-w4")!;
    const fail = board(STUB);
    expect(checkMission(m, fail.comps as never[], fail.wires as never[]).ok).toBe(false);
    const okb = board(GOOD);
    const r = checkMission(m, okb.comps as never[], okb.wires as never[]);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...prior, "sf.add-w4"], "sf.add-w4")).toBe("sf.cla-idea");
  });
});
