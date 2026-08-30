import { describe, expect, it } from "vitest";
import {
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listWires,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { uiText as t } from "../lib/i18n";
import { applyCircuitPointerPlan } from "./circuitCanvasActions";
import { createCollabCommandPorts } from "./document/collabCommandPorts";

function harness() {
  const binding = createCircuitDoc("canvas-actions" as CircuitId, "Canvas");
  const undo = createUndoStack(binding);
  const ports = createCollabCommandPorts(binding);
  const events: string[] = [];
  const selected: Array<string | null> = [];
  const drafts: Array<unknown> = [];
  const refresh = { count: 0 };
  return {
    binding,
    undo,
    ports,
    events,
    selected,
    drafts,
    refresh,
    apply(
      plan: Parameters<typeof applyCircuitPointerPlan>[0]["plan"],
      overrides: Partial<Parameters<typeof applyCircuitPointerPlan>[0]> = {},
    ) {
      applyCircuitPointerPlan({
        plan,
        world: "world" in plan ? plan.world : { x: 0, y: 0 },
        placeType: "C-NOT",
        commandPorts: ports,
        history: { stopCapturing: () => undo.undoManager.stopCapturing() },
        awareness: undefined,
        components: listComponents(binding),
        setSelectedId: (id) => selected.push(id),
        setWireDraft: (pts) => drafts.push(pts),
        setStatus: (status) => events.push(status),
        refresh: () => {
          refresh.count += 1;
        },
        toggleInputDrive: () => events.push("toggle"),
        ...overrides,
      });
    },
    dispose() {
      undo.destroy();
      binding.doc.destroy();
    },
  };
}

describe("circuit canvas pointer commands", () => {
  it("places a component through the typed command port and undoes it in one step", () => {
    const h = harness();
    h.apply({ kind: "place", world: { x: 40, y: 50 } });
    expect(listComponents(h.binding)).toMatchObject([{ typeId: "C-NOT", x: 40, y: 50 }]);
    expect(h.selected).toEqual([listComponents(h.binding)[0]?.id]);
    expect(h.events).toEqual([t("canvas.placedType", "en").replace("{name}", "C-NOT")]);
    expect(h.refresh.count).toBe(1);

    h.undo.undo();
    expect(listComponents(h.binding)).toHaveLength(0);
    h.dispose();
  });

  it("starts and finishes a wire through the typed command port", () => {
    const h = harness();
    h.apply({ kind: "wire-start", world: { x: 0, y: 0 } });
    expect(listWires(h.binding)).toHaveLength(0);
    expect(h.drafts).toEqual([[{ x: 0, y: 0 }]]);

    h.apply({
      kind: "wire-finish",
      points: [
        { x: 0, y: 0 },
        { x: 80, y: 0 },
      ],
    });
    expect(listWires(h.binding)[0]?.points).toEqual([0, 0, 80, 0]);
    expect(h.drafts.at(-1)).toBeNull();
    expect(h.events.at(-1)).toBe(t("canvas.wireAdded", "en"));
    h.dispose();
  });

  it("rejects place and wire mutations for a viewer", () => {
    const h = harness();
    h.apply({ kind: "place", world: { x: 10, y: 10 } }, { canMutate: false });
    h.apply({ kind: "wire-start", world: { x: 0, y: 0 } }, { canMutate: false });
    h.apply(
      {
        kind: "wire-finish",
        points: [
          { x: 0, y: 0 },
          { x: 8, y: 0 },
        ],
      },
      { canMutate: false, commandPorts: null },
    );
    expect(listComponents(h.binding)).toHaveLength(0);
    expect(listWires(h.binding)).toHaveLength(0);
    expect(h.drafts).toEqual([]);
    expect(h.events).toEqual([
      t("banner.viewerStatus", "en"),
      t("banner.viewerStatus", "en"),
      t("banner.viewerStatus", "en"),
    ]);
    h.dispose();
  });
});
