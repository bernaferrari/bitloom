import { describe, expect, it } from "vitest";
import {
  MORE_MENU_ITEMS,
  commandButtonClass,
  menuLocaleLabel,
  moreMenuFlag,
  moreMenuItemClass,
  selectionToolbarAnchor,
  showAddJunction,
  showDistribute,
  showGroupAlign,
  toolbarVisible,
} from "./editorCommandMenusModel";

describe("editor command menu leftovers", () => {
  it("keeps locale labels, danger class, more-menu flags, and visibility gates", () => {
    expect(menuLocaleLabel("pt-BR", "Copy", "Copiar")).toBe("Copiar");
    expect(commandButtonClass("danger")).toContain("cs-sel-danger");
    expect(moreMenuItemClass("reset")).toContain("text-destructive/90");
    expect(moreMenuFlag("settings", "settings")).toBe("");
    expect(moreMenuFlag("run", "settings")).toBeUndefined();
    expect(MORE_MENU_ITEMS).toHaveLength(13);
    expect(toolbarVisible(true, { left: "0" })).toBe(true);
    expect(showGroupAlign(2)).toBe(true);
    expect(showDistribute(2)).toBe(false);
    expect(showAddJunction(1)).toBe(true);
  });

  it("anchors selection actions away from pins and flips below at the top edge", () => {
    expect(
      selectionToolbarAnchor({
        bounds: { left: 300, top: 180, right: 380, bottom: 240 },
        viewport: { width: 800, height: 600 },
      }),
    ).toEqual({ left: "340px", top: "180px", placement: "above" });
    expect(
      selectionToolbarAnchor({
        bounds: { left: 4, top: 18, right: 44, bottom: 62 },
        viewport: { width: 800, height: 600 },
      }),
    ).toEqual({ left: "190px", top: "62px", placement: "below" });
  });
});
