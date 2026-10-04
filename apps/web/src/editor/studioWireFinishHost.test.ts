import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCircuitDoc, createUndoStack, listComponents, listWires, placeComponent } from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { createStudioWireFinishAction } from "./studioWireFinishHost";
import { connectionVerdictCopy } from "./studioFinishWire";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchUndoableEditorCommand } from "./document/commands";
import { componentWorldPins } from "./document/componentGeometry";
import { applyStudioKeyboardWire } from "./studioKeyboardWire";

function baseBag(over: Record<string, unknown> = {}): object {
  return {
    localeId: () => "en",
    getBinding: () => undefined,
    getWireOrigin: () => null,
    components: () => [],
    activeLayerId: () => "L0",
    connectionVerdictCopy: () => "verdict-copy",
    orthogonalize: (a: { x: number }, b: { x: number }) => [a, b],
    setWireConnectionPreview: () => {},
    dispatchDocumentCommand: () => null,
    setWireFlash: () => {},
    wireFlashTimerRef: { get: () => 0, set: () => {} },
    clearWireOriginAndGesture: () => {},
    setWireActive: () => {},
    setWireDraft: () => {},
    setWirePreviewPts: () => {},
    setMagnet: () => {},
    track: () => {},
    simRunning: () => false,
    setSimRunning: () => {},
    runSim: () => {},
    activeMission: () => null,
    completedMissions: () => [],
    scopedMissionCheck: () => ({ ok: true }),
    setMissionCheck: () => {},
    recordFailTrace: () => {},
    setMissionCheckGate: () => {},
    setCheckEpoch: (update: (n: number) => number) => update(0),
    patchSession: () => {},
    canAwardMissionClear: () => true,
    effectiveRequirePrediction: () => false,
    getPredictionLocked: () => true,
    bossPhase: () => "living",
    enterBossStaticFinale: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    completeMissionFoundry: () => {},
    setStatus: () => {},
    refresh: () => {},
    ...over,
  };
}

const snap = { compId: "c1", pinId: "a", x: 10, y: 20, dir: "in" as const, width: 1 };

