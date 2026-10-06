import { describe, expect, it } from "vitest";
import {
  createCircuitDoc,
  ensureDefaultLayers,
  LAYER_Z_SPACING,
  type CircuitLayer,
  type YWire,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import type { Scene } from "@signal-foundry/renderer";
import { buildSpatialGeometry } from "@signal-foundry/renderer/spatial";
import { spatialWorkspaceScene } from "./spatialWorkspaceScene";

describe("spatial document scene adapter", () => {
  it("preserves live signals and semantic endpoints while raising floors without changing the document", () => {
    const scene: Scene = {
      gridSize: 8,
      showValues: true,
      showPinNames: false,
      components: [
        {
          id: "input",
          typeId: "C-INPUT",
          x: 0,
          y: 0,
          width: 48,
          height: 40,
          label: "A",
          layerId: "L0",
          pins: [{ id: "y", dir: "out", x: 48, y: 20, value: "1" }],
        },
        {
          id: "output",
          typeId: "C-OUTPUT",
          x: 180,
          y: 0,
          width: 48,
          height: 40,
          label: "Q",
          layerId: "L1",
          pins: [{ id: "a", dir: "in", x: 180, y: 20, value: "1" }],
        },
        {
          id: "preview",
          typeId: "C-NOT",
          x: 100,
          y: 0,
          width: 48,
          height: 40,
          label: "Preview",
          ghost: true,
        },
      ],
      wires: [
        {
          id: "wire",
          points: [
            { x: 48, y: 20 },
            { x: 180, y: 20 },
          ],
          layerId: "L0",
          value: "1",
          bitWidth: 1,
        },
      ],
    };
    const layers: CircuitLayer[] = [
      { id: "L0", name: "Logic", z: 0, visible: true, locked: false },
      { id: "L1", name: "Memory", z: LAYER_Z_SPACING, visible: true, locked: false },
    ];
    const wires: YWire[] = [
      {
        id: "wire",
        points: scene.wires[0]!.points,
        start: { componentId: "input", pinId: "y" },
        end: { componentId: "output", pinId: "a" },
      },
    ];
    const persisted = JSON.stringify({ scene, layers, wires });
    const adapted = spatialWorkspaceScene(scene, wires, layers, "L1", wires[0]!.start!);
    expect(adapted.components.map((part) => part.id)).toEqual(["input", "output"]);
    expect(adapted.wires[0]).toMatchObject({
      value: "1",
      bitWidth: 1,
      start: wires[0]!.start,
      end: wires[0]!.end,
    });
    expect(adapted).toMatchObject({
      showValues: true,
      showPinNames: false,
      activeLayerId: "L1",
      connectionOrigin: wires[0]!.start,
    });
    expect(adapted.layers.map((layer) => layer.z)).toEqual([0, 100]);
    expect(buildSpatialGeometry(adapted).routes[0]!.points.at(-1)?.z).toBe(114);
    expect(JSON.stringify({ scene, layers, wires })).toBe(persisted);
  });

  it("preserves the real default and custom elevations and falls back to document spacing", () => {
    const binding = createCircuitDoc("spatial-layers" as CircuitId, "Spatial layers");
    try {
      const layers = ensureDefaultLayers(binding);
      const adapted = spatialWorkspaceScene(
        { components: [], wires: [], gridSize: 8 },
        [],
        layers,
        "L1",
        null,
      );
      expect(layers.map((layer) => layer.z)).toEqual([0, 100, 200]);
      expect(adapted.layers.map((layer) => layer.z)).toEqual([0, 100, 200]);
      const custom = spatialWorkspaceScene(
        { components: [], wires: [], gridSize: 8 },
        [],
        [...layers, { id: "raised", name: "Raised", visible: true, locked: false, z: 250 }],
        "raised",
        null,
      );
      expect(custom.layers.at(-1)?.z).toBe(250);
      const missing = spatialWorkspaceScene(
        { components: [], wires: [], gridSize: 8 },
        [],
        layers.map(({ z: _z, ...layer }) => layer),
        "L1",
        null,
      );
      expect(missing.layers.map((layer) => layer.z)).toEqual([0, 100, 200]);
    } finally {
      binding.doc.destroy();
    }
  });
});
