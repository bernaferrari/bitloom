import { describe, expect, it } from "vitest";
import {
  buildCircuitScene,
  canvasKeyAction,
  canvasToolTipKey,
  flattenWirePoints,
  hitTestComponent,
  nextInputDrive,
  orthogonalize,
  peerCursorStyle,
  exportDownloadName,
  planPointerDown,
  componentSizeOf,
  demoSeedSpec,
  exportFolderText,
  probeEntries,
  simResultNote,
  versionsAfterCapture,
  applyInputDrives,
  canvasAriaLabel,
  canvasRoomId,
  inputDriveLabel,
  pointerSelectKind,
  shouldSeedDemo,
  versionStorageKey,
} from "./circuitCanvasModel";
import {
  canvasKeyPatch,
  canvasSelectStatus,
  canvasPlaceStatusKey,
  canvasRedoStatusKey,
  canvasUndoStatusKey,
  circuitCanvasDefaults,
  circuitCanvasEmpty,
  persistNamedVersions,
  settleCircuitSim,
} from "./circuitCanvasSession";

describe("circuitCanvasModel", () => {
  it("flattens packed wire points and orthogonalizes L-bends", () => {
    expect(flattenWirePoints([1, 2, 3, 4, 5])).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 4 },
    ]);
    expect(orthogonalize({ x: 0, y: 0 }, { x: 0, y: 10 })).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 10 },
    ]);
    expect(orthogonalize({ x: 0, y: 0 }, { x: 8, y: 6 })).toEqual([
      { x: 0, y: 0 },
      { x: 8, y: 0 },
      { x: 8, y: 6 },
    ]);
  });

  it("hit-tests topmost component and ignores misses", () => {
    const comps = [
      { id: "a", typeId: "C-AND", x: 0, y: 0 },
      { id: "b", typeId: "C-NOT", x: 10, y: 10 },
    ];
    const size = () => ({ width: 20, height: 20 });
    expect(hitTestComponent({ x: 15, y: 15 }, comps, size)).toBe("b");
    expect(hitTestComponent({ x: 5, y: 5 }, comps, size)).toBe("a");
    expect(hitTestComponent({ x: 100, y: 100 }, comps, size)).toBeNull();
  });

  it("builds a scene with place/wire previews", () => {
    const scene = buildCircuitScene({
      gridSize: 10,
      components: [{ id: "c1", typeId: "C-AND", x: 20, y: 30, label: "AND" }],
      wires: [{ id: "w1", points: [0, 0, 10, 0] }],
      selectedId: "c1",
      sizeOf: () => ({ width: 40, height: 28 }),
      tool: "place",
      placeType: "C-NOT",
      cursorWorld: { x: 14, y: 16 },
      wireDraft: null,
    });
    expect(scene.components[0]).toMatchObject({
      id: "c1",
      selected: true,
      label: "AND",
      width: 40,
    });
    expect(scene.wires[0]?.points).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ]);
    expect(scene.preview).toEqual({
      kind: "component",
      typeId: "C-NOT",
      x: 10,
      y: 20,
      width: 40,
      height: 28,
    });
  });

  it("routes pointer and keyboard without Solid", () => {
    expect(planPointerDown("place", { x: 1, y: 2 }, null)).toEqual({
      kind: "place",
      world: { x: 1, y: 2 },
    });
    expect(planPointerDown("wire", { x: 4, y: 5 }, null)).toEqual({
      kind: "wire-start",
      world: { x: 4, y: 5 },
    });
    expect(planPointerDown("wire", { x: 8, y: 6 }, [{ x: 0, y: 0 }])).toEqual({
      kind: "wire-finish",
      points: [
        { x: 0, y: 0 },
        { x: 8, y: 0 },
        { x: 8, y: 6 },
      ],
    });
    expect(planPointerDown("select", { x: 1, y: 1 }, null)).toEqual({ kind: "select" });
    expect(canvasKeyAction({ key: "z", metaKey: true, ctrlKey: false, shiftKey: false })).toBe(
      "undo",
    );
    expect(canvasKeyAction({ key: "z", metaKey: true, ctrlKey: false, shiftKey: true })).toBe(
      "redo",
    );
    expect(
      canvasKeyAction({ key: "Escape", metaKey: false, ctrlKey: false, shiftKey: false }),
    ).toBe("escape");
    expect(canvasKeyAction({ key: "w", metaKey: false, ctrlKey: false, shiftKey: false })).toBe(
      "wire",
    );
    expect(canvasToolTipKey("place")).toBe("canvas.tipPlace");
    expect(nextInputDrive("0")).toBe("1");
    expect(nextInputDrive("1")).toBe("0");
    expect(peerCursorStyle({ x: 0, y: 0, zoom: 2 }, { x: 10, y: 4, color: "#f00" })).toEqual({
      left: "20px",
      top: "8px",
      "border-color": "#f00",
      color: "#f00",
    });
    expect(exportDownloadName("My Board")).toBe("my-board-export.txt");
  });

  it("keeps demo seed, size fallback, sim note, versions, export text, and probe slice", () => {
    const seed = demoSeedSpec();
    expect(seed.components.map((c) => c.typeId)).toEqual(["C-INPUT", "C-NOT", "C-OUTPUT"]);
    expect(seed.wires).toHaveLength(2);
    expect(componentSizeOf("C-AND", () => undefined)).toEqual({ width: 40, height: 28 });
    expect(componentSizeOf("C-AND", () => ({ width: 12, height: 9 }))).toEqual({
      width: 12,
      height: 9,
    });
    expect(simResultNote(true, 4)).toEqual({ key: "canvas.simOscillation", n: "4" });
    expect(simResultNote(false, 2)).toEqual({ key: "canvas.simSettled", n: "2" });
    expect(versionsAfterCapture(["a", "b"], "c", 2)).toEqual(["c", "a"]);
    expect(exportFolderText([{ path: "a.txt", content: "hi" }])).toBe("--- a.txt\nhi");
    expect(probeEntries({ a: "0", b: "1", c: "X" }, 2)).toEqual([
      ["a", "0"],
      ["b", "1"],
    ]);
  });

  it("routes room/seed/select/drive/aria leftovers", () => {
    expect(canvasRoomId("abc")).toBe("circuit:abc");
    expect(shouldSeedDemo(false, 0)).toBe(true);
    expect(shouldSeedDemo(true, 0)).toBe(false);
    expect(shouldSeedDemo(false, 2)).toBe(false);
    expect(pointerSelectKind(null, undefined)).toBe("cleared");
    expect(pointerSelectKind("n1", "C-INPUT")).toBe("toggle-input");
    expect(pointerSelectKind("n1", "C-AND")).toBe("selected");
    expect(versionStorageKey("c1")).toBe("cs.versions.c1");
    expect(canvasAriaLabel("Top")).toBe("Circuit canvas Top");
    expect(inputDriveLabel("abcdefghij", "1")).toEqual({ idSlice: "abcdefgh", val: "1" });
    const set: [string, string][] = [];
    applyInputDrives(
      (id, v) => set.push([id, v]),
      [
        { id: "i1", kind: "INPUT" },
        { id: "g", kind: "AND" },
      ],
      {
        i1: "1",
      },
    );
    expect(set).toEqual([["i1", "1"]]);
  });
});

