import { describe, expect, it, beforeAll, vi } from "vitest";
import { createStudioPointerMoveAction } from "./studioPointerMoveHost";
import { applyStudioPointerUp } from "./studioPointerUpHost";
import { createCircuitDoc, createUndoStack, listComponents } from "@signal-foundry/collab";
import { type CircuitId, type ComponentId } from "@signal-foundry/core";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchEditorCommand, dispatchUndoableEditorCommand } from "./document/commands";

beforeAll(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g.requestAnimationFrame = (fn: () => void) => {
    fn();
    return 1;
  };
  g.cancelAnimationFrame = () => {};
});

function pointer(x: number, y: number): PointerEvent {
  return { clientX: x, clientY: y } as PointerEvent;
}

function baseBag(over: Record<string, unknown> = {}): Record<string, unknown> {
  const events: string[] = [];
  const bag: Record<string, unknown> = {
    localeId: () => "en",
    activeMission: () => null,
    snapToGrid: (w: { x: number }) => w,
    setCursorWorld: (world: unknown) => events.push(`cursor:${JSON.stringify(world)}`),
    setLastPointerWorld: () => {},
    setWireHintPosition: () => {},
    setCameraRevision: (update: (n: number) => number) => update(0),
    components: () => [],
    componentSize: () => ({ w: 10, h: 10 }),
    setGuides: () => {},
    dispatchDocumentCommand: (command: { type: string }) => {
      events.push(`cmd:${command.type}`);
      return null;
    },
    dispatchGestureDocumentCommand: () => {},
    validateConnection: () => ({ valid: true }),
    tool: () => "select",
    directWireActive: () => false,
    getWireOrigin: () => null,
    hitTest: () => null,
    setHoverId: () => {},
    connectionVerdictCopy: () => "verdict",
    orthogonalize: (a: { x: number }, b: { x: number }) => [a, b],
    // pointer-up extras
    cursorWorld: () => ({ x: 0, y: 0 }),
    getButtonHeldId: () => null,
    clearButtonHeldId: () => events.push("clear-held"),
    placeGestureState: { lockedUntilUp: true },
    selectedIds: () => [],
    selectedWireIds: () => [],
    finishWireTo: () => false,
    drag: () => null,
    setDrag: (value: unknown) => events.push(value === null ? "drag-clear" : "drag-set"),
    inputDrives: () => ({}) as Record<string, unknown>,
    setInputDrives: () => {},
    simRunning: () => false,
    runSim: () => {},
    setStatus: () => {},
    setSelectedIds: () => {},
    setSelectedWireIds: () => {},
    endGestureUndoCapture: () => events.push("undo-capture"),
    __events: events,
  };
  return Object.assign(bag, over);
}

describe("studioPointerMoveHost", () => {
  function moveBag(over: Record<string, unknown> = {}) {
    return baseBag({
      getRenderer: () => ({
        clientToScreen: (x: number, y: number) => ({ x: x * 2, y: y * 2 }),
        getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
        setCamera: () => {},
      }),
      getBinding: () => ({}),
      getAwareness: () => undefined,
      snapToGrid: (w: { x: number }) => w,
      drag: () => null,
      setCameraRevision: (update: (n: number) => number) => update(0),
      tool: () => "select",
      magnetEnabled: () => false,
      nearestPin: () => null,
      getWireOrigin: () => null,
      setMagnet: () => {},
      setWireConnectionPreview: () => {},
      setWirePreviewPts: () => {},
      hoverRafRef: { get: () => 0, set: () => {} },
      refresh: () => {},
      ...over,
    });
  }

  it("tracks cursor world position for a ready board", () => {
    const bag = moveBag();
    createStudioPointerMoveAction(bag as never)(pointer(3, 4));
    expect((bag.__events as string[]).some((e) => e.startsWith("cursor:"))).toBe(true);
  });

  it("keeps pointer feedback live during a transient document rebind", () => {
    const bag = moveBag({ getBinding: () => undefined });
    createStudioPointerMoveAction(bag as never)(pointer(0, 0));
    expect((bag.__events as string[]).some((event) => event.startsWith("cursor:"))).toBe(true);
    expect((bag.__events as string[]).filter((event) => event.startsWith("cmd:"))).toHaveLength(0);
  });

  it("clears hover state when idle", () => {
    const bag = moveBag();
    createStudioPointerMoveAction(bag as never)(pointer(3, 4));
    expect((bag.__events as string[]).filter((e) => e.startsWith("cmd:")).length).toBe(0);
  });

  it("keeps an Alt-duplicate and its move in one undo item", () => {
    const binding = createCircuitDoc("alt-drag-undo" as CircuitId, "Alt drag undo");
    const undo = createUndoStack(binding);
    const commandPorts = createCollabCommandPorts(binding);
    const history = { stopCapturing: () => undo.undoManager.stopCapturing() };
    const originalId = dispatchUndoableEditorCommand(
      { type: "component.place", typeId: "C-NOT", position: { x: 100, y: 100 } },
      commandPorts,
      history,
    );

    undo.undoManager.stopCapturing();
    const previousCaptureTimeout = undo.undoManager.captureTimeout;
    undo.undoManager.captureTimeout = Number.MAX_SAFE_INTEGER;
    const duplicateId = "alt-drag-copy" as ComponentId;
    dispatchEditorCommand(
      {
        type: "batch",
        commands: [
          {
            type: "component.place",
            typeId: "C-NOT",
            position: { x: 100, y: 100 },
            options: { id: duplicateId },
          },
        ],
      },
      commandPorts,
    );

    const bag = moveBag({
      components: () => listComponents(binding),
      drag: () => ({
        kind: "move",
        ids: [duplicateId],
        origin: { x: 100, y: 100 },
        starts: { [duplicateId]: { x: 100, y: 100 } },
      }),
      dispatchDocumentCommand: (command: never) =>
        dispatchUndoableEditorCommand(command, commandPorts, history),
      dispatchGestureDocumentCommand: (command: never) =>
        dispatchEditorCommand(command, commandPorts),
    });
    createStudioPointerMoveAction(bag as never)(pointer(80, 80));
    undo.undoManager.stopCapturing();
    undo.undoManager.captureTimeout = previousCaptureTimeout;

    expect(listComponents(binding)).toHaveLength(2);
    expect(listComponents(binding).find(({ id }) => id === originalId)).toBeDefined();
    undo.undo();
    expect(listComponents(binding).map(({ id }) => id)).toEqual([originalId]);
    undo.destroy();
  });
});