describe("studioWireFinishHost", () => {
  beforeEach(() => {
    vi.stubGlobal("window", globalThis);
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it("returns false without a binding", () => {
    const finish = createStudioWireFinishAction(baseBag());
    expect(finish(snap)).toBe(false);
  });

  it("returns false without an origin even when bound", () => {
    const finish = createStudioWireFinishAction(baseBag({ getBinding: () => ({}) }));
    expect(finish(snap)).toBe(false);
  });

  it("draws from an input back to its source with matching persisted endpoints and one undo", () => {
    const binding = createCircuitDoc("reverse-wire" as CircuitId, "Reverse wire");
    const sourceId = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const targetId = placeComponent(binding, "C-OUTPUT", { x: 180, y: 0 });
    const source = componentWorldPins(listComponents(binding).find((c) => c.id === sourceId)!, {})[0]!;
    const target = componentWorldPins(listComponents(binding).find((c) => c.id === targetId)!, {})[0]!;
    const undo = createUndoStack(binding);
    const commands = createCollabCommandPorts(binding);
    const finish = createStudioWireFinishAction(baseBag({
      getBinding: () => binding,
      getWireOrigin: () => ({ ...target, compId: targetId, pinId: target.id }),
      components: () => listComponents(binding),
      dispatchDocumentCommand: (command: never) => dispatchUndoableEditorCommand(command, commands, undo.undoManager),
    }));
    try {
      expect(finish({ ...source, compId: sourceId, pinId: source.id })).toBe(true);
      const wire = listWires(binding)[0]!;
      expect(wire.start).toEqual({ componentId: sourceId, pinId: source.id, role: "source" });
      expect(wire.end).toEqual({ componentId: targetId, pinId: target.id, role: "target" });
      expect(wire.points.slice(0, 2)).toEqual([source.x, source.y]);
      expect(wire.points.slice(-2)).toEqual([target.x, target.y]);
      dispatchUndoableEditorCommand({ type: "component.move", id: sourceId, position: { x: 40, y: 80 } }, commands, undo.undoManager);
      expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([source.x + 40, source.y + 80]);
      expect(listWires(binding)[0]!.points.slice(-2)).toEqual([target.x, target.y]);
      undo.undo();
      expect(listWires(binding)[0]).toEqual(wire);
      undo.undo();
      expect(listWires(binding)).toHaveLength(0);
      expect(listComponents(binding)).toHaveLength(2);
      undo.redo();
      expect(listWires(binding)[0]).toEqual(wire);
    } finally {
      undo.destroy();
      binding.doc.destroy();
    }
  });

  it("connects an actual RAM data bus from the keyboard without choosing its address or clock pins", () => {
    const binding = createCircuitDoc("keyboard-bus" as CircuitId, "Keyboard bus");
    const sourceId = placeComponent(binding, "C-BUS8-INPUT", { x: 0, y: 0 });
    const ramId = placeComponent(binding, "C-BUS8-RAM16", { x: 180, y: 0 });
    const selected = listComponents(binding);
    const commands = createCollabCommandPorts(binding);
    let origin: Parameters<typeof applyStudioKeyboardWire>[0]["origin"] = null;
    const finish = createStudioWireFinishAction(baseBag({
      getBinding: () => binding,
      getWireOrigin: () => origin,
      components: () => selected,
      dispatchDocumentCommand: (command: never) => dispatchUndoableEditorCommand(command, commands, { stopCapturing() {} }),
      clearWireOriginAndGesture: () => { origin = null; },
    }));
    try {
      applyStudioKeyboardWire({
        locale: "en", selected,
        pins: selected.flatMap((c) => componentWorldPins(c, {}).map((pin) => ({ ...pin, compId: c.id, pinId: pin.id }))),
        originCompId: null, origin,
        connected: () => false,
        setOrigin: (pin) => { origin = pin; },
        setWireActive: () => {}, setWireDraft: () => {},
        finish, setStatus: () => {}, refresh: () => {},
      });
      const wire = listWires(binding)[0]!;
      expect(wire.start).toEqual({ componentId: sourceId, pinId: "y", role: "source" });
      expect(wire.end).toEqual({ componentId: ramId, pinId: "writeData", role: "target" });
      expect(wire.bitWidth).toBe(8);
      expect(origin).toBeNull();
    } finally {
      binding.doc.destroy();
    }
  });

  it.each([
    ["out", "out", 1, 1, "multiple-drivers"],
    ["in", "in", 1, 1, "no-driver"],
    ["in", "out", 1, 8, "width-mismatch"],
  ] as const)("keeps the actual %s-to-%s rejection available for a retry", (from, to, fromWidth, toWidth, code) => {
    const origin = { compId: "a", pinId: "x", x: 0, y: 0, dir: from, width: fromWidth };
    const preview = vi.fn();
    const clear = vi.fn();
    const dispatch = vi.fn();
    const status = vi.fn();
    const finish = createStudioWireFinishAction(baseBag({
      getBinding: () => ({}),
      getWireOrigin: () => origin,
      setWireConnectionPreview: preview,
      clearWireOriginAndGesture: clear,
      dispatchDocumentCommand: dispatch,
      connectionVerdictCopy: (verdict: Parameters<typeof connectionVerdictCopy>[0]) => connectionVerdictCopy(verdict, "en"),
      setStatus: status,
    }));
    expect(finish({ ...snap, dir: to, width: toWidth })).toBe(false);
    expect(preview).toHaveBeenCalledWith(expect.objectContaining({ valid: false, code }));
    if (code === "width-mismatch")
      expect(preview).toHaveBeenCalledWith(expect.objectContaining({ params: { sourceWidth: 8, targetWidth: 1 } }));
    expect(status).toHaveBeenCalledWith(connectionVerdictCopy({ valid: false, width: toWidth, code, params: { sourceWidth: toWidth, targetWidth: fromWidth } }, "en"));
    expect(clear).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("does not celebrate or discard the draft when the document refuses a wire", () => {
    const clear = vi.fn();
    const flash = vi.fn();
    const status = vi.fn();
    const track = vi.fn();
    const finish = createStudioWireFinishAction(baseBag({
      getBinding: () => ({}),
      getWireOrigin: () => ({ ...snap, compId: "a", pinId: "y", x: 0, dir: "out" }),
      dispatchDocumentCommand: () => null,
      clearWireOriginAndGesture: clear,
      setWireFlash: flash,
      setStatus: status,
      track,
    }));
    expect(finish(snap)).toBe(false);
    expect(clear).not.toHaveBeenCalled();
    expect(flash).not.toHaveBeenCalled();
    expect(status).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();
  });
});
