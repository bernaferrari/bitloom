import { TREE_ROW_HEIGHT, type ObjectTreeCopy } from "./objectTreePanelModel";

export function treeRowTranslate(index: number): { transform: string } {
  return { transform: `translateY(${index * TREE_ROW_HEIGHT}px)` };
}

export function treeAriaRowIndex(index: number): number {
  return index + 3;
}

export function treeEmptyCell(): "-" {
  return "-";
}

export function treeNetSelectable(source: string): boolean {
  return source === "wire";
}

export function treeToggleLabel(expanded: boolean, copy: ObjectTreeCopy, name: string): string {
  return (expanded ? copy.collapse : copy.expand).replace("{name}", name);
}

export function treePinNetLabel(netId: string | null | undefined, copy: ObjectTreeCopy): string {
  return netId ? `${copy.connected}: ${netId}` : copy.unconnected;
}

export function treePinNetCell(netId: string | null | undefined): string {
  return netId ?? treeEmptyCell();
}
