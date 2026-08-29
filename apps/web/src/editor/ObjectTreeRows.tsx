import { For } from "solid-js";
import type { ComponentId } from "@signal-foundry/core";
import type { ObjectTreeCopy, ObjectTreeRow } from "./objectTreePanelModel";
import { ObjectTreeComponentRow } from "./ObjectTreeComponentRow";
import { ObjectTreeNetRow, ObjectTreePinRow, ObjectTreeSectionRow } from "./ObjectTreeLeafRows";

export function ObjectTreeRows(props: {
  visibleRows: readonly { row: ObjectTreeRow; index: number }[];
  expanded: ReadonlySet<string>;
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  copy: ObjectTreeCopy;
  rowTabIndex: (key: string) => number;
  onActiveRow: (key: string) => void;
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent?: ((componentId: ComponentId) => void) | undefined;
  onSelectWire: (wireId: string) => void;
  onToggle: (id: string) => void;
  onMoveFocus: (event: KeyboardEvent) => boolean;
  onAnnounce: (message: string) => void;
}) {
  return (
    <For each={props.visibleRows}>
      {({ row, index }) => {
        if (row.kind === "component")
          return <ObjectTreeComponentRow {...props} row={row} index={index} />;
        if (row.kind === "pin") return <ObjectTreePinRow {...props} row={row} index={index} />;
        if (row.kind === "section")
          return <ObjectTreeSectionRow row={row} index={index} copy={props.copy} />;
        return <ObjectTreeNetRow {...props} row={row} index={index} />;
      }}
    </For>
  );
}
