import { describe, expect, it } from "vitest";
import { emptyFoundryFloor } from "../lib/foundryFloor";
import {
  completedCountChromeFrom,
  labDockOpenChromeFrom,
  seqCoachSnapFrom,
  wallMeterFrom,
} from "./studioFoundryHud";

describe("studio foundry HUD chrome", () => {
  it("completedCountChrome counts injected progress", () => {
    expect(completedCountChromeFrom(undefined)).toBe(0);
    expect(completedCountChromeFrom(null)).toBe(0);
    expect(completedCountChromeFrom({})).toBe(0);
    expect(completedCountChromeFrom({ completed: [] })).toBe(0);
    expect(completedCountChromeFrom({ completed: ["sf.blink", "sf.and"] })).toBe(2);
  });

  it("labDockOpenChrome stays calm on early blink and opens when earned", () => {
    expect(labDockOpenChromeFrom("sf.blink", 0)).toBe(false);
    expect(labDockOpenChromeFrom("sf.blink", 0, "hardline")).toBe(false);
    expect(labDockOpenChromeFrom(null, 9)).toBe(false);
    expect(labDockOpenChromeFrom("sf.gate1-boss", 0)).toBe(true);
    expect(labDockOpenChromeFrom("sf.blink", 5)).toBe(true);
    expect(labDockOpenChromeFrom("sf.blink", 3, "gentle")).toBe(true);
  });

  it("seqCoachSnap returns sequential coach or null", () => {
    expect(seqCoachSnapFrom("sf.blink", [])).toBeNull();
    const blocked = seqCoachSnapFrom("sf.reg-hold", []);
    expect(blocked?.level).toBe("blocked");
    expect(blocked?.cta).toBe("add_clock");
    const armed = seqCoachSnapFrom("sf.reg-hold", [
      { typeId: "C-CLOCK" },
      { typeId: "C-REGISTER" },
    ]);
    expect(armed?.hasClock).toBe(true);
    expect(armed?.hasSeqCell).toBe(true);
    expect(armed?.level).toBe("ok");
  });

  it("wall meter is null when there is no mission", () => {
    const cost = { gates: 4, modules: 0, delay: 1, area: 8 };
    expect(wallMeterFrom(null, cost, emptyFoundryFloor(), "en")).toBeNull();
    expect(wallMeterFrom(undefined, cost, emptyFoundryFloor(), "en")).toBeNull();
    expect(wallMeterFrom("", cost, emptyFoundryFloor(), "en")).toBeNull();
    const meter = wallMeterFrom("sf.alu-w4", cost, emptyFoundryFloor(), "en");
    expect(meter).toBeTruthy();
    expect(meter?.missionId).toBe("sf.alu-w4");
  });
});
