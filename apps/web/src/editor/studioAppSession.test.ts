import { createEmptyProject } from "@signal-foundry/project-model";
import { describe, expect, it, vi } from "vitest";
import { pointerDownMessagePlan } from "./studioKeyboardEdit";
import { studioImportExportPorts, studioPointerDownPorts } from "./studioAppSession";

describe("studio session adapters", () => {
  it("keeps import/export project state and document reads behind its port", () => {
    const project = createEmptyProject({ name: "Adapter test" });
    const ports = studioImportExportPorts({
      project,
      circuitName: "Main",
      localeId: () => "en",
      getBinding: () => undefined,
      getCollaborationController: () => null,
    });

    expect(ports.project).toBe(project);
    expect(ports.circuitName).toBe("Main");
    expect(ports.listComponents()).toEqual([]);
    expect(ports.listWires()).toEqual([]);
    expect(ports.listJunctions()).toEqual([]);
    expect(ports.canMutate()).toBe(false);
  });

  it("routes pointer messages and excludes the active circuit", () => {
    const setWireOriginValue = vi.fn();
    const setWireGestureTimeValue = vi.fn();
    const ports = studioPointerDownPorts({
      circuitId: "main",
      localeId: () => "en",
      pointerDownMessagePlan,
      projectLive: () => ({
        circuits: [
          { id: "main", name: "Main" },
          { id: "aux", name: "Auxiliary" },
        ],
      }),
      setWireOriginValue,
      setWireGestureTimeValue,
    });

    expect(ports.otherCircuit()).toEqual({ id: "aux", name: "Auxiliary" });
    expect(ports.updatePointerMessage("groupMove", "Selection")).toMatch(/Selection/);
    expect(ports.updatePointerMessage("wiresN", "3")).toMatch(/3/);
    const origin = { x: 2, y: 3, compId: "a", pinId: "y", dir: "out" as const, width: 1 };
    ports.setWireOrigin(origin);
    ports.setWireGestureTime(42);
    expect(setWireOriginValue).toHaveBeenCalledWith(origin);
    expect(setWireGestureTimeValue).toHaveBeenCalledWith(42);
  });
});
