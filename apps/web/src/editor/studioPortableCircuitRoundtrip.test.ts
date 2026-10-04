import {
  addJunction,
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listJunctions,
  listWires,
  placeComponent,
  restoreSnapshot,
  setActiveLayerId,
  setComponentFields,
  setLayers,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { describe, expect, it, vi } from "vitest";
import { componentWorldPins } from "./document/componentGeometry";
import { applyDesktopOpenCircuit, applyDesktopSaveCircuit } from "./studioExportMedia";
import { buildConnectivityNets } from "./wiring/connectivity";

describe("portable circuit document roundtrip", () => {
  it("preserves a branching bus, component settings and custom layers through file save/open with one undo", async () => {
    const source = createCircuitDoc("portable-source", "Source");
    const destination = createCircuitDoc("portable-destination", "Destination");
    setLayers(source, [
      { id: "BUS", name: "Data", visible: true, color: "#38bdf8", z: 125 },
      { id: "CODE", name: "Logic", visible: false, locked: true, color: "#a78bfa", z: 250 },
    ]);
    setActiveLayerId(source, "BUS");
    const input = placeComponent(source, "C-BUS8-INPUT", { x: 0, y: 0 }, { layerId: "BUS" });
    setComponentFields(source, input, {
      rotation: 90,
      inputValue: "10XZ10XZ",
      label: "Instruction",
      groupId: "input-group",
    });
    const output = placeComponent(source, "C-BUS8-OUTPUT", { x: 180, y: 0 }, { layerId: "BUS" });
    const branch = placeComponent(source, "C-BUS8-OUTPUT", { x: 180, y: 100 }, { layerId: "BUS" });
    const code = placeComponent(source, "C-CODE", { x: 280, y: 80 }, { layerId: "CODE" });
    setComponentFields(source, code, {
      rotation: 270,
      label: "Increment",
      variant: "custom",
      code: "def run(A):\n    return A + 1",
      locked: true,
      zIndex: 17,
    });
    const junction = { x: 100, y: 80 };
    const wireIds = [input, output, branch].map((componentId, index) => {
      const component = listComponents(source).find((item) => item.id === componentId)!;
      const pin = componentWorldPins(component, {})[0]!;
      return addWire(
        source,
        index === 0
          ? [pin, { x: junction.x, y: pin.y }, junction]
          : [junction, { x: junction.x, y: pin.y }, pin],
        {
          bitWidth: 8,
          label: "DATA",
          layerId: "BUS",
          busTap: { sourceWidth: 16, offset: 4, width: 8 },
          ...(index === 0
            ? { start: { componentId, pinId: pin.id, role: "source" as const } }
            : { end: { componentId, pinId: pin.id, role: "target" as const } }),
        },
      );
    });
    addJunction(source, junction, wireIds);
    setLayers(destination, [
      { id: "LOCAL", name: "Existing", visible: true, locked: false, color: "#38bdf8", z: 0 },
    ]);
    setActiveLayerId(destination, "LOCAL");
    placeComponent(destination, "C-NOT", { x: 20, y: 40 }, { layerId: "LOCAL" });
    const previous = snapshotCircuit(destination);
    const expected = snapshotCircuit(source);
    const nets = buildConnectivityNets(expected.wires, expected.junctions);
    expect(nets).toHaveLength(1);
    expect(nets[0]!.endpoints).toHaveLength(3);
    let file: { name: string; data: string } | null = null;
    const bridge = {
      saveFile: async (saved: { name: string; data: string; mime: string }) => {
        file = saved;
      },
      openFile: async () => file,
    };
    const status = vi.fn();
    const track = vi.fn();
    await applyDesktopSaveCircuit({
      locale: () => "en",
      projectName: "CPU",
      circuitName: "Main",
      binding: () => source,
      listComponents: () => listComponents(source),
      listWires: () => listWires(source),
      writeClipboard: vi.fn(),
      setStatus: status,
      track,
      getDesktopBridge: () => bridge,
    });
    const undo = createUndoStack(destination);
    const refresh = vi.fn();
    try {
      await applyDesktopOpenCircuit({
        locale: () => "en",
        binding: () => destination,
        canMutate: () => true,
        getDesktopBridge: () => bridge,
        restoreSnapshot,
        refresh,
        setStatus: status,
        track,
      });
      const reopened = snapshotCircuit(destination);
      expect(reopened.components).toEqual(expected.components);
      expect(reopened.wires).toEqual(expected.wires);
      expect(reopened.junctions).toEqual(expected.junctions);
      expect(reopened.layers).toEqual(expected.layers);
      expect(reopened.activeLayerId).toBe("BUS");
      expect(buildConnectivityNets(listWires(destination), listJunctions(destination))).toEqual(
        nets,
      );
      expect(refresh).toHaveBeenCalledOnce();
      expect(undo.undoManager.undoStack).toHaveLength(1);
      undo.undo();
      expect(snapshotCircuit(destination)).toEqual(previous);
      expect(snapshotCircuit(source)).toEqual(expected);
    } finally {
      undo.destroy();
      source.doc.destroy();
      destination.doc.destroy();
    }
  });

  it.each(["reader", "revoked", "switched", "disposed"] as const)(
    "leaves live documents unchanged when import becomes unavailable: %s",
    async (mode) => {
      const original = createCircuitDoc(`portable-${mode}-original`);
      const replacement = createCircuitDoc(`portable-${mode}-replacement`);
      placeComponent(original, "C-NOT", { x: 20, y: 40 });
      placeComponent(replacement, "C-BUF", { x: 80, y: 40 });
      const originalParts = listComponents(original);
      const replacementParts = listComponents(replacement);
      let current = original;
      let writable = mode !== "reader";
      const openFile = vi.fn(async () => {
        if (mode === "revoked") writable = false;
        if (mode === "switched") current = replacement;
        if (mode === "disposed") original.doc.destroy();
        return {
          name: "other.json",
          data: JSON.stringify({ components: [{ typeId: "C-INPUT", x: 0, y: 0 }], wires: [] }),
        };
      });
      const refresh = vi.fn();
      const track = vi.fn();
      try {
        await applyDesktopOpenCircuit({
          locale: () => "en",
          binding: () => current,
          canMutate: () => writable,
          getDesktopBridge: () => ({ openFile }),
          restoreSnapshot,
          refresh,
          setStatus: vi.fn(),
          track,
        });
        expect(openFile).toHaveBeenCalledTimes(mode === "reader" ? 0 : 1);
        expect(listComponents(original)).toEqual(originalParts);
        expect(listComponents(replacement)).toEqual(replacementParts);
        expect(listWires(original)).toEqual([]);
        expect(listWires(replacement)).toEqual([]);
        expect(refresh).not.toHaveBeenCalled();
        expect(track).not.toHaveBeenCalled();
      } finally {
        original.doc.destroy();
        replacement.doc.destroy();
      }
    },
  );
});
