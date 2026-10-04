import { describe, expect, it } from "vitest";
import { emptyFoundryFloor } from "../lib/foundryFloor";
import {
  completedCountChromeFrom,
  labDockOpenChromeFrom,
  seqCoachSnapFrom,
  scoreMachineHudFrom,
  wallMeterFrom,
} from "./studioFoundryHud";
import { postBossCoachStage } from "./postBossCoachModel";

describe("studio foundry HUD chrome", () => {
  it.each([
    ["sf.counter4", 1, "Build the counter"],
    ["sf.counter-display", 2, "Give it a display"],
    ["sf.score-controls", 3, "Take control"],
  ])("uses the actual Score Machine stage for %s", (missionId, stage, title) => {
    expect(
      scoreMachineHudFrom(String(missionId), { experience: "play", playMachine: "score" }),
    ).toEqual({
      stage,
      total: 3,
      kicker: `Score Machine · ${stage}/3`,
      title,
    });
  });

  it("localizes Score copy without changing the genuine foundry curriculum stage", () => {
    expect(
      scoreMachineHudFrom(
        "sf.counter-display",
        { experience: "play", playMachine: "score" },
        "pt-BR",
      ),
    ).toMatchObject({
      stage: 2,
      kicker: "Máquina de placar · 2/3",
      title: "Adicione um display",
    });
    expect(scoreMachineHudFrom("sf.counter4", undefined)).toBeNull();
    expect(scoreMachineHudFrom("sf.counter4", { experience: "play" })).toBeNull();
    expect(
      scoreMachineHudFrom("sf.counter4", { experience: "studio", playMachine: "score" }),
    ).toBeNull();
    expect(scoreMachineHudFrom("sf.and", { experience: "play", playMachine: "score" })).toBeNull();
    expect(postBossCoachStage("sf.counter4")).toBe(2);
  });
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
  it("keeps the controls stage classified and recognizes its real manual CLK plus counter chip", () => {
    const snap = seqCoachSnapFrom("sf.score-controls", [
      { typeId: "C-INPUT", label: "CLK" },
      { typeId: "C-SUBCIRCUIT" },
      { typeId: "C-INPUT", label: "EN" },
      { typeId: "C-INPUT", label: "RESET" },
    ]);
    expect(snap?.missionId).toBe("sf.score-controls");
    expect(snap?.hasClock).toBe(true);
    expect(snap?.hasSeqCell).toBe(true);
    expect(snap?.level).toBe("ok");
    expect(snap?.cta).toBe("ok");
  });
});
