import { LucideBox, LucideChevronDown, LucideChevronRight, LucideGitBranch, LucideNetwork } from "lucide-solid";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import type { LocaleId } from "../lib/i18n";
import { buildObjectTreeModel, type ObjectTreeComponent, type ObjectTreeNet, type ObjectTreePin } from "./workspace/objectTreeModel";

const TREE_ROW_HEIGHT = 44;
const TREE_VIEWPORT_HEIGHT = 396;
const TREE_OVERSCAN_ROWS = 4;
const TREE_RENDERED_ROW_LIMIT = Math.ceil(TREE_VIEWPORT_HEIGHT / TREE_ROW_HEIGHT) + TREE_OVERSCAN_ROWS * 2;

type ObjectTreeRow =
  | { key: string; kind: "component"; component: ObjectTreeComponent }
  | { key: string; kind: "pin"; component: ObjectTreeComponent; pin: ObjectTreePin }
  | { key: "section:nets"; kind: "section" }
  | { key: string; kind: "net"; net: ObjectTreeNet };

type ObjectTreePanelProps = {
  focusRequest?: number;
  locale: LocaleId;
  hierarchy: readonly string[];
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent?: (componentId: ComponentId) => void;
  onSelectWire: (wireId: string) => void;
};

export function ObjectTreePanel(props: ObjectTreePanelProps) {
  const copy = () => props.locale === "pt-BR" ? {
    objects: "Objetos do circuito", columns: "Componentes, pinos, redes e hierarquia", name: "Nome", kind: "Tipo",
    net: "Rede", value: "Valor", hierarchy: "Hierarquia", module: "Módulo", nets: "Redes", unconnected: "Desconectado",
    input: "entrada", output: "saída", inout: "bidirecional", expand: "Expandir {name}", collapse: "Recolher {name}",
    selected: "Selecionado: {name}, {kind}, {pins} pinos conectados", netSelected: "Rede selecionada: {name}, valor {value}",
    expanded: "{name} expandido, {pins} pinos", collapsed: "{name} recolhido",
    added: "{name} adicionado à seleção", removed: "{name} removido da seleção",
  } : {
    objects: "Circuit objects", columns: "Components, pins, nets, and hierarchy", name: "Name", kind: "Kind",
    net: "Net", value: "Value", hierarchy: "Hierarchy", module: "Module", nets: "Nets", unconnected: "Unconnected",
    input: "input", output: "output", inout: "bidirectional", expand: "Expand {name}", collapse: "Collapse {name}",
    selected: "Selected {name}, {kind}, {pins} connected pins", netSelected: "Selected net {name}, value {value}",
    expanded: "Expanded {name}, {pins} pins", collapsed: "Collapsed {name}",
    added: "Added {name} to selection", removed: "Removed {name} from selection",
  };
  const model = createMemo(() => buildObjectTreeModel(props));
  const [expanded, setExpanded] = createSignal<ReadonlySet<string>>(new Set());
  const [announcement, setAnnouncement] = createSignal("");
  const [activeRow, setActiveRow] = createSignal("root");
  const [scrollTop, setScrollTop] = createSignal(0);
  let section: HTMLElement | undefined;
  let viewport: HTMLDivElement | undefined;
  let consumedFocusRequest = 0;
  let treeOwnsFocus = false;

  const rows = createMemo<ObjectTreeRow[]>(() => {
    const result: ObjectTreeRow[] = [];
    for (const component of model().components) {
      result.push({ key: `component:${component.id}`, kind: "component", component });
      if (expanded().has(component.id)) {
        for (const pin of component.pins) {
          result.push({ key: `pin:${component.id}.${pin.id}`, kind: "pin", component, pin });
        }
      }
    }
    if (model().nets.length) {
      result.push({ key: "section:nets", kind: "section" });
      for (const net of model().nets) result.push({ key: `net:${net.id}`, kind: "net", net });
    }
    return result;
  });
  const visibleRows = createMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop() / TREE_ROW_HEIGHT) - TREE_OVERSCAN_ROWS);
    return rows().slice(start, start + TREE_RENDERED_ROW_LIMIT).map((row, offset) => ({ row, index: start + offset }));
  });

  const rowForKey = (key: string) => {
    if (key === "root") return section?.querySelector<HTMLElement>("[data-object-root]");
    const [kind, id] = key.split(":", 2);
    if (!id) return undefined;
    const attribute = kind === "component" ? "data-object-component"
      : kind === "pin" ? "data-object-pin" : "data-object-net";
    return section?.querySelector<HTMLElement>(`[${attribute}="${id}"]`);
  };

  const focusLogicalRow = (index: number) => {
    const row = rows()[index];
    if (!row) return;
    const firstVisible = Math.floor(scrollTop() / TREE_ROW_HEIGHT);
    const visibleCount = Math.floor(TREE_VIEWPORT_HEIGHT / TREE_ROW_HEIGHT);
    if (index < firstVisible || index >= firstVisible + visibleCount) {
      const nextTop = Math.max(0, (index - Math.floor(visibleCount / 2)) * TREE_ROW_HEIGHT);
      setScrollTop(nextTop);
      if (viewport) viewport.scrollTop = nextTop;
    }
    setActiveRow(row.key);
    rowForKey(row.key)?.focus({ preventScroll: true });
    queueMicrotask(() => rowForKey(row.key)?.focus({ preventScroll: true }));
  };

  createEffect(() => {
    const request = props.focusRequest ?? 0;
    const firstComponent = model().components[0];
    if (!firstComponent || request <= consumedFocusRequest) return;
    const index = rows().findIndex((row) => row.kind === "component" && row.component.id === firstComponent.id);
    if (index < 0) return;
    focusLogicalRow(index);
    consumedFocusRequest = request;
  });

  createEffect(() => {
    model();
    const key = activeRow();
    if (!treeOwnsFocus || section?.contains(document.activeElement)) return;
    rowForKey(key)?.focus({ preventScroll: true });
  });

  createEffect(() => {
    const component = model().components.find((candidate) => props.selectedIds.includes(candidate.id));
    if (component) {
      if (!treeOwnsFocus) setActiveRow(`component:${component.id}`);
      if (props.selectedIds.length > 1) return;
      setAnnouncement(copy().selected
        .replace("{name}", component.name)
        .replace("{kind}", component.hierarchyRef ? copy().module : component.typeId.replace(/^C-/, ""))
        .replace("{pins}", String(component.pins.filter((pin) => pin.netId).length)));
      return;
    }
    const net = model().nets.find((candidate) => props.selectedWireIds.includes(candidate.id));
    if (net) {
      setActiveRow(`net:${net.id}`);
      setAnnouncement(copy().netSelected.replace("{name}", net.name).replace("{value}", net.value));
    }
  });

  const toggle = (id: string) => {
    const component = model().components.find((candidate) => candidate.id === id);
    const restoreFocus = activeRow();
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
        if (component) setAnnouncement(copy().collapsed.replace("{name}", component.name));
      } else {
        next.add(id);
        if (component) setAnnouncement(copy().expanded.replace("{name}", component.name).replace("{pins}", String(component.pins.length)));
      }
      return next;
    });
    if (treeOwnsFocus) rowForKey(restoreFocus)?.focus({ preventScroll: true });
  };
  const moveFocus = (event: KeyboardEvent) => {
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-object-row]");
    const key = current?.dataset.objectKey ?? "root";
    const index = key === "root" ? -1 : rows().findIndex((row) => row.key === key);
    const next = event.key === "ArrowDown" ? Math.min(rows().length - 1, index + 1)
      : event.key === "ArrowUp" ? Math.max(-1, index - 1)
        : event.key === "Home" ? -1 : event.key === "End" ? rows().length - 1 : Number.NaN;
    if (!Number.isFinite(next) || next === index) return false;
    event.preventDefault();
    event.stopPropagation();
    if (next === -1) {
      setActiveRow("root");
      rowForKey("root")?.focus({ preventScroll: true });
    } else focusLogicalRow(next);
    return true;
  };
  const rowTabIndex = (key: string) => activeRow() === key ? 0 : -1;
  const direction = (value: "in" | "out" | "inout") => value === "in" ? copy().input : value === "out" ? copy().output : copy().inout;
  return <section
    ref={section}
    class="cs-object-tree"
    aria-label={copy().objects}
    data-object-tree
    onFocusIn={() => { treeOwnsFocus = true; }}
    onFocusOut={(event) => {
      const next = event.relatedTarget;
      if (next instanceof Node && !section?.contains(next)) treeOwnsFocus = false;
    }}
  >
    <div role="treegrid" aria-label={copy().columns} aria-multiselectable="true">
      <div class="cs-object-tree__header" role="row">
        <span role="columnheader">{copy().name}</span><span role="columnheader">{copy().kind}</span><span role="columnheader">{copy().net}</span><span role="columnheader">{copy().value}</span>
      </div>
      <div class="cs-object-tree__row cs-object-tree__root" role="row" aria-level="1" tabindex={rowTabIndex("root")} data-object-row data-object-key="root" data-object-root onFocus={() => setActiveRow("root")} onKeyDown={moveFocus}>
        <span role="gridcell"><LucideGitBranch size={14} aria-hidden="true" />{model().hierarchy.join(" / ")}</span>
        <span role="gridcell">{copy().hierarchy}</span><span role="gridcell">-</span><span role="gridcell">-</span>
      </div>
      <div
        ref={viewport}
        class="cs-object-tree__viewport"
        style={{ height: `${TREE_VIEWPORT_HEIGHT}px` }}
        onScroll={(event) => {
          setScrollTop(event.currentTarget.scrollTop);
          if (treeOwnsFocus) queueMicrotask(() => rowForKey(activeRow())?.focus({ preventScroll: true }));
        }}
      >
        <div class="cs-object-tree__virtual" style={{ height: `${rows().length * TREE_ROW_HEIGHT}px` }}>
          <For each={visibleRows()}>{({ row, index }) => {
            const position = { transform: `translateY(${index * TREE_ROW_HEIGHT}px)` };
            if (row.kind === "component") {
              const component = row.component;
              const isExpanded = () => expanded().has(component.id);
              const isSelected = () => props.selectedIds.includes(component.id);
              return <div
                class="cs-object-tree__row cs-object-tree__button cs-object-tree__virtual-row"
                classList={{ "is-selected": isSelected() }} style={position}
                role="row" aria-level="2" aria-rowindex={index + 3} aria-expanded={isExpanded()} aria-selected={isSelected()}
                tabindex={rowTabIndex(row.key)} data-object-row data-object-key={row.key} data-object-component={component.id}
                onFocus={() => setActiveRow(row.key)} onClick={() => props.onSelectComponent(component.id)} onDblClick={() => toggle(component.id)}
                onKeyDown={(event) => {
                  if (moveFocus(event)) return;
                  if (event.key === "ArrowRight" && !isExpanded()) toggle(component.id);
                  else if (event.key === "ArrowLeft" && isExpanded()) toggle(component.id);
                  else if (event.key === "Enter" || event.key === " ") {
                    if (event.shiftKey && props.onToggleComponent) {
                      setAnnouncement((isSelected() ? copy().removed : copy().added).replace("{name}", component.name));
                      props.onToggleComponent(component.id);
                    } else props.onSelectComponent(component.id);
                  } else return;
                  event.preventDefault();
                  event.stopPropagation();
                }}
              >
                <span role="gridcell">
                  <button type="button" tabindex={-1} class="cs-object-tree__toggle" aria-label={(isExpanded() ? copy().collapse : copy().expand).replace("{name}", component.name)} onClick={(event) => { event.stopPropagation(); toggle(component.id); }}>
                    <Show when={isExpanded()} fallback={<LucideChevronRight size={14} aria-hidden="true" />}><LucideChevronDown size={14} aria-hidden="true" /></Show>
                  </button>
                  <LucideBox size={14} aria-hidden="true" /><span class="truncate">{component.name}</span>
                </span>
                <span role="gridcell">{component.hierarchyRef ? copy().module : component.typeId.replace(/^C-/, "")}</span>
                <span role="gridcell">{component.pins.filter((pin) => pin.netId).length}</span><span role="gridcell">-</span>
              </div>;
            }
            if (row.kind === "pin") return <div
              class="cs-object-tree__row cs-object-tree__pin cs-object-tree__virtual-row" style={position}
              role="row" aria-level="3" aria-rowindex={index + 3} tabindex={rowTabIndex(row.key)} data-object-row data-object-key={row.key}
              data-object-pin={`${row.component.id}.${row.pin.id}`} onFocus={() => setActiveRow(row.key)} onKeyDown={moveFocus}
            >
              <span role="gridcell">{row.pin.name}</span><span role="gridcell">{direction(row.pin.direction)}</span><span role="gridcell" title={row.pin.netId ?? copy().unconnected}>{row.pin.netId ?? "-"}</span><span role="gridcell" data-logic-value={row.pin.value}>{row.pin.value}</span>
            </div>;
            if (row.kind === "section") return <div class="cs-object-tree__section cs-object-tree__virtual-row" style={position} role="row" aria-level="2" aria-rowindex={index + 3} data-object-row data-object-key={row.key}><span role="gridcell" aria-colspan="4"><LucideNetwork size={13} aria-hidden="true" /> {copy().nets}</span></div>;
            const net = row.net;
            return <div
              class="cs-object-tree__row cs-object-tree__net cs-object-tree__virtual-row" classList={{ "is-selected": props.selectedWireIds.includes(net.id) }} style={position}
              role="row" aria-level="2" aria-rowindex={index + 3} aria-selected={props.selectedWireIds.includes(net.id)} tabindex={rowTabIndex(row.key)}
              data-object-row data-object-key={row.key} data-object-net={net.id} data-object-net-source={net.source} onFocus={() => setActiveRow(row.key)}
              onClick={() => net.source === "wire" && props.onSelectWire(net.id)}
              onKeyDown={(event) => { if (moveFocus(event)) return; if ((event.key === "Enter" || event.key === " ") && net.source === "wire") { event.preventDefault(); event.stopPropagation(); props.onSelectWire(net.id); } }}
            >
              <span role="gridcell" title={net.id}>{net.name}</span><span role="gridcell">{copy().net}</span><span role="gridcell">{net.connectionCount}</span><span role="gridcell" data-logic-value={net.value}>{net.value}</span>
            </div>;
          }}</For>
        </div>
      </div>
    </div>
    <div class="sr-only" aria-live="polite" aria-atomic="true" data-object-tree-announcement>{announcement()}</div>
  </section>;
}
