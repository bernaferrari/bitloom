import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addWire,
  createCircuitDoc,
  deleteComponent,
  deleteWire,
  listComponents,
  listWires,
  placeComponent,
  snapshotCircuit,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { EditorDocumentSession, type CircuitSnapshot } from "./session";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function sessionFor(
  binding: CircuitBinding,
  getFallbackSnapshot: () => CircuitSnapshot | undefined,
  persistProject: (active: CircuitBinding) => void,
) {
  return new EditorDocumentSession({
    roomId: String(binding.circuitId),
    binding,
    getFallbackSnapshot,
    persistProject,
    onRevision: vi.fn(),
    onPersisted: vi.fn(),
    onState: vi.fn(),
    onPersistenceError: vi.fn(),
    onBindingReplaced: vi.fn(),
    onSelectionPrune: vi.fn(),
    refresh: vi.fn(),
  });
}

function placeInverter(binding: CircuitBinding) {
  binding.doc.transact(() => {
    const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    const gate = placeComponent(binding, "C-NOT", { x: 80, y: 0 });
    const output = placeComponent(binding, "C-OUTPUT", { x: 160, y: 0 });
    addWire(
      binding,
      [
        { x: 28, y: 14 },
        { x: 80, y: 14 },
      ],
      {
        start: { componentId: input, pinId: "y", role: "source" },
        end: { componentId: gate, pinId: "a", role: "target" },
      },
    );
    addWire(
      binding,
      [
        { x: 120, y: 14 },
        { x: 160, y: 14 },
      ],
      {
        start: { componentId: gate, pinId: "y", role: "source" },
        end: { componentId: output, pinId: "a", role: "target" },
      },
    );
  }, "local");
}

describe("EditorDocumentSession", () => {
  it("tracks document revisions and disposes its observer", () => {
    const binding = createCircuitDoc("session-test" as never, "Session");
    const revisions: number[] = [];
    const refresh = vi.fn();
    const session = new EditorDocumentSession({
      roomId: "session-test",
      binding,
      getFallbackSnapshot: () => undefined,
      persistProject: vi.fn(),
      onRevision: (revision) => revisions.push(revision),
      onPersisted: vi.fn(),
      onState: vi.fn(),
      onPersistenceError: vi.fn(),
      onBindingReplaced: vi.fn(),
      onSelectionPrune: vi.fn(),
      refresh,
    });

    session.attach();
    placeComponent(binding, "C-INPUT", { x: 10, y: 20 });
    expect(revisions).toEqual([1]);
    expect(refresh).not.toHaveBeenCalled();

    session.dispose();
    placeComponent(binding, "C-OUTPUT", { x: 30, y: 20 });
    expect(revisions).toEqual([1]);
  });

  it("rebinds a replacement document and prunes stale selection ids", () => {
    const first = createCircuitDoc("session-test" as never, "Session");
    const second = createCircuitDoc("session-test" as never, "Session");
    const onSelectionPrune = vi.fn();
    const session = new EditorDocumentSession({
      roomId: "session-test",
      binding: first,
      getFallbackSnapshot: () => undefined,
      persistProject: vi.fn(),
      onRevision: vi.fn(),
      onPersisted: vi.fn(),
      onState: vi.fn(),
      onPersistenceError: vi.fn(),
      onBindingReplaced: vi.fn(),
      onSelectionPrune,
      refresh: vi.fn(),
    });
    session.attach();
    const id = placeComponent(second, "C-NOT", { x: 20, y: 20 });
    session.replaceDocument(second.doc);
    expect(session.currentBinding.doc).toBe(second.doc);
    expect(onSelectionPrune).toHaveBeenCalledWith(new Set([id]), new Set());
    session.dispose();
  });

  it("checkpoints a live circuit before a rapid sheet change cancels its 250ms save", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("indexedDB", undefined);
    let fallback: CircuitSnapshot | undefined;
    const persistProject = vi.fn((active: CircuitBinding) => {
      fallback = snapshotCircuit(active);
    });
    const binding = createCircuitDoc("session-checkpoint" as never, "Main");
    const session = sessionFor(binding, () => fallback, persistProject);
    session.attach();
    await session.hydrate();
    session.installPersistence();
    placeInverter(binding);
    const placed = snapshotCircuit(binding);
    await vi.advanceTimersByTimeAsync(184);
    expect(persistProject).not.toHaveBeenCalled();
    session.dispose();
    expect(persistProject).toHaveBeenCalledOnce();
    expect(fallback?.components).toEqual(placed.components);
    expect(fallback?.wires).toEqual(placed.wires);

    const replacement = createCircuitDoc("session-checkpoint" as never, "Main");
    const next = sessionFor(replacement, () => fallback, persistProject);
    next.attach();
    await next.hydrate();
    expect(listComponents(replacement)).toEqual(placed.components);
    expect(listWires(replacement)).toEqual(placed.wires);
    expect(listComponents(replacement)).toHaveLength(3);
    expect(listWires(replacement)).toHaveLength(2);
    next.dispose();
    binding.doc.destroy();
    replacement.doc.destroy();
  });

  it("does not overwrite the saved fallback when disposed during hydration", async () => {
    vi.stubGlobal("indexedDB", undefined);
    const saved = createCircuitDoc("session-checkpoint-loading" as never, "Saved Main");
    placeInverter(saved);
    const fallback = snapshotCircuit(saved);
    const persistProject = vi.fn();
    const binding = createCircuitDoc("session-checkpoint-loading" as never, "Main");
    const session = sessionFor(binding, () => fallback, persistProject);
    session.attach();
    const hydration = session.hydrate();
    session.dispose();
    expect(persistProject).not.toHaveBeenCalled();
    await hydration;
    expect(persistProject).not.toHaveBeenCalled();
    expect(fallback.components).toHaveLength(3);
    expect(fallback.wires).toHaveLength(2);
    saved.doc.destroy();
    binding.doc.destroy();
  });

  it("checkpoints an intentionally emptied sheet instead of resurrecting its fallback", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("indexedDB", undefined);
    const saved = createCircuitDoc("session-checkpoint-empty" as never, "Main");
    placeInverter(saved);
    let fallback: CircuitSnapshot = snapshotCircuit(saved);
    const persistProject = vi.fn((active: CircuitBinding) => {
      fallback = snapshotCircuit(active);
    });
    const binding = createCircuitDoc("session-checkpoint-empty" as never, "Main");
    const session = sessionFor(binding, () => fallback, persistProject);
    session.attach();
    await session.hydrate();
    session.installPersistence();
    expect(listComponents(binding)).toHaveLength(3);
    binding.doc.transact(() => {
      for (const component of listComponents(binding)) deleteComponent(binding, component.id);
      for (const wire of listWires(binding)) deleteWire(binding, wire.id);
    }, "local");
    expect(listComponents(binding)).toEqual([]);
    expect(listWires(binding)).toEqual([]);
    session.dispose();
    expect(persistProject).toHaveBeenCalledOnce();
    expect(fallback.components).toEqual([]);
    expect(fallback.wires).toEqual([]);

    const replacement = createCircuitDoc("session-checkpoint-empty" as never, "Main");
    const next = sessionFor(replacement, () => fallback, persistProject);
    next.attach();
    await next.hydrate();
    expect(listComponents(replacement)).toEqual([]);
    expect(listWires(replacement)).toEqual([]);
    next.dispose();
    saved.doc.destroy();
    binding.doc.destroy();
    replacement.doc.destroy();
  });
});
