
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nextMissionAfterClear } from "./nextMission";
import { MISSIONS } from "./missions";
import { missionById, buildScaffoldHint, checkMission } from "./missions";
import { hasCmosForgeOpened, markCmosForgeOpened, patchSession, getStudioSession } from "./studioSession";
import { cmosInvInspectSatisfied } from "./firstHour";
import { achievementsForMission } from "./achievements";

describe("sf.cmos-inv inspect contract", () => {
  it("seed is I/O-only CMOS lab, not first-light copy", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const b = seeds.split('kind === "cmos-inv"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).toMatch(/C-OUTPUT/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/CMOS|double-click|Devices/i);
    expect(missionById("sf.cmos-inv")!.seed).toBe("cmos-inv");
  });

  it("after clear next cert is or-static", () => {
    expect(
      nextMissionAfterClear({
        completed: [
          "sf.blink",
          "sf.and",
          "sf.mux21",
          "sf.half-add",
          "sf.full-add",
          "sf.cmp-eq",
          "sf.code-and",
          "sf.cmos-inv",
        ],
        currentId: "sf.cmos-inv",
        unlockedIds: new Set(MISSIONS.map((m) => m.id)),
        catalogIds: MISSIONS.map((m) => m.id),
      }),
    ).toBe("sf.or-static");
  });

  beforeEach(() => {
    patchSession({ cmosForgeOpened: false });
    try {
      delete document.documentElement.dataset.cmosOpen;
    } catch {
      /* */
    }
  });

  it("structure alone is not the learning goal — coach opens CMOS", () => {
    const m = missionById("sf.cmos-inv")!;
    expect(buildScaffoldHint(m)).toMatch(/CMOS|Double-click/i);
    expect(achievementsForMission("sf.cmos-inv")).not.toContain("cmos_opened");
    const comps = [
      { id: "i", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
      { id: "n", typeId: "C-NOT", x: 360, y: 260, label: "" },
      { id: "o", typeId: "C-OUTPUT", x: 520, y: 260, label: "Y" },
    ] as never[];
    const wires = [
      { id: "w1", points: [{ x: 228, y: 274 }, { x: 360, y: 274 }] },
      { id: "w2", points: [{ x: 400, y: 274 }, { x: 520, y: 274 }] },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(
      cmosInvInspectSatisfied({ structureOk: !!r.ok, forgeOpened: false }),
    ).toBe(false);
    expect(
      cmosInvInspectSatisfied({ structureOk: true, forgeOpened: true }),
    ).toBe(true);
  });

  it("markCmosForgeOpened flips session flag", () => {
    expect(hasCmosForgeOpened()).toBe(false);
    markCmosForgeOpened();
    expect(hasCmosForgeOpened()).toBe(true);
    expect(getStudioSession().cmosForgeOpened).toBe(true);
  });
});
