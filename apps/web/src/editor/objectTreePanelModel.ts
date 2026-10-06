import type { LocaleId } from "../lib/i18n";
import type {
  ObjectTreeComponent,
  ObjectTreeNet,
  ObjectTreePin,
} from "./workspace/objectTreeModel";

export const TREE_ROW_HEIGHT = 44;
export const TREE_VIEWPORT_HEIGHT = 396;
export const TREE_OVERSCAN_ROWS = 4;
export const TREE_RENDERED_ROW_LIMIT =
  Math.ceil(TREE_VIEWPORT_HEIGHT / TREE_ROW_HEIGHT) + TREE_OVERSCAN_ROWS * 2;

export type ObjectTreeRow =
  | { key: string; kind: "component"; component: ObjectTreeComponent }
  | { key: string; kind: "pin"; component: ObjectTreeComponent; pin: ObjectTreePin }
  | { key: "section:nets"; kind: "section" }
  | { key: string; kind: "net"; net: ObjectTreeNet };

export type ObjectTreeCopy = ReturnType<typeof objectTreeCopy>;

export function objectTreeCopy(locale: LocaleId) {
  return locale === "pt-BR"
    ? {
        objects: "Objetos do circuito",
        columns: "Componentes, pinos, redes e hierarquia",
        name: "Nome",
        kind: "Tipo",
        net: "Rede",
        value: "Valor",
        hierarchy: "Hierarquia",
        module: "Módulo",
        nets: "Redes",
        connected: "Conectado",
        unconnected: "Desconectado",
        valueUnavailable: "Valor indisponível",
        interfaceUnavailable: "Interface indisponível",
        input: "entrada",
        output: "saída",
        inout: "bidirecional",
        expand: "Expandir {name}",
        collapse: "Recolher {name}",
        selected: "Selecionado: {name}, {kind}, {pins} pinos conectados",
        selectedUnavailable: "Selecionado: {name}, {kind}, interface indisponível",
        netSelected: "Rede selecionada: {name}, valor {value}",
        expanded: "{name} expandido, {pins} pinos",
        collapsed: "{name} recolhido",
        added: "{name} adicionado à seleção",
        removed: "{name} removido da seleção",
      }
    : {
        objects: "Circuit objects",
        columns: "Components, pins, nets, and hierarchy",
        name: "Name",
        kind: "Kind",
        net: "Net",
        value: "Value",
        hierarchy: "Hierarchy",
        module: "Module",
        nets: "Nets",
        connected: "Connected",
        unconnected: "Unconnected",
        valueUnavailable: "Value unavailable",
        interfaceUnavailable: "Interface unavailable",
        input: "input",
        output: "output",
        inout: "bidirectional",
        expand: "Expand {name}",
        collapse: "Collapse {name}",
        selected: "Selected {name}, {kind}, {pins} connected pins",
        selectedUnavailable: "Selected {name}, {kind}, interface unavailable",
        netSelected: "Selected net {name}, value {value}",
        expanded: "Expanded {name}, {pins} pins",
        collapsed: "Collapsed {name}",
        added: "Added {name} to selection",
        removed: "Removed {name} from selection",
      };
}

export function flattenObjectTreeRows(
  components: readonly ObjectTreeComponent[],
  nets: readonly ObjectTreeNet[],
  expanded: ReadonlySet<string>,
): ObjectTreeRow[] {
  const result: ObjectTreeRow[] = [];
  for (const component of components) {
    result.push({ key: `component:${component.id}`, kind: "component", component });
    if (expanded.has(component.id)) {
      for (const pin of component.pins) {
        result.push({ key: `pin:${component.id}.${pin.id}`, kind: "pin", component, pin });
      }
    }
  }
  if (nets.length) {
    result.push({ key: "section:nets", kind: "section" });
    for (const net of nets) result.push({ key: `net:${net.id}`, kind: "net", net });
  }
  return result;
}

export function visibleObjectTreeRows<T>(
  rows: readonly T[],
  scrollTop: number,
): { row: T; index: number }[] {
  const start = Math.max(0, Math.floor(scrollTop / TREE_ROW_HEIGHT) - TREE_OVERSCAN_ROWS);
  return rows
    .slice(start, start + TREE_RENDERED_ROW_LIMIT)
    .map((row, offset) => ({ row, index: start + offset }));
}

