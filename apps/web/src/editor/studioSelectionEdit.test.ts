import { describe, expect, it } from "vitest";
import {
  copiedLineCount,
  copiedWiresSuffix,
  cutSelectionPlan,
  deleteCountLabels,
  deleteSelectionPlan,
  duplicatePasteOrigin,
  flatWirePoints,
  groupFieldCommands,
  invertSelectedIds,
  lockSelectionPlan,
  pickByIds,
  replaceTypeCommands,
  sameTypeIds,
  snapComponentCommands,
  styleClipboardFrom,
  stylePasteCommands,
  ungroupCommands,
  unlockedSelectedIds,
} from "./studioSelectionEdit";

describe("studio selection edit leftover", () => {
  it("snaps unlocked off-grid parts and skips locked or already-on-grid", () => {
    expect(
      snapComponentCommands(
        [
          { id: "a", x: 3, y: 7, locked: false },
          { id: "b", x: 8, y: 16, locked: false },
          { id: "c", x: 5, y: 5, locked: true },
        ],
        8,
      ),
    ).toEqual([{ type: "component.move", id: "a", position: { x: 0, y: 8 } }]);
    expect(
      snapComponentCommands(
        [
          { id: "a", x: 3, y: 7 },
          { id: "b", x: 5, y: 5 },
        ],
        8,
        ["b"],
      ),
    ).toEqual([{ type: "component.move", id: "b", position: { x: 8, y: 8 } }]);
  });

  it("copies non-default style and pastes onto unlocked selected parts", () => {
    expect(styleClipboardFrom({ label: "AND", variant: "default" })).toEqual({ label: "AND" });
    expect(styleClipboardFrom({ variant: "wide" })).toEqual({ variant: "wide" });
    expect(
      stylePasteCommands(
        [
          { id: "a", locked: false },
          { id: "b", locked: true },
        ],
        ["a", "b"],
        { label: "X", variant: "wide" },
      ),
    ).toEqual([{ type: "component.update", id: "a", fields: { label: "X", variant: "wide" } }]);
  });

  it("replaces unlocked parts that are not already the target type", () => {
    expect(
      replaceTypeCommands(
        [
          { id: "a", typeId: "C-AND", locked: false },
          { id: "b", typeId: "C-OR", locked: false },
          { id: "c", typeId: "C-AND", locked: true },
        ],
        ["a", "b", "c"],
        "C-OR",
      ),
    ).toEqual([
      { type: "component.update", id: "a", fields: { typeId: "C-OR", variant: "default" } },
    ]);
  });

  it("inverts selection and expands to every part of the selected types", () => {
    expect(invertSelectedIds(["a", "b", "c"], ["b"])).toEqual(["a", "c"]);
    expect(
      sameTypeIds(
        [
          { id: "a", typeId: "C-AND" },
          { id: "b", typeId: "C-OR" },
          { id: "c", typeId: "C-AND" },
        ],
        ["a"],
      ),
    ).toEqual(["a", "c"]);
  });

  it("locks when any selected part is unlocked, otherwise unlocks", () => {
    expect(
      lockSelectionPlan(
        [
          { id: "a", locked: false },
          { id: "b", locked: true },
        ],
        ["a", "b"],
      ),
    ).toEqual({
      locking: true,
      commands: [
        { type: "component.update", id: "a", fields: { locked: true } },
        { type: "component.update", id: "b", fields: { locked: true } },
      ],
    });
    expect(
      lockSelectionPlan(
        [
          { id: "a", locked: true },
          { id: "b", locked: true },
        ],
        ["a", "b"],
      ).locking,
    ).toBe(false);
  });

  it("ungroups selected parts or the active group, skipping locked", () => {
    expect(
      ungroupCommands(
        [
          { id: "a", groupId: "g1", locked: false },
          { id: "b", groupId: "g1", locked: true },
          { id: "c", groupId: "g2", locked: false },
        ],
        ["c"],
        "g1",
      ),
    ).toEqual([
      { type: "component.update", id: "a", fields: { groupId: "" } },
      { type: "component.update", id: "c", fields: { groupId: "" } },
    ]);
  });

  it("deletes unlocked parts and wires attached to their pins", () => {
    const plan = deleteSelectionPlan({
      components: [
        { id: "a", locked: false },
        { id: "b", locked: true },
      ],
      selectedIds: ["a", "b"],
      selectedWireIds: ["w0"],
      wires: [
        { id: "w0", points: [0, 0, 8, 0] },
        { id: "w1", points: [10, 10, 20, 10] },
        { id: "w2", points: [0, 0, 4, 0] },
      ],
      pinPointsFor: (id) => (id === "a" ? [{ x: 10, y: 10 }] : []),
    });
    expect(plan.deleteComponentIds).toEqual(["a"]);
    expect(plan.lockedSkipped).toBe(1);
    expect(plan.deleteWireIds.sort()).toEqual(["w0", "w1"]);
  });

  it("cuts unlocked parts and only wires whose both ends sit on selected pins", () => {
    const plan = cutSelectionPlan({
      components: [
        { id: "a", locked: false },
        { id: "b", locked: true },
      ],
      selectedIds: ["a", "b"],
      wires: [
        { id: "internal", points: [0, 0, 8, 0] },
        { id: "hanging", points: [0, 0, 40, 40] },
      ],
      junctions: [
        { id: "j1", wireIds: ["internal"] },
        { id: "j2", wireIds: ["hanging"] },
      ],
      pinPointsFor: (id) =>
        id === "a"
          ? [
              { x: 0, y: 0 },
              { x: 8, y: 0 },
            ]
          : [],
      attachThreshold: 4.8,
    });
    expect(plan.componentIds).toEqual(["a"]);
    expect(plan.wireIds).toEqual(["internal"]);
    expect(plan.junctionIds).toEqual(["j1"]);
  });

  it("groups unlocked selected ids and pairs flat wire points", () => {
    expect(
      unlockedSelectedIds(
        [
          { id: "a", locked: false },
          { id: "b", locked: true },
          { id: "c", locked: false },
        ],
        ["a", "b", "c"],
      ),
    ).toEqual(["a", "c"]);
    expect(groupFieldCommands(["a", "c"], "g9")).toEqual([
      { type: "component.update", id: "a", fields: { groupId: "g9" } },
      { type: "component.update", id: "c", fields: { groupId: "g9" } },
    ]);
    expect(flatWirePoints([0, 0, 8, 4, 16, 4])).toEqual([
      { x: 0, y: 0 },
      { x: 8, y: 4 },
      { x: 16, y: 4 },
    ]);
  });

  it("offsets a duplicate paste and formats copy/delete labels", () => {
    expect(
      duplicatePasteOrigin({
        positions: [
          { x: 8, y: 16 },
          { x: 24, y: 16 },
        ],
        inPlace: false,
        cascade: 0,
        grid: 8,
      }),
    ).toEqual({ cascade: 1, base: { x: 24, y: 32 } });
    expect(
      duplicatePasteOrigin({
        positions: [{ x: 8, y: 16 }],
        inPlace: true,
        cascade: 3,
        grid: 8,
      }),
    ).toEqual({ cascade: 3, base: { x: 8, y: 16 } });
    expect(copiedWiresSuffix(0)).toBe("");
    expect(copiedWiresSuffix(1)).toBe(" + 1 wire");
    expect(copiedWiresSuffix(2)).toBe(" + 2 wires");
    expect(copiedLineCount("# circuit-studio selection\nC-AND a @0,0 r0")).toBe(1);
    expect(
      deleteCountLabels({ deleteComponentIds: ["a"], deleteWireIds: ["w"], lockedSkipped: 1 }),
    ).toEqual({
      parts: "1 part",
      wires: "1 wire",
      skipped: "1 locked skipped",
    });
    expect(pickByIds([{ id: "a" }, { id: "b" }], ["b"])).toEqual([{ id: "b" }]);
  });
});
