import { afterEach, describe, expect, it } from "vitest";
import type { ViewMode } from "../../model/types";
import { editor, loadProject } from "../../state/editor";
import { cancelPlacing, placeHeld, startPlacing } from "./placing";
import { finishPlacement } from "./placementMode";

const before = editor.get();
afterEach(() => {
  editor.set(before);
});
function setup(view: ViewMode, mode: "lesson" | "free" | "workshop") {
  loadProject(
    {
      id: "placement-policy",
      name: "Placement",
      main: "main",
      circuits: { main: { id: "main", name: "Placement", parts: [], wires: [], notes: [] } },
      updatedAt: 0,
      ...(mode === "lesson" ? { levelId: "not" } : mode === "workshop" ? { workshop: true } : {}),
    },
    { fit: false },
  );
  editor.set({ view, placing: { kind: "nand", rot: 0 }, sound: false });
}

describe("placement to wiring transition", () => {
  for (const view of ["2d", "iso", "3d"] as const) {
    it(`${view}: a visible repeat choice keeps placing until cancelled and each drop remains undoable`, () => {
      setup(view, "free");
      editor.set({ placing: { ...editor.get().placing!, repeat: true } });
      const first = placeHeld(10, 4);
      finishPlacement(first);
      const second = placeHeld(18, 4);
      finishPlacement(second);
      expect(editor.get().placing?.repeat).toBe(true);
      expect(editor.get().selection).toEqual([]);
      expect(editor.get().project.circuits.main!.parts).toHaveLength(2);
      expect(editor.get().past).toHaveLength(2);
      cancelPlacing();
      startPlacing({ kind: "and" });
      expect(editor.get().placing?.repeat).toBeFalsy();
      finishPlacement(placeHeld(26, 4));
      expect(editor.get().placing).toBeNull();
    });

    it(`${view}: drops one lesson/free-design part and selects it so the next action can wire its ports`, () => {
      for (const mode of ["lesson", "free"] as const) {
        setup(view, mode);
        const id = placeHeld(10, 4);
        finishPlacement(id);
        expect(editor.get().placing).toBeNull();
        expect(editor.get().selection).toEqual([id]);
        expect(editor.get().project.circuits.main!.parts).toHaveLength(1);
        // A subsequent click cannot accidentally stamp another gate over an input pin.
        expect(placeHeld(14, 8)).toBeNull();
        expect(editor.get().project.circuits.main!.parts).toHaveLength(1);
      }
    });

    it(`${view}: Shift retains multiple placement and Workshop keeps its continuous stamp tool`, () => {
      for (const mode of ["lesson", "free", "workshop"] as const) {
        setup(view, mode);
        const first = placeHeld(10, 4);
        finishPlacement(first, mode !== "workshop");
        const second = placeHeld(14, 8);
        finishPlacement(second, mode !== "workshop");
        expect(editor.get().project.circuits.main!.parts).toHaveLength(2);
        expect(editor.get().placing?.kind).toBe("nand");
        expect(editor.get().selection).toEqual([]);
      }
    });
  }
});
