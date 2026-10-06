import { LAYER_Z_SPACING, type CircuitLayer, type YWire } from "@signal-foundry/collab";
import type { Scene } from "@signal-foundry/renderer";
import type { SpatialEndpoint, SpatialScene } from "@signal-foundry/renderer/spatial";

export function spatialWorkspaceScene(
  scene: Scene,
  wires: readonly YWire[],
  layers: readonly CircuitLayer[],
  activeLayerId: string,
  connectionOrigin: SpatialEndpoint | null,
): SpatialScene {
  const metadata = new Map(wires.map((wire) => [String(wire.id), wire]));
  return {
    components: scene.components.filter((component) => !component.ghost),
    wires: scene.wires.map((wire) => {
      const persisted = metadata.get(wire.id);
      return {
        ...wire,
        ...(persisted?.start ? { start: persisted.start } : {}),
        ...(persisted?.end ? { end: persisted.end } : {}),
      };
    }),
    layers: layers.map((layer, index) => ({ ...layer, z: layer.z ?? index * LAYER_Z_SPACING })),
    activeLayerId,
    ...(scene.junctions ? { junctions: scene.junctions } : {}),
    connectionOrigin,
    gridSize: scene.gridSize,
    ...(scene.showLabels === undefined ? {} : { showLabels: scene.showLabels }),
    ...(scene.showValues === undefined ? {} : { showValues: scene.showValues }),
    ...(scene.showPinNames === undefined ? {} : { showPinNames: scene.showPinNames }),
  };
}
