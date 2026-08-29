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
  totalNodeCount: number;
  truncated: boolean;
}>;

const CANVAS_TREE_NODE_LIMIT = 256;

export function buildAccessibleCircuitStructure(
  components: readonly YComponent[],
  circuitLibrary: GeometryCircuitLibrary,
  selectedIds: readonly string[],
  wireCount: number,
  displayName: (component: YComponent) => string,
): AccessibleCircuitStructure {
  const selected = new Set(selectedIds);
  const pinCountByGeometry = new Map<string, number>();
  const displayNameByComponent = new Map<string, string>();
  const pinCountFor = (component: YComponent): number => {
    const key = [
      component.typeId,
      component.variant ?? "",
      component.rotation,
      component.refCircuitId ?? "",
      component.code ?? "",
    ].join("\u001f");
    const cached = pinCountByGeometry.get(key);
    if (cached !== undefined) return cached;
    const count = componentGeometry(component, circuitLibrary).pins.length;
    pinCountByGeometry.set(key, count);
    return count;
  };
  const displayNameFor = (component: YComponent): string => {
    const key = `${component.typeId}\u001f${component.label ?? ""}`;
    const cached = displayNameByComponent.get(key);
    if (cached !== undefined) return cached;
    const name = displayName(component);
    displayNameByComponent.set(key, name);
    return name;
  };
  const selectedComponents = components.filter((component) => selected.has(String(component.id)));
  const candidates =
    components.length <= CANVAS_TREE_NODE_LIMIT
      ? components
      : [...components.slice(0, CANVAS_TREE_NODE_LIMIT), ...selectedComponents];
  const uniqueCandidates = [
    ...new Map(candidates.map((component) => [String(component.id), component])).values(),
  ];
  return {
    nodes: uniqueCandidates.map((component) => ({
      id: String(component.id),
      label: displayNameFor(component),
      typeId: component.typeId,
      pinCount: pinCountFor(component),
      selected: selected.has(String(component.id)),
    })),
    wireCount: Math.max(0, wireCount),
    totalNodeCount: components.length,
    truncated: components.length > uniqueCandidates.length,
  };
}