describe("circuitCanvasSession", () => {
  it("patches keyboard actions and select status", () => {
    expect(canvasKeyPatch("undo")).toEqual({
      preventDefault: true,
      undo: true,
      statusKey: "canvas.undo",
    });
    expect(canvasKeyPatch("redo")).toMatchObject({ redo: true, statusKey: "canvas.redo" });
    expect(canvasKeyPatch("escape")).toMatchObject({
      escape: true,
      tool: "select",
      statusKey: "canvas.selectTool",
    });
    expect(canvasKeyPatch("wire")).toEqual({ preventDefault: false, tool: "wire" });
    expect(canvasKeyPatch(null)).toBeNull();
    expect(canvasSelectStatus("selected", "n1")).toEqual({
      key: "status.selectedName",
      name: "n1",
    });
    expect(canvasSelectStatus("cleared", null)).toEqual({ key: "canvas.selectionCleared" });
  });

  it("persists named versions and settles an empty sim", () => {
    const store: Record<string, string> = {};
    const next = persistNamedVersions(
      {
        setItem: (k, v) => {
          store[k] = v;
        },
      },
      "c1",
      [],
      { name: "Version 1", ts: 1, snapshot: {} } as never,
    );
    expect(next[0]?.name).toBe("Version 1");
    expect(store["cs.versions.c1"]).toContain("Version 1");
    const settled = settleCircuitSim({ components: [], wires: [], drives: {} });
    expect(settled.nodeCount).toBeGreaterThanOrEqual(0);
    expect(settled.note.key).toMatch(/canvas.sim/);
    expect(circuitCanvasDefaults()).toMatchObject({ tool: "select", placeType: "C-AND" });
    expect(circuitCanvasEmpty(0)).toBe(true);
    expect(circuitCanvasEmpty(2)).toBe(false);
    expect(canvasUndoStatusKey()).toBe("canvas.undo");
    expect(canvasRedoStatusKey()).toBe("canvas.redo");
    expect(canvasPlaceStatusKey()).toBe("status.place");
  });
});
