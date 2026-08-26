import { ObjectTreeGrid } from "./ObjectTreeGrid";
import { createObjectTreeController, type ObjectTreePanelProps } from "./objectTreePanelController";

export type { ObjectTreePanelProps };

export function ObjectTreePanel(props: ObjectTreePanelProps) {
  return <ObjectTreeGrid tree={createObjectTreeController(props)} />;
}
