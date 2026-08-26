import { describe, expect, it } from "vitest";
import {
  lampChip,
  lampOnClass,
  lampToggleLabel,
  multiHotLamps,
  mutexBugVisible,
  showMutexCoach,
  showTrafficMutex,
  trafficPhaseLine,
} from "./labCoachMutexTrafficModel";

describe("labCoachMutexTrafficModel", () => {
  it("gates mutex/traffic presentation by tab and snap", () => {
    expect(showMutexCoach("mutex", { kind: "one" })).toBe(true);
    expect(showMutexCoach("mutex", null)).toBe(false);
    expect(showMutexCoach("seq", { kind: "one" })).toBe(false);
    expect(showTrafficMutex(true, { phaseLabel: "G" })).toBe(true);
    expect(showTrafficMutex(true, null)).toBe(false);
    expect(showTrafficMutex(false, { phaseLabel: "G" })).toBe(false);
  });

  it("resolves bug visibility, lamp chips, phase line, and multi-hot", () => {
    expect(mutexBugVisible("one")).toBe(false);
    expect(mutexBugVisible("multi")).toBe(true);
    expect(lampChip("g", 1)).toBe("G=1");
    expect(trafficPhaseLine("Green", 1, 0)).toBe("Green · Q=10");
    expect(multiHotLamps()).toEqual({ g: 1, y: 1, r: 0 });
    expect(lampOnClass(true)).toContain("cs-chip--on");
    expect(lampOnClass(false)).not.toContain("cs-chip--on");
    expect(lampToggleLabel("Toggle", "g")).toBe("Toggle G");
  });
});
