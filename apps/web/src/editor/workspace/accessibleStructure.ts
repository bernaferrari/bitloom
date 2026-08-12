import type { YComponent } from "@signal-foundry/collab";
import { componentGeometry, type GeometryCircuitLibrary } from "../document/componentGeometry";

export type AccessibleCircuitNode = Readonly<{
  id: string;
  label: string;
  typeId: string;
  pinCount: number;
  selected: boolean;
}>;

export type AccessibleCircuitStructure = Readonly<{
  nodes: readonly AccessibleCircuitNode[];
  wireCount: number;
}>;

export function buildAccessibleCircuitStructure(
  components: readonly YComponent[],
  circuitLibrary: GeometryCircuitLibrary,
  selectedIds: readonly string[],
  wireCount: number,
  displayName: (component: YComponent) => string,
): AccessibleCircuitStructure {
  const selected = new Set(selectedIds);
  return {
    nodes: components.map((component) => ({
      id: String(component.id),
      label: displayName(component),
      typeId: component.typeId,
      pinCount: componentGeometry(component, circuitLibrary).pins.length,
      selected: selected.has(String(component.id)),
    })),
    wireCount: Math.max(0, wireCount),
  };
}
