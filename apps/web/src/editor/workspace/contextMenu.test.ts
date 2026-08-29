import { describe, expect, it } from "vitest";
import { resolveContextMenu } from "./contextMenu";

const base = {
  clientX: 900,
  clientY: 700,
  viewportWidth: 1024,
  viewportHeight: 768,
  selectedComponentIds: [] as string[],
  selectedWireIds: [] as string[],
};

describe("resolveContextMenu", () => {
  it("selects a new component and clamps the menu to the viewport", () => {
    expect(resolveContextMenu({ ...base, hitComponentId: "c1" })).toEqual({
      kind: "open",
      position: { x: 776, y: 408 },
      selectedComponentIds: ["c1"],
      selectedWireIds: [],
      clearGroup: true,
    });
  });

  it("selects a wire without disturbing an already selected wire", () => {
    expect(resolveContextMenu({ ...base, hitWireId: "w1", selectedWireIds: ["w1"] })).toMatchObject(
      {
        kind: "open",
        selectedComponentIds: [],
        selectedWireIds: ["w1"],
        clearGroup: false,
      },
    );
  });

  it("dismisses an empty-board context menu without a selection", () => {
    expect(resolveContextMenu(base)).toEqual({ kind: "dismiss" });
  });

  it("keeps an existing selection when opening away from a hit", () => {
    expect(
      resolveContextMenu({ ...base, clientX: -10, clientY: -5, selectedComponentIds: ["c1"] }),
    ).toMatchObject({
      kind: "open",
      position: { x: 8, y: 8 },
      selectedComponentIds: ["c1"],
      clearGroup: false,
    });
  });
});