export function connectedPinCount(component: ObjectTreeComponent): number {
  return component.pins.filter((pin) => pin.netId).length;
}

export function componentKindLabel(component: ObjectTreeComponent, copy: ObjectTreeCopy): string {
  return component.hierarchyRef ? copy.module : component.typeId.replace(/^C-/, "");
}

export function pinDirectionLabel(value: "in" | "out" | "inout", copy: ObjectTreeCopy): string {
  return value === "in" ? copy.input : value === "out" ? copy.output : copy.inout;
}

export function nextExpandedSet(
  current: ReadonlySet<string>,
  id: string,
): { next: Set<string>; expanded: boolean } {
  const next = new Set(current);
  if (next.has(id)) {
    next.delete(id);
    return { next, expanded: false };
  }
  next.add(id);
  return { next, expanded: true };
}

export function toggleAnnouncement(
  component: ObjectTreeComponent,
  expanded: boolean,
  copy: ObjectTreeCopy,
): string {
  if (component.interfaceUnavailable) return `${component.name}: ${copy.interfaceUnavailable}`;
  return expanded
    ? copy.expanded
        .replace("{name}", component.name)
        .replace("{pins}", String(component.pins.length))
    : copy.collapsed.replace("{name}", component.name);
}

export function selectionToggleAnnouncement(
  component: ObjectTreeComponent,
  selected: boolean,
  copy: ObjectTreeCopy,
): string {
  return (selected ? copy.removed : copy.added).replace("{name}", component.name);
}

export function selectionAnnouncement(
  target:
    | { kind: "component"; component: ObjectTreeComponent }
    | { kind: "net"; net: ObjectTreeNet },
  copy: ObjectTreeCopy,
): string {
  if (target.kind === "component") {
    return (target.component.interfaceUnavailable ? copy.selectedUnavailable : copy.selected)
      .replace("{name}", target.component.name)
      .replace("{kind}", componentKindLabel(target.component, copy))
      .replace("{pins}", String(connectedPinCount(target.component)));
  }
  return copy.netSelected.replace("{name}", target.net.name).replace("{value}", target.net.value);
}

export function nextTreeFocusIndex(
  key: string,
  rows: readonly { key: string }[],
  keyboardKey: string,
): number | null {
  const index = key === "root" ? -1 : rows.findIndex((row) => row.key === key);
  const next =
    keyboardKey === "ArrowDown"
      ? Math.min(rows.length - 1, index + 1)
      : keyboardKey === "ArrowUp"
        ? Math.max(-1, index - 1)
        : keyboardKey === "Home"
          ? -1
          : keyboardKey === "End"
            ? rows.length - 1
            : Number.NaN;
  if (!Number.isFinite(next) || next === index) return null;
  return next;
}

export function scrollTopForFocus(index: number, scrollTop: number): number | null {
  const firstVisible = Math.floor(scrollTop / TREE_ROW_HEIGHT);
  const visibleCount = Math.floor(TREE_VIEWPORT_HEIGHT / TREE_ROW_HEIGHT);
  if (index < firstVisible || index >= firstVisible + visibleCount) {
    return Math.max(0, (index - Math.floor(visibleCount / 2)) * TREE_ROW_HEIGHT);
  }
  return null;
}

export function objectTreeRowTabIndex(activeKey: string, key: string): 0 | -1 {
  return activeKey === key ? 0 : -1;
}

export function objectTreeHierarchyPath(hierarchy: readonly string[]): string {
  return hierarchy.join(" / ");
}

export function objectTreeVirtualHeight(rowCount: number): number {
  return rowCount * TREE_ROW_HEIGHT;
}

export function rowSelector(
  key: string,
): { root: true } | { attribute: string; id: string } | null {
  if (key === "root") return { root: true };
  const [kind, id] = key.split(":", 2);
  if (!id) return null;
  const attribute =
    kind === "component"
      ? "data-object-component"
      : kind === "pin"
        ? "data-object-pin"
        : "data-object-net";
  return { attribute, id };
}
