import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import type { BatchEditorCommand } from "./document/commands";
import { clearCircuitCommand } from "./workspace/clearCircuit";
import {
  applyFocusCmosForge,
  applyFocusPredictCoach,
  applyRestoreActiveMissionSeed,
  applySeedMissionBoard,
  type StudioSeedMissionBoardPorts,
} from "./studioSeedRestore";

function mission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: "sf.and",
    title: "AND",
    blurb: "",
    goal: "",
    reward: "",
    inputs: ["A"],
    outputs: ["Y"],
    rows: [{ in: { A: "0" }, out: { Y: "0" } }],
    seed: "and",
    ...overrides,
  };
}

function seedPorts(overrides: Partial<StudioSeedMissionBoardPorts> = {}) {
  const events: string[] = [];
  const commands: BatchEditorCommand[] = [];
  const ports: StudioSeedMissionBoardPorts = {
    binding: {},
    canMutate: true,
    mission: mission(),
    listComponents: () => [],
    listWires: () => [],
    listJunctions: () => [],
    dispatchClear: (command) => {
      commands.push(command);
      events.push("clear");
    },
    resetStarterSeedGuard: () => events.push("reset"),
    applyStarterSeed: (seed) => events.push(`seed:${seed}`),
    ...overrides,
  };
  return { events, commands, ports };
}

describe("studio seed restore", () => {
  it("force-seed clears the board before applying the taught seed", () => {
    const { events, commands, ports } = seedPorts({
      force: true,
      listComponents: () => [{ id: "c1" }],
      listWires: () => [{ id: "w1" }],
      listJunctions: () => [{ id: "j1" }],
    });
    applySeedMissionBoard(ports);
    expect(commands).toEqual([
      clearCircuitCommand({
        componentIds: ["c1"],
        wireIds: ["w1"],
        junctionIds: ["j1"],
      }),
    ]);
    expect(events).toEqual(["clear", "reset", "seed:and"]);
  });

  it("does not seed when the board already has parts and force is off", () => {
    const { events, ports } = seedPorts({
      listComponents: () => [{ id: "c1" }],
    });
    applySeedMissionBoard(ports);
    expect(events).toEqual([]);
  });

  it("returns false when there is no active mission to restore", () => {
    const events: string[] = [];
    expect(
      applyRestoreActiveMissionSeed({
        mission: null,
        openMissionById: () => events.push("open"),
        seedMissionBoard: () => events.push("seed"),
        setStatus: (status) => events.push(status),
        locale: "en",
      }),
    ).toBe(false);
    expect(
      applyRestoreActiveMissionSeed({
        mission: undefined,
        openMissionById: () => events.push("open"),
        seedMissionBoard: () => events.push("seed"),
        setStatus: (status) => events.push(status),
        locale: "en",
      }),
    ).toBe(false);
    expect(events).toEqual([]);
  });

  it("restores the active mission with a forced seed", () => {
    const events: string[] = [];
    const current = mission();
    expect(
      applyRestoreActiveMissionSeed({
        mission: current,
        openMissionById: (id, opts) => events.push(`open:${id}:${String(opts.forceSeed)}`),
        seedMissionBoard: (next, opts) => events.push(`seed:${next.id}:${String(opts?.force)}`),
        setStatus: (status) => events.push(status),
        locale: "en",
      }),
    ).toBe(true);
    expect(events).toEqual([
      "open:sf.and:true",
      "seed:sf.and:true",
      t("status.seedRestored", "en"),
    ]);
  });

  it("selects the first CMOS gate and opens props", () => {
    const events: string[] = [];
    applyFocusCmosForge({
      binding: {},
      components: [
        { id: "in1", typeId: "C-INPUT" },
        { id: "n1", typeId: "C-NOT" },
        { id: "n2", typeId: "C-NAND" },
      ],
      setSelectedIds: (ids) => events.push(`ids:${ids.join(",")}`),
      setSelectedWireIds: (ids) => events.push(`wires:${ids.length}`),
      setInspectorTab: (tab) => events.push(`tab:${tab}`),
      setRightPanelOpen: (open) => events.push(`panel:${open}`),
      setTool: (tool) => events.push(`tool:${tool}`),
      setStatus: (status) => events.push(status),
      locale: "en",
    });
    expect(events).toEqual([
      "ids:n1",
      "wires:0",
      "tab:props",
      "panel:true",
      "tool:select",
      t("status.openCmosFirst", "en"),
    ]);
  });

  it("opens Mission and focuses the predict coach", () => {
    const events: string[] = [];
    applyFocusPredictCoach({
      setInspectorTab: (tab) => events.push(`tab:${tab}`),
      setRightPanelOpen: (open) => events.push(`panel:${open}`),
      setStatus: (status) => events.push(status),
      locale: "en",
      queueMicrotask: (task) => task(),
      document: {
        querySelector(selector: string) {
          events.push(`query:${selector}`);
          return {
            scrollIntoView: (opts: ScrollIntoViewOptions) => {
              events.push(`scroll:${opts.block ?? ""}`);
            },
            focus: () => events.push("focus"),
          };
        },
      },
    });
    expect(events).toEqual([
      "tab:mission",
      "panel:true",
      "query:[data-pred-coach]",
      "scroll:nearest",
      "query:[data-pred-outputs] button, [data-pred-out] button, [data-pred-coach] button",
      "focus",
      t("fail.openQuestLock", "en"),
    ]);
  });

  it("binds the default microtask scheduler to its host receiver", () => {
    const events: string[] = [];
    const previous = globalThis.queueMicrotask;
    globalThis.queueMicrotask = function (this: typeof globalThis, task: () => void) {
      if (this !== globalThis) throw new TypeError("Illegal invocation");
      task();
    };
    try {
      applyFocusPredictCoach({
        setInspectorTab: (tab) => events.push(`tab:${tab}`),
        setRightPanelOpen: (open) => events.push(`panel:${open}`),
        setStatus: (status) => events.push(status),
        locale: "en",
        document: { querySelector: () => null },
      });
    } finally {
      globalThis.queueMicrotask = previous;
    }
    expect(events).toEqual(["tab:mission", "panel:true", t("fail.openQuestLock", "en")]);
  });
});
