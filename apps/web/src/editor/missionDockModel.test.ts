import { describe, expect, it } from "vitest";
import {
  dockCleared,
  dockCompletedIds,
  dockIsGate1,
  dockResolveCheck,
  dockResolveMission,
  dockSupportTopic,
  pickUnlockedCapsule,
} from "./missionDockModel";

describe("mission dock leftovers", () => {
  it("preserves the authored Play goal when it shares a catalog mission id", () => {
    const catalog = { id: "sf.blink", goal: "Catalog inverter" } as never;
    const play = { id: "sf.blink", goal: "Now make the light turn off" } as never;
    expect(dockResolveMission("sf.blink", [catalog], play)).toBe(play);
  });
  it("resolves session mission/check, cleared state, and unlocked capsule", () => {
    const missions = [{ id: "sf.blink" }, { id: "sf.ring3" }] as never;
    expect(dockResolveMission("sf.ring3", missions, missions[0]!).id).toBe("sf.ring3");
    expect(dockCompletedIds(["a"], ["b"])).toEqual(["a"]);
    expect(dockCompletedIds([], ["b"])).toEqual(["b"]);
    expect(dockResolveCheck({ ok: true } as never, null)).toEqual({ ok: true });
    expect(dockCleared(["m1"], "m1")).toBe(true);
    expect(dockSupportTopic(true)).toBe("pathChoice");
    expect(dockIsGate1("sf.and")).toBe(true);
    expect(pickUnlockedCapsule(missions, new Set(["sf.ring3"]), [])?.id).toBe("sf.ring3");
  });
});
