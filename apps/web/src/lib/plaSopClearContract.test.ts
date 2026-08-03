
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

function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

describe("sf.pla-sop majority clear", () => {
  it("seed is failing stub with ports wired — not free majority", () => {
    const b = seedSrc.split('kind === "pla-sop"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/y = a/);
    expect(b).toMatch(/addWire/);
    expect(b).toMatch(/C-CODE/);
    expect(b).toMatch(/setSelectedIds|setInspectorTab/);
    expect(b).not.toMatch(/armPlaceType/);
    expect(b).not.toMatch(/a and b\) or \(a and c\)/);
    expect(buildScaffoldHint(missionById("sf.pla-sop")!)).toMatch(/Majority|AB|CODE/i);
  });

  it("stub fails; majority SOP clears; next is shift2", () => {
    const m = missionById("sf.pla-sop")!;
    const cx = 300, cy = 180;
    const stub = "def block(a, b, c) -> (y):\n  y = a\n";
    const good = "def block(a, b, c) -> (y):\n  y = (a and b) or (a and c) or (b and c)\n";
    const base = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "C" },
      { id: "y", typeId: "C-LED", x: 560, y: 206, label: "Y" },
    ];
    const wiresStub = [
      { id: "w1", points: [{ x: 128, y: 154 }, pinAt(stub, cx, cy, "a")] },
      { id: "w2", points: [{ x: 128, y: 234 }, pinAt(stub, cx, cy, "b")] },
      { id: "w3", points: [{ x: 128, y: 314 }, pinAt(stub, cx, cy, "c")] },
      { id: "w4", points: [pinAt(stub, cx, cy, "y"), { x: 560, y: 220 }] },
    ];
    const rFail = checkMission(
      m,
      [...base, { id: "code", typeId: "C-CODE", x: cx, y: cy, label: "PLA", code: stub }] as never[],
      wiresStub as never[],
    );
    expect(rFail.ok).toBe(false);

    const wiresGood = [
      { id: "w1", points: [{ x: 128, y: 154 }, pinAt(good, cx, cy, "a")] },
      { id: "w2", points: [{ x: 128, y: 234 }, pinAt(good, cx, cy, "b")] },
      { id: "w3", points: [{ x: 128, y: 314 }, pinAt(good, cx, cy, "c")] },
      { id: "w4", points: [pinAt(good, cx, cy, "y"), { x: 560, y: 220 }] },
    ];
    const rOk = checkMission(
      m,
      [...base, { id: "code", typeId: "C-CODE", x: cx, y: cy, label: "PLA", code: good }] as never[],
      wiresGood as never[],
    );
    expect(rOk.ok, rOk.message).toBe(true);
    expect(CURRICULUM_STAGES[0]!.labPath).toContain("sf.or-cover");
    expect(CURRICULUM_STAGES[0]!.labPath[3]).toBe("sf.pla-sop");
    expect(
      nextLabPathStep(
        [...CERTIFICATION_CAPSULE_IDS, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop"],
        "sf.pla-sop",
      ),
    ).toBe("sf.pri-enc");
  });
});
