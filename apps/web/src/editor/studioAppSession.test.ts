import { createEmptyProject } from "@signal-foundry/project-model";
import { describe, expect, it, vi } from "vitest";
import { pointerDownMessagePlan } from "./studioKeyboardEdit";
import {
  studioImportExportPorts,
  studioPointerDownPorts,
  studioSelectionPorts,
} from "./studioAppSession";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  listComponents,
  listJunctions,
  placeComponent,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createStudioSelectionActions } from "./studioSelectionActions";
import { componentWorldPins } from "./document/componentGeometry";

describe("studio session adapters", () => {
  it("passes bus, endpoint, layer and junction metadata through the actual copy adapter", () => {
    const binding = createCircuitDoc("adapter-copy" as CircuitId, "Copy");
    const source = placeComponent(
      binding,
      "C-BUS8-INPUT",
      { x: 0, y: 0 },
      { layerId: "bus-layer" },
    );
    const target = placeComponent(
      binding,
      "C-BUS8-OUTPUT",
      { x: 180, y: 0 },
      { layerId: "bus-layer" },
    );
    const components = [source, target].map((id) =>
      listComponents(binding).find((component) => component.id === id)!,
    );
    const pins = components.map((component) => ({
      id: component.id,
      pins: componentWorldPins(component, {}),
    }));
    const wireId = addWire(binding, [pins[0]!.pins[0]!, pins[1]!.pins[0]!], {
      bitWidth: 8,
      label: "DATA",
      layerId: "bus-layer",
      busTap: { sourceWidth: 16, offset: 0, width: 8 },
      start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: target, pinId: "a", role: "target" },
    });
    const junctionId = addJunction(binding, { x: 100, y: pins[0]!.pins[0]!.y }, [wireId]);
    const ports = studioSelectionPorts({
      getBinding: () => binding,
      components: () => components,
      selectedIds: () => components.map((component) => component.id),
      selectionPinOwners: () => pins,
      junctions: () => listJunctions(binding),
    });
    const clipboard = createStudioSelectionActions(ports).clipboardForSelection()!;
    expect(clipboard.wires[0]?.options).toMatchObject({
      bitWidth: 8,
      label: "DATA",
      layerId: "bus-layer",
      busTap: { sourceWidth: 16, offset: 0, width: 8 },
      start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: target, pinId: "a", role: "target" },
    });
    expect(clipboard.junctions).toMatchObject([{ sourceId: junctionId, wireIds: [wireId] }]);
  });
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
