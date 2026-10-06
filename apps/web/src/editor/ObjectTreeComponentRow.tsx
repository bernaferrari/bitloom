import LucideBox from "lucide-solid/icons/box";
import LucideChevronDown from "lucide-solid/icons/chevron-down";
import LucideChevronRight from "lucide-solid/icons/chevron-right";
import { Show } from "solid-js";
import type { ComponentId } from "@signal-foundry/core";
import {
  componentKindLabel,
  connectedPinCount,
  selectionToggleAnnouncement,
  type ObjectTreeCopy,
  type ObjectTreeRow,
} from "./objectTreePanelModel";
import {
  treeAriaRowIndex,
  treeEmptyCell,
  treeRowTranslate,
  treeToggleLabel,
} from "./objectTreeRowsModel";

export function ObjectTreeComponentRow(props: {
  row: Extract<ObjectTreeRow, { kind: "component" }>;
  index: number;
  expanded: ReadonlySet<string>;
  selectedIds: readonly string[];
  copy: ObjectTreeCopy;
  rowTabIndex: (key: string) => number;
  onActiveRow: (key: string) => void;
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent?: ((componentId: ComponentId) => void) | undefined;
  onToggle: (id: string) => void;
  onMoveFocus: (event: KeyboardEvent) => boolean;
  onAnnounce: (message: string) => void;
}) {
  const component = props.row.component;
  const isExpanded = () => props.expanded.has(component.id);
  const isSelected = () => props.selectedIds.includes(component.id);
  return (
    <div
      class="cs-object-tree__row cs-object-tree__button cs-object-tree__virtual-row"
      classList={{ "is-selected": isSelected() }}
      style={{ "--tree-row-transform": treeRowTranslate(props.index).transform }}
      role="row"
      aria-level="2"
      aria-rowindex={treeAriaRowIndex(props.index)}
      aria-expanded={isExpanded()}
      aria-selected={isSelected()}
      tabindex={props.rowTabIndex(props.row.key)}
      data-object-row
      data-object-key={props.row.key}
      data-object-component={component.id}
      onFocus={() => props.onActiveRow(props.row.key)}
      onClick={() => props.onSelectComponent(component.id)}
      onDblClick={() => props.onToggle(component.id)}
      onKeyDown={(event) => {
        if (props.onMoveFocus(event)) return;
        if (event.key === "ArrowRight" && !isExpanded()) props.onToggle(component.id);
        else if (event.key === "ArrowLeft" && isExpanded()) props.onToggle(component.id);
        else if (event.key === "Enter" || event.key === " ") {
          if (event.shiftKey && props.onToggleComponent) {
            props.onAnnounce(selectionToggleAnnouncement(component, isSelected(), props.copy));
            props.onToggleComponent(component.id);
          } else props.onSelectComponent(component.id);
        } else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <span role="gridcell">
        <button
          type="button"
          tabindex={-1}
          class="cs-object-tree__toggle"
          aria-label={treeToggleLabel(isExpanded(), props.copy, component.name)}
          onClick={(event) => {
            event.stopPropagation();
            props.onToggle(component.id);
          }}
        >
          <Show when={isExpanded()} fallback={<LucideChevronRight size={14} aria-hidden="true" />}>
            <LucideChevronDown size={14} aria-hidden="true" />
          </Show>
        </button>
        <LucideBox size={14} aria-hidden="true" />
        <span class="truncate">{component.name}</span>
      </span>
      <span role="gridcell">{componentKindLabel(component, props.copy)}</span>
      <span
        role="gridcell"
        title={component.interfaceUnavailable ? props.copy.interfaceUnavailable : undefined}
        aria-label={component.interfaceUnavailable ? props.copy.interfaceUnavailable : undefined}
      >
        {component.interfaceUnavailable ? "-" : connectedPinCount(component)}
      </span>
      <span role="gridcell">{treeEmptyCell()}</span>
    </div>
  );
}
