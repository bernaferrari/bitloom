
import { describe, expect, it } from "vitest";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { MISSIONS } from "./missions";

const catalog = MISSIONS.map((m) => m.id);
const allUnlocked = new Set(catalog);

describe("nextMissionAfterClear", () => {
  it("toast spine: after and is mux21 not half-add", () => {
    const next = nextMissionAfterClear({
      completed: ["sf.blink", "sf.and"],
      currentId: "sf.and",
      unlockedIds: allUnlocked,
      catalogIds: catalog,
    });
    expect(next).toBe("sf.mux21");
    expect(next).not.toBe("sf.half-add");
    const half = MISSIONS.find((m) => m.id === "sf.half-add");
    const mux = MISSIONS.find((m) => m.id === "sf.mux21");
    // catalog order may list half-add before mux — spine must ignore that
    const hi = catalog.indexOf("sf.half-add");
    const mi = catalog.indexOf("sf.mux21");
    if (hi >= 0 && mi >= 0 && hi < mi) {
      expect(next).toBe("sf.mux21");
    }
    expect(mux?.title).toBeTruthy();
    expect(half?.title).toBe("Add two bits");
  });

  it("follows cert spine strictly during Gate-1", () => {
    expect(
      nextMissionAfterClear({
        completed: ["sf.blink"],
        currentId: "sf.blink",
        unlockedIds: allUnlocked,
        catalogIds: catalog,
      }),
    ).toBe("sf.and");
    expect(
      nextMissionAfterClear({
        completed: ["sf.blink", "sf.and"],
        currentId: "sf.and",
        unlockedIds: allUnlocked,
        catalogIds: catalog,
      }),
    ).toBe("sf.mux21");
  });

  it("does not jump to post-cert lab during incomplete cert", () => {
    const next = nextMissionAfterClear({
      completed: ["sf.blink"],
      currentId: "sf.blink",
      unlockedIds: allUnlocked,
      catalogIds: catalog,
    });
    expect(next).not.toBe("sf.alu-or");
    expect(CERTIFICATION_CAPSULE_IDS).toContain(next!);
  });

  it("after full cert without path waits for path choice", () => {
    const next = nextMissionAfterClear({
      completed: [...CERTIFICATION_CAPSULE_IDS],
      currentId: "sf.rv32i-sum",
      unlockedIds: allUnlocked,
      catalogIds: catalog,
      pathId: null,
    });
    expect(next).toBeUndefined();
  });

  it("after full cert with path prefers boolean lab path", () => {
    const next = nextMissionAfterClear({
      completed: [...CERTIFICATION_CAPSULE_IDS],
      currentId: "sf.rv32i-sum",
      unlockedIds: allUnlocked,
      catalogIds: catalog,
      pathId: "logic_only",
    });
    expect(next).toBe("sf.alu-or");
  });
});
