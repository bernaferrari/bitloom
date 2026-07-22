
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

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("sf.alu-or post-cert lab clear", () => {
  it("I/O seed arms XOR — no free gates/wires", () => {
    const b = seedSrc.split('kind === "alu-or"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-XOR/);
    expect(b).not.toMatch(/addWire/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-XOR/);
  });

  it("place spine XOR → OR → MUX2", () => {
    const m = missionById("sf.alu-or")!;
    expect(buildScaffoldHint(m)).toMatch(/MUX2|OP/i);
    expect(m.hint || "").not.toMatch(/skeleton/i);
    expect(m.hint || "").toMatch(/I\/O|place XOR/i);
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" } as never])).toBe("C-OR");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-XOR" } as never, { typeId: "C-OR" } as never]),
    ).toBe("C-MUX2");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-XOR" } as never,
        { typeId: "C-OR" } as never,
        { typeId: "C-MUX2" } as never,
      ]),
    ).toBeNull();
  });

  it("full geometry clears and unlocks kmap2", () => {
    const m = missionById("sf.alu-or")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 100, y: 320, label: "OP" },
      { id: "x", typeId: "C-XOR", x: 280, y: 140, label: "" },
      { id: "o", typeId: "C-OR", x: 280, y: 240, label: "" },
      { id: "mux", typeId: "C-MUX2", x: 460, y: 180, label: "sel" },
      { id: "y", typeId: "C-OUTPUT", x: 640, y: 188, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [{ x: 128, y: 154 }, { x: 280, y: 152 }]),
      W("w2", [{ x: 128, y: 234 }, { x: 280, y: 168 }]),
      W("w3", [{ x: 128, y: 154 }, { x: 280, y: 252 }]),
      W("w4", [{ x: 128, y: 234 }, { x: 280, y: 268 }]),
      W("w5", [{ x: 328, y: 160 }, { x: 460, y: 190 }]),
      W("w6", [{ x: 328, y: 260 }, { x: 460, y: 202 }]),
      W("w7", [{ x: 128, y: 334 }, { x: 460, y: 214 }]),
      W("w8", [{ x: 512, y: 202 }, { x: 640, y: 202 }]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(firstLabPathStep(CURRICULUM_STAGES[0]!)).toBe("sf.alu-or");
    expect(nextLabPathStep([...CERTIFICATION_CAPSULE_IDS, "sf.alu-or"], "sf.alu-or")).toBe(
      "sf.kmap2",
    );
  });
});
