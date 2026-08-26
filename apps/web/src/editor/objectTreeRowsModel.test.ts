import { describe, expect, it } from "vitest";
import { objectTreeCopy } from "./objectTreePanelModel";
import {
  treeAriaRowIndex,
  treeEmptyCell,
  treeNetSelectable,
  treePinNetCell,
  treePinNetLabel,
  treeRowTranslate,
  treeToggleLabel,
} from "./objectTreeRowsModel";

describe("object tree row leftovers", () => {
  it("keeps virtualize offset, aria index, net selectability, and labels", () => {
    expect(treeRowTranslate(2).transform).toBe("translateY(88px)");
    expect(treeAriaRowIndex(0)).toBe(3);
    expect(treeEmptyCell()).toBe("-");
    expect(treeNetSelectable("wire")).toBe(true);
    expect(treeNetSelectable("pin")).toBe(false);
    const copy = objectTreeCopy("en");
    expect(treeToggleLabel(false, copy, "AND")).toBe("Expand AND");
    expect(treePinNetLabel(undefined, copy.unconnected)).toBe("Unconnected");
    expect(treePinNetCell(undefined)).toBe("-");
  });
});