describe("studioPointerUpHost", () => {
  function upBag(over: Record<string, unknown> = {}) {
    return baseBag({
      getRenderer: () => ({ getCamera: () => ({ zoom: 1 }) }),
      getBinding: () => createCircuitDoc("test"),
      ...over,
    });
  }

  it("clears the place lock and drag on release", () => {
    const bag = upBag();
    applyStudioPointerUp(bag as never);
    expect((bag.placeGestureState as { lockedUntilUp: boolean }).lockedUntilUp).toBe(false);
    expect(bag.__events as string[]).toContain("drag-clear");
  });

  it("releases a held button and drives it low", () => {
    const driven: Record<string, unknown>[] = [];
    const bag = upBag({
      getButtonHeldId: () => "b7",
      setInputDrives: (drives: Record<string, unknown>) => driven.push(drives),
    });
    applyStudioPointerUp(bag as never);
    expect(driven).toEqual([{ b7: "0" }]);
    expect(bag.__events as string[]).toContain("clear-held");
  });

  it("finishes wiring when a distant pin is targeted", () => {
    let finished: unknown = null;
    const bag = upBag({
      tool: () => "wire",
      getWireOrigin: () => ({
        x: 0,
        y: 0,
        compId: "a",
        pinId: "y",
        dir: "out" as const,
        width: 1,
      }),
      cursorWorld: () => ({ x: 500, y: 500 }),
      nearestPin: () => ({ compId: "b", pinId: "a", x: 500, y: 500, dir: "in" as const, width: 1 }),
      finishWireTo: (target: unknown) => {
        finished = target;
        return true;
      },
    });
    applyStudioPointerUp(bag as never);
    expect(finished).toMatchObject({ compId: "b", pinId: "a" });
    expect(bag.__events as string[]).toContain("drag-clear");
  });

  it("captures gesture undo after a move drag", () => {
    const bag = upBag({
      drag: () => ({
        kind: "move",
        ids: ["c1"],
        origin: { x: 5, y: 5 },
        starts: { c1: { x: 5, y: 5 } },
      }),
    });
    applyStudioPointerUp(bag as never);
    expect(bag.__events as string[]).toContain("undo-capture");
  });

  it("uses the same reverse wiring target on release as the magnetic preview", () => {
    const source = { x: 40, y: 0, compId: "source", pinId: "y", dir: "out" as const, width: 1 };
    const nearestPin = vi.fn(() => source);
    const finishWireTo = vi.fn(() => true);
    applyStudioPointerUp(upBag({
      tool: () => "wire",
      getWireOrigin: () => ({ x: 0, y: 0, compId: "target", pinId: "a", dir: "in", width: 1 }),
      cursorWorld: () => ({ x: 40, y: 0 }),
      nearestPin,
      finishWireTo,
    }) as never);
    expect(nearestPin).toHaveBeenCalledWith({ x: 40, y: 0 }, 26, "out");
    expect(finishWireTo).toHaveBeenCalledWith(source);
  });
});
