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
    expect(treePinNetLabel(undefined, copy)).toBe("Unconnected");
    expect(treePinNetLabel("w1", copy)).toBe("Connected: w1");
    expect(treePinNetLabel("w1", objectTreeCopy("pt-BR"))).toBe("Conectado: w1");
    expect(treePinNetCell(undefined)).toBe("-");
  });
});
