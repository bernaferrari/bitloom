import {
  getPredictionDraft,
  getPredictionLocked,
  resetPredGate,
  setPredDraft,
  setPredLocked,
} from "../../lib/predGate";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CircuitId } from "@signal-foundry/core";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  deleteComponent,
  deleteWire,
  listComponents,
  listWires,
  moveComponent,
  placeComponent,
  setComponentFields,
  setWireFields,
} from "@signal-foundry/collab";
import { missionById, type Mission } from "../../lib/missions";
import { dispatchEditorCommand, type EditorCommandPorts } from "../document/commands";
import type { MissionActionPorts } from "./MissionActionPorts";
import { runPostBossCoachAction } from "./PostBossCoachController";
import type { PostBossCoachController } from "./PostBossCoachTypes";

afterEach(() => vi.unstubAllGlobals());

function harness(mission: Mission) {
  const binding = createCircuitDoc(`coach-${mission.id}` as CircuitId, mission.title);
  const transact = vi.fn((origin: string, run: () => void) => binding.doc.transact(run, origin));
  const commandPorts: EditorCommandPorts = {
    placeComponent: (typeId, position, options) =>
      placeComponent(binding, typeId, position, options),
    moveComponent: (id, position, origin) => moveComponent(binding, id, position, origin),
    deleteComponent: (id, origin) => deleteComponent(binding, id, origin),
    updateComponent: (id, fields, origin) => setComponentFields(binding, id, fields, origin),
    addWire: (points, options) => addWire(binding, points, options),
    updateWire: (id, fields, origin) =>
      setWireFields(
        binding,
        id,
        {
          ...fields,
          ...(fields.points
            ? { points: fields.points.flatMap((point) => [point.x, point.y]) }
            : {}),
        },
        origin,
      ),
    deleteWire: (id, origin) => deleteWire(binding, id, origin),
    transact,
  };
  const dispatch = ((command: Parameters<MissionActionPorts["dispatch"]>[0]) =>
    dispatchEditorCommand(command, commandPorts)) as MissionActionPorts["dispatch"];
  const completeMission = vi.fn();
  const grantAchievement = vi.fn();
  const controller: PostBossCoachController = {
    actions: {
      readComponents: () => listComponents(binding),
      readWires: () => listWires(binding),
      dispatch,
    },
    locale: "en",
    getMission: () => mission,
    getBossPhase: () => "living",
    getCompletedMissions: () => [],
    setStatus: vi.fn(),
    setTool: vi.fn(),
    setImplementationLevel: vi.fn(),
    setInspectorTab: vi.fn(),
    setRightOpen: vi.fn(),
    setRightPanelOpen: vi.fn(),
    setSelectedIds: vi.fn(),
    completeMission,
    grantAchievement,
    runMissionCheck: vi.fn(),
  };
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  return { binding, controller, transact, completeMission, grantAchievement };
}

describe("post-boss mission actions", () => {
  it("assembles the combinational first-light path through batched commands", () => {
    resetPredGate(true);
    setPredDraft({ Y: "0" });
    const mission = missionById("sf.blink")!;
    const { binding, controller, transact } = harness(mission);
    placeComponent(binding, "C-INPUT", { x: 80, y: 120 }, { label: "A" });
    placeComponent(binding, "C-OUTPUT", { x: 280, y: 120 }, { label: "Y" });
    const undo = createUndoStack(binding);

    runPostBossCoachAction(controller);
    expect(listComponents(binding).some((component) => component.typeId === "C-NOT")).toBe(true);
    expect(listWires(binding)).toHaveLength(2);
    expect(getPredictionDraft()).toEqual({ Y: "0" });
    expect(getPredictionLocked()).toBe(false);
    expect(transact).toHaveBeenCalledWith("local", expect.any(Function));

    undo.undo();
    expect(listWires(binding)).toHaveLength(0);
    undo.redo();
    expect(listWires(binding)).toHaveLength(2);
    undo.destroy();
  });

  for (const locked of [false, true]) {
    it.each([
      ["sf.and", ["A", "B"], ["Y"]],
      ["sf.half-add", ["A", "B"], ["Sum", "Carry"]],
      ["sf.reg-hold", ["D", "CLK"], ["Q"]],
      ["sf.alu-or", ["A", "B", "OP"], ["Y"]],
    ] as const)(
      `builds %s while preserving a ${locked ? "committed" : "draft"} prediction`,
      (id, inputs, outputs) => {
        resetPredGate(true);
        const draft = Object.fromEntries(outputs.map((output) => [output, "1" as const]));
        setPredDraft(draft);
        setPredLocked(locked);
        const mission = missionById(id)!;
        const { binding, controller } = harness(mission);
        inputs.forEach((label, index) =>
          placeComponent(binding, "C-INPUT", { x: 80, y: 100 + index * 80 }, { label }),
        );
        outputs.forEach((label, index) =>
          placeComponent(binding, "C-OUTPUT", { x: 520, y: 100 + index * 80 }, { label }),
        );
        runPostBossCoachAction(controller);
        expect(listComponents(binding).length).toBeGreaterThan(inputs.length + outputs.length);
        expect(listWires(binding).length).toBeGreaterThan(0);
        expect(getPredictionDraft()).toEqual(draft);
        expect(getPredictionLocked()).toBe(locked);
      },
    );
  }

  it("assembles a sequential register-hold mission", () => {
    const mission = missionById("sf.reg-hold")!;
    const { binding, controller } = harness(mission);
    placeComponent(binding, "C-INPUT", { x: 80, y: 100 }, { label: "D" });
    placeComponent(binding, "C-INPUT", { x: 80, y: 220 }, { label: "CLK" });
    placeComponent(binding, "C-OUTPUT", { x: 420, y: 140 }, { label: "Q" });

    runPostBossCoachAction(controller);
    expect(listComponents(binding).some((component) => component.typeId === "C-REGISTER")).toBe(
      true,
    );
    expect(listWires(binding).length).toBeGreaterThanOrEqual(2);
  });

  it("runs and completes the CPU sum mission without bypassing its controller ports", () => {
    const mission = missionById("sf.rv32i-sum")!;
    const { controller, completeMission, grantAchievement } = harness(mission);
    runPostBossCoachAction(controller);
    expect(grantAchievement).toHaveBeenCalledWith("core_runner");
    expect(completeMission).toHaveBeenCalledWith(mission);
  });
});
