import { describe, expect, it } from "vitest";
import { createStudioSimClockActions } from "./studioSimClockActions";
import type { StudioSimClockPorts } from "./studioSimClockActions";

function basePorts(over: Partial<StudioSimClockPorts> = {}): StudioSimClockPorts {
  return {
    activeMission: () => null,
    getPredictionLocked: () => false,
    blueprintMode: () => false,
    missionAssistAllowSim: () => true,
    assistLabelLocalized: () => "",
    setStatus: () => {},
    locale: () => "en",
    recordError: () => {},
    setSimRunning: () => {},
    refreshCircuitLibrary: async () => ({}),
    runSimSync: async () => {},
    setClockOn: () => {},
    clockOn: () => false,
    setSimNote: () => {},
    clearClockTimer: () => {},
    startClockTimer: () => {},
    simRunning: () => false,
    components: () => [],
    packedInputValueFor: () => ({ bits: [] }),
    inputDrives: () => ({}),
    setInputDrives: () => {},
    componentDisplayName: () => "In",
    binding: () => undefined,
    canMutate: () => false,
    dispatchDocumentCommand: (() => null) as never,
    track: () => {},
    setSeededEmpty: () => {},
    setSelectedIds: () => {},
    setTool: () => {},
    refresh: () => {},
    fitCircuitToView: () => {},
    ...over,
  };
}

describe("studioSimClockActions", () => {
  it("blocks every input and timer toggle until a pending clock step has settled", async () => {
    let pending = true;
    let drives = { input: "0" as "0" | "1" };
    let timerStarted = false;
    const actions = createStudioSimClockActions(
      basePorts({
        clockStepPending: () => pending,
        inputDrives: () => drives,
        setInputDrives: (next) => {
          drives = { input: next.input === "1" ? "1" : "0" };
        },
        startClockTimer: () => {
          timerStarted = true;
        },
      }),
    );
    actions.toggleInputDrive("input");
    actions.toggleClock();
    expect(drives.input).toBe("0");
    expect(timerStarted).toBe(false);
    pending = false;
    actions.toggleInputDrive("input");
    actions.toggleClock();
    expect(drives.input).toBe("1");
    expect(timerStarted).toBe(true);
    await Promise.resolve();
  });

  it("pauses the sim and announces when the scaffold gate says so", async () => {
    const events: string[] = [];
    let ran = false;
    const actions = createStudioSimClockActions(
      basePorts({
        activeMission: () => ({ id: "m1", scaffold: "blueprint" }) as never,
        missionAssistAllowSim: () => false,
        assistLabelLocalized: () => "Coach Label",
        setStatus: (s) => events.push(s),
        runSimSync: async () => {
          ran = true;
        },
      }),
    );
    actions.runSim();
    await Promise.resolve();
    await Promise.resolve();
    expect(ran).toBe(false);
    expect(events.length).toBeGreaterThan(0);
  });

  it("runs the sim through the async prepare/sync chain when allowed", async () => {
    const events: string[] = [];
    const prepareDone = Promise.withResolvers<void>();
    const actions = createStudioSimClockActions(
      basePorts({
        refreshCircuitLibrary: async () => {
          events.push("prepare");
        },
        runSimSync: async () => {
          events.push("sync");
          prepareDone.resolve();
        },
      }),
    );
    actions.runSim();
    await prepareDone.promise;
    expect(events).toEqual(["prepare", "sync"]);
  });

  it("reports a failed sim preparation", async () => {
    const errors: string[] = [];
    const failed = Promise.withResolvers<void>();
    const actions = createStudioSimClockActions(
      basePorts({
        activeMission: () => ({ id: "mX" }) as never,
        refreshCircuitLibrary: async () => {
          throw new Error("boom");
        },
        recordError: (id, code) => {
          errors.push(`${id}:${code}`);
          failed.resolve();
        },
      }),
    );
    actions.runSim();
    await failed.promise;
    expect(errors).toContain("mX:simulation.prepare-failed");
  });

  it("lets an authored workload wait for the player's explicit Run", async () => {
    let ran = false;
    const actions = createStudioSimClockActions(
      basePorts({
        shouldAutoRunInputToggle: () => false,
        runSimSync: async () => {
          ran = true;
        },
      }),
    );

    actions.toggleInputDrive("input");
    await Promise.resolve();
    await Promise.resolve();

    expect(ran).toBe(false);
  });

  it("does not seed without a mutable binding", () => {
    const dispatched: unknown[] = [];
    const actions = createStudioSimClockActions(
      basePorts({
        binding: () => undefined,
        dispatchDocumentCommand: ((cmd: unknown) => {
          dispatched.push(cmd);
          return null;
        }) as never,
      }),
    );
    actions.seedDemo();
    expect(dispatched).toEqual([]);
  });
});
