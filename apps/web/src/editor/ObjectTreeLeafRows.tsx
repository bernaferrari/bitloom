import LucideNetwork from "lucide-solid/icons/network";
import { pinDirectionLabel, type ObjectTreeCopy, type ObjectTreeRow } from "./objectTreePanelModel";
import {
  treeAriaRowIndex,
  treeNetSelectable,
  treePinNetCell,
  treePinNetLabel,
  treeRowTranslate,
} from "./objectTreeRowsModel";

export function ObjectTreePinRow(props: {
  row: Extract<ObjectTreeRow, { kind: "pin" }>;
  index: number;
  copy: ObjectTreeCopy;
  rowTabIndex: (key: string) => number;
  onActiveRow: (key: string) => void;
  onMoveFocus: (event: KeyboardEvent) => boolean;
}) {
  return (
    <div
      class="cs-object-tree__row cs-object-tree__pin cs-object-tree__virtual-row"
      style={{ "--tree-row-transform": treeRowTranslate(props.index).transform }}
      role="row"
      aria-level="3"
      aria-rowindex={treeAriaRowIndex(props.index)}
      tabindex={props.rowTabIndex(props.row.key)}
      data-object-row
      data-object-key={props.row.key}
      data-object-pin={`${props.row.component.id}.${props.row.pin.id}`}
      onFocus={() => props.onActiveRow(props.row.key)}
      onKeyDown={props.onMoveFocus}
    >
      <span role="gridcell">{props.row.pin.name}</span>
      <span role="gridcell">{pinDirectionLabel(props.row.pin.direction, props.copy)}</span>
      <span role="gridcell" title={treePinNetLabel(props.row.pin.netId, props.copy)}>
        {treePinNetCell(props.row.pin.netId)}
      </span>
      <span
        role="gridcell"
        data-logic-value={props.row.pin.value}
        title={props.row.pin.value === "-" ? props.copy.valueUnavailable : undefined}
        aria-label={props.row.pin.value === "-" ? props.copy.valueUnavailable : undefined}
      >
        {props.row.pin.value}
      </span>
    </div>
  );
}

export function ObjectTreeSectionRow(props: {
  row: Extract<ObjectTreeRow, { kind: "section" }>;
  index: number;
  copy: ObjectTreeCopy;
}) {
  return (
    <div
      class="cs-object-tree__section cs-object-tree__virtual-row"
      style={{ "--tree-row-transform": treeRowTranslate(props.index).transform }}
      role="row"
      aria-level="2"
      aria-rowindex={treeAriaRowIndex(props.index)}
      data-object-row
      data-object-key={props.row.key}
    >
      <span role="gridcell" aria-colspan="4">
        <LucideNetwork size={13} aria-hidden="true" /> {props.copy.nets}
      </span>
    </div>
  );
}

export function ObjectTreeNetRow(props: {
  row: Extract<ObjectTreeRow, { kind: "net" }>;
  index: number;
  selectedWireIds: readonly string[];
  copy: ObjectTreeCopy;
  rowTabIndex: (key: string) => number;
  onActiveRow: (key: string) => void;
  onSelectWire: (wireId: string) => void;
  onMoveFocus: (event: KeyboardEvent) => boolean;
}) {
  const net = props.row.net;
  return (
    <div
      class="cs-object-tree__row cs-object-tree__net cs-object-tree__virtual-row"
      classList={{ "is-selected": props.selectedWireIds.includes(net.id) }}
      style={{ "--tree-row-transform": treeRowTranslate(props.index).transform }}
      role="row"
      aria-level="2"
      aria-rowindex={treeAriaRowIndex(props.index)}
      aria-selected={props.selectedWireIds.includes(net.id)}
      tabindex={props.rowTabIndex(props.row.key)}
      data-object-row
      data-object-key={props.row.key}
      data-object-net={net.id}
      data-object-net-source={net.source}
      onFocus={() => props.onActiveRow(props.row.key)}
      onClick={() => treeNetSelectable(net.source) && props.onSelectWire(net.id)}
      onKeyDown={(event) => {
        if (props.onMoveFocus(event)) return;
        if ((event.key === "Enter" || event.key === " ") && treeNetSelectable(net.source)) {
          event.preventDefault();
          event.stopPropagation();
          props.onSelectWire(net.id);
        }
      }}
    >
      <span role="gridcell" title={net.id}>
        {net.name}
      </span>
      <span role="gridcell">{props.copy.net}</span>
      <span role="gridcell">{net.connectionCount}</span>
      <span role="gridcell" data-logic-value={net.value}>
        {net.value}
      </span>
    </div>
  );
}
