import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyStudioInputDriveToggle,
  freezeStudioSim,
  seedStudioFirstLight,
  toggleStudioClock,
} from "./studioSimControl";

describe("studio sim control leftover", () => {
  it("updates a packed bus input and starts simulation", () => {
    const events: string[] = [];
    applyStudioInputDriveToggle({
      components: [{ id: "bus", typeId: "C-BUS8-INPUT" }],
      compId: "bus",
      packedBits: ["0", "0", "0"],
      currentDrive: "0",
      packedName: "IN",
      scalarName: "In",
      locale: "en",
      bindingReady: true,
      simRunning: false,
      dispatchPacked: (id, value) => events.push(`update:${id}:${value}`),
      setDrives: () => events.push("drives"),
      setStatus: (message) => events.push(message),
      setSimRunning: (running) => events.push(`run:${running}`),
      runSim: () => events.push("sim"),
      refresh: () => events.push("refresh"),
    });
    expect(events[0]).toBe("update:bus:001");
    expect(events).toContain("refresh");
    expect(events.some((event) => event.includes("001") && event !== "update:bus:001")).toBe(true);
    expect(events).toContain("run:true");
  });

  it("flips a scalar drive when the part is not a packed bus", () => {
    const events: string[] = [];
    applyStudioInputDriveToggle({
      components: [{ id: "in", typeId: "C-INPUT" }],
      compId: "in",
      packedBits: [],
      currentDrive: "0",
      packedName: "IN",
      scalarName: "A",
      locale: "en",
      bindingReady: true,
      simRunning: true,
      dispatchPacked: () => events.push("packed"),
      setDrives: (next) => events.push(`drive:${next.in}`),
      setStatus: (message) => events.push(message),
      setSimRunning: () => events.push("start"),
      runSim: () => events.push("sim"),
      refresh: () => events.push("refresh"),
    });
    expect(events[0]).toBe("drive:1");
    expect(events).not.toContain("start");
    expect(events[1]).toBe(
      t("status.arrowNext", "en").replace("{name}", "A").replace("{next}", "1"),
    );
  });

  it("seeds first light and selects the NOT gate", () => {
    const events: string[] = [];
    seedStudioFirstLight({
      canMutate: true,
      locale: "en",
      listPlaced: () => [{ id: "n1", typeId: "C-NOT" }],
      dispatchSeed: () => events.push("seed"),
      track: (typeId) => events.push(typeId),
      setSeededEmpty: () => events.push("empty"),
      setStatus: (message) => events.push(message),
      setSelectedIds: (ids) => events.push(`sel:${ids.join(",")}`),
      setTool: (tool) => events.push(tool),
      refresh: () => events.push("refresh"),
      afterSeed: () => events.push("after"),
      runSim: () => events.push("sim"),
    });
    expect(events.slice(0, 6)).toEqual(["seed", "C-INPUT", "C-NOT", "C-OUTPUT", "wire", "wire"]);
    expect(events).toContain("sel:n1");
    expect(events).toContain("select");
  });

  it("does not seed when the Living Device cannot mutate", () => {
    const events: string[] = [];
    seedStudioFirstLight({
      canMutate: false,
      locale: "en",
      listPlaced: () => [],
      dispatchSeed: () => events.push("seed"),
      track: () => events.push("track"),
      setSeededEmpty: () => undefined,
      setStatus: () => undefined,
      setSelectedIds: () => undefined,
      setTool: () => undefined,
      refresh: () => undefined,
      afterSeed: () => undefined,
      runSim: () => undefined,
    });
    expect(events).toEqual([]);
  });

  it("freezes the clock and simulation", () => {
    const events: string[] = [];
    freezeStudioSim({
      clearClock: () => events.push("clear"),
      setClockOn: (on) => events.push(`clock:${on}`),
      setSimRunning: (on) => events.push(`sim:${on}`),
      setSimNote: (note) => events.push(note),
      setStatus: (status) => events.push(status),
      locale: "en",
    });
    expect(events[0]).toBe("clear");
    expect(events).toContain("clock:false");
    expect(events).toContain("sim:false");
    expect(events).toContain(t("status.simFrozen", "en"));
  });

  it("stops a running clock and starts an idle one", () => {
    const events: string[] = [];
    expect(
      toggleStudioClock({
        clockOn: true,
        locale: "en",
        clearClock: () => events.push("clear"),
        setClockOn: (on) => events.push(`clock:${on}`),
        setStatus: (status) => events.push(status),
        startClock: () => events.push("start"),
      }),
    ).toBe("stop");
    expect(events).toEqual(["clear", "clock:false", t("status.clockStopped", "en")]);
    events.length = 0;
    expect(
      toggleStudioClock({
        clockOn: false,
        locale: "en",
        clearClock: () => events.push("clear"),
        setClockOn: (on) => events.push(`clock:${on}`),
        setStatus: (status) => events.push(status),
        startClock: () => events.push("start"),
      }),
    ).toBe("start");
    expect(events).toEqual(["clock:true", t("status.clockRunning", "en"), "start"]);
  });
});
