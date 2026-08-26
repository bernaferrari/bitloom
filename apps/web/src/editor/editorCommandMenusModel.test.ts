import { describe, expect, it } from "vitest";
import {
  MORE_MENU_ITEMS,
  commandButtonClass,
  menuLocaleLabel,
  moreMenuFlag,
  moreMenuItemClass,
  showAddJunction,
  showDistribute,
  showGroupAlign,
  toolbarVisible,
} from "./editorCommandMenusModel";

describe("editor command menu leftovers", () => {
  it("keeps locale labels, danger class, more-menu flags, and visibility gates", () => {
    expect(menuLocaleLabel("pt-BR", "Copy", "Copiar")).toBe("Copiar");
    expect(commandButtonClass(true)).toContain("cs-sel-danger");
    expect(moreMenuItemClass("reset")).toContain("text-rose-200/90");
    expect(moreMenuFlag("settings", "settings")).toBe("");
    expect(moreMenuFlag("run", "settings")).toBeUndefined();
    expect(MORE_MENU_ITEMS).toHaveLength(13);
    expect(toolbarVisible(true, { left: "0" })).toBe(true);
    expect(showGroupAlign(2)).toBe(true);
    expect(showDistribute(2)).toBe(false);
    expect(showAddJunction(1)).toBe(true);
  });
});
