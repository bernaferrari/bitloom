
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import {
  nextLabPathStep,
  stageClearEvent,
  CURRICULUM_STAGES,
  firstLabPathStep,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

const boolPath = ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"];

describe("sf.shift2 boolean boss clear", () => {
  it("I/O seed arms NOT — no free shift logic", () => {
    const b = seedSrc.split('kind === "shift2"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).toMatch(/Y0/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-NOT/);
    expect(b).not.toMatch(/addWire/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(buildScaffoldHint(missionById("sf.shift2")!)).toMatch(/shift|MUX|NOT/i);
  });

  it("place spine NOT → AND → MUX2", () => {
    const m = missionById("sf.shift2")!;
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    expect(recommendedPlaceType(m, [{ typeId: "C-NOT" } as never])).toBe("C-AND");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-NOT" } as never, { typeId: "C-AND" } as never]),
    ).toBe("C-MUX2");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-NOT" } as never,
        { typeId: "C-AND" } as never,
        { typeId: "C-MUX2" } as never,
      ]),
    ).toBeNull();
  });

  it("geometry clears and boolean stage hands off to sequential", () => {
    const m = missionById("sf.shift2")!;
    const comps = [
      { id: "a0", typeId: "C-INPUT", x: 100, y: 140, label: "A0" },
      { id: "a1", typeId: "C-INPUT", x: 100, y: 220, label: "A1" },
      { id: "s", typeId: "C-INPUT", x: 100, y: 320, label: "S" },
      { id: "n", typeId: "C-NOT", x: 260, y: 310, label: "" },
      { id: "and", typeId: "C-AND", x: 380, y: 150, label: "" },
      { id: "mux", typeId: "C-MUX2", x: 380, y: 230, label: "y1" },
      { id: "y0", typeId: "C-LED", x: 560, y: 156, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 560, y: 236, label: "Y1" },
    ] as never[];
    const wires = [
      W("w1", [{ x: 128, y: 334 }, { x: 260, y: 324 }]),
      W("w2", [{ x: 128, y: 154 }, { x: 380, y: 162 }]),
      W("w3", [{ x: 300, y: 324 }, { x: 380, y: 178 }]),
      W("w4", [{ x: 128, y: 234 }, { x: 380, y: 240 }]),
      W("w5", [{ x: 128, y: 154 }, { x: 380, y: 252 }]),
      W("w6", [{ x: 128, y: 334 }, { x: 380, y: 264 }]),
      W("w7", [{ x: 428, y: 170 }, { x: 560, y: 170 }]),
      W("w8", [{ x: 432, y: 252 }, { x: 560, y: 250 }]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);

    const before = [...CERTIFICATION_CAPSULE_IDS, ...boolPath.slice(0, 9)];
    const after = [...CERTIFICATION_CAPSULE_IDS, ...boolPath];
    expect(nextLabPathStep(before, "sf.pla-sop")).toBe("sf.shift2");
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("boolean");
    expect(ev.next?.id).toBe("sequential");
    expect(firstLabPathStep(ev.next!)).toBe("sf.counter2");
  });
});
