import { describe, expect, it } from "vitest";
import { checkHierarchyWall, type FoundryFloorState } from "./foundryFloor";
import { localizeHierarchyMessage } from "./hierarchyWallCopy";

describe("hierarchy need_modules is place/invite not must-FOMO", () => {
  it("EN place sealed chips; PT coloque not precisa", () => {
    const wallMission = "sf.alu-w4"; // likely has modules wall — probe a few
    const floor = {
      modules: [],
      stats: { folds: 0, stamps: 0 },
    } as unknown as FoundryFloorState;
    const board = { gates: 20, modules: 0, delay: 1, area: 10 };

    // find any mission that returns need_modules
    let hit: ReturnType<typeof checkHierarchyWall> | null = null;
    for (const id of [
      "sf.alu-w4",
      "sf.add-w4",
      "sf.counter4",
      "sf.reg-w4",
      "sf.datapath1",
      "sf.rv32i-build",
      "sf.alu-w8",
    ]) {
      const r = checkHierarchyWall(id, board, floor);
      if (!r.ok && r.code === "need_modules") {
        hit = r;
        break;
      }
    }
    expect(hit, "expected a need_modules wall in sample missions").not.toBeNull();
    expect(hit!.message.toLowerCase()).toMatch(/place \d+\+ sealed chip/);
    expect(hit!.message.toLowerCase()).not.toMatch(/: need \d+\+ sealed/);
    const pt = localizeHierarchyMessage(hit!, "pt-BR");
    expect(pt.toLowerCase()).toMatch(/coloque \d+\+ chip/);
    expect(pt.toLowerCase()).not.toMatch(/precisa de \d+\+/);
    expect(hit!.message).toMatch(/Living Device/i);
  });
});
