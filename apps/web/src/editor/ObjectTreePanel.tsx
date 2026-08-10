import { LucideBox, LucideChevronDown, LucideChevronRight, LucideGitBranch, LucideNetwork } from "lucide-solid";
import { createMemo, createSignal, For, Show } from "solid-js";
import type { YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import { buildObjectTreeModel } from "./workspace/objectTreeModel";

type ObjectTreePanelProps = {
  hierarchy: readonly string[];
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  selectedIds: readonly string[];
  onSelectComponent: (componentId: ComponentId) => void;
};

export function ObjectTreePanel(props: ObjectTreePanelProps) {
  const model = createMemo(() => buildObjectTreeModel(props));
  const [expanded, setExpanded] = createSignal<ReadonlySet<string>>(new Set());
  const componentIds = () => model().components.map((component) => component.id);
  const toggle = (id: string) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const focusComponent = (id: ComponentId) => {
    const element = Array.from(document.querySelectorAll<HTMLElement>("[data-object-component]"))
      .find((candidate) => candidate.dataset.objectComponent === id);
    element?.focus();
  };
  const onComponentKeyDown = (event: KeyboardEvent, id: ComponentId) => {
    const ids = componentIds();
    const index = ids.indexOf(id);
    if (event.key === "ArrowDown" && index < ids.length - 1) focusComponent(ids[index + 1]!);
    else if (event.key === "ArrowUp" && index > 0) focusComponent(ids[index - 1]!);
    else if (event.key === "Home" && ids.length) focusComponent(ids[0]!);
    else if (event.key === "End" && ids.length) focusComponent(ids[ids.length - 1]!);
    else if (event.key === "ArrowRight" && !expanded().has(id)) toggle(id);
    else if (event.key === "ArrowLeft" && expanded().has(id)) toggle(id);
    else if (event.key === "Enter" || event.key === " ") props.onSelectComponent(id);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section class="cs-object-tree" aria-label="Circuit objects" data-object-tree>
      <div class="cs-object-tree__header" role="row">
        <span>Name</span><span>Kind</span><span>Net</span><span>Value</span>
      </div>
      <div role="treegrid" aria-label="Components, pins, nets, and hierarchy">
        <div class="cs-object-tree__row cs-object-tree__root" role="row" aria-level="1">
          <span role="gridcell"><LucideGitBranch size={14} aria-hidden="true" />{model().hierarchy.join(" / ")}</span>
          <span role="gridcell">Hierarchy</span><span role="gridcell">-</span><span role="gridcell">-</span>
        </div>
        <For each={model().components}>{(component) => {
          const isExpanded = () => expanded().has(component.id);
          const isSelected = () => props.selectedIds.includes(component.id);
          return <>
            <button
              type="button"
              class="cs-object-tree__row cs-object-tree__button"
              classList={{ "is-selected": isSelected() }}
              role="row"
              aria-level="2"
              aria-expanded={isExpanded()}
              aria-selected={isSelected()}
              tabindex={isSelected() || (!props.selectedIds.length && componentIds()[0] === component.id) ? 0 : -1}
              data-object-component={component.id}
              onClick={() => props.onSelectComponent(component.id)}
              onDblClick={() => toggle(component.id)}
              onKeyDown={(event) => onComponentKeyDown(event, component.id)}
            >
              <span role="gridcell">
                <span class="cs-object-tree__toggle" onClick={(event) => { event.stopPropagation(); toggle(component.id); }}>
                  <Show when={isExpanded()} fallback={<LucideChevronRight size={14} aria-hidden="true" />}><LucideChevronDown size={14} aria-hidden="true" /></Show>
                </span>
                <LucideBox size={14} aria-hidden="true" />
                <span class="truncate">{component.name}</span>
              </span>
              <span role="gridcell">{component.hierarchyRef ? "Module" : component.typeId.replace(/^C-/, "")}</span>
              <span role="gridcell">{component.pins.filter((pin) => pin.netId).length}</span>
              <span role="gridcell">-</span>
            </button>
            <Show when={isExpanded()}>
              <For each={component.pins}>{(pin) => (
                <div class="cs-object-tree__row cs-object-tree__pin" role="row" aria-level="3" data-object-pin={`${component.id}.${pin.id}`}>
                  <span role="gridcell">{pin.name}</span><span role="gridcell">{pin.direction}</span><span role="gridcell" title={pin.netId ?? "Unconnected"}>{pin.netId ?? "-"}</span><span role="gridcell" data-logic-value={pin.value}>{pin.value}</span>
                </div>
              )}</For>
            </Show>
          </>;
        }}</For>
        <Show when={model().nets.length}>
          <div class="cs-object-tree__section"><LucideNetwork size={13} aria-hidden="true" /> Nets</div>
          <For each={model().nets}>{(net) => (
            <div class="cs-object-tree__row cs-object-tree__net" role="row" aria-level="2" data-object-net={net.id}>
              <span role="gridcell" title={net.id}>{net.name}</span><span role="gridcell">Net</span><span role="gridcell">{net.connectionCount}</span><span role="gridcell" data-logic-value={net.value}>{net.value}</span>
            </div>
          )}</For>
        </Show>
      </div>
    </section>
  );
}
