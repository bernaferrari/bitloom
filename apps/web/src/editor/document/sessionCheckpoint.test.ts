import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import {
  addWire,
  createCircuitDoc,
  deleteWire,
  listComponents,
  listWires,
  loadDocFromIdbResult,
  moveComponent,
  placeComponent,
  saveDocToIdbResult,
  snapshotCircuit,
  rebindCircuitDoc,
  type CircuitBinding,
} from "@signal-foundry/collab";
import {
  EditorDocumentSession,
  type CircuitSnapshot,
  type DocumentSessionOptions,
} from "./session";
import { waitForDocumentCheckpoint } from "./teardownPersistence";

const transport = vi.hoisted(() => ({
  stored: new Map<string, Uint8Array>(),
  writeGate: undefined as Promise<void> | undefined,
  writeError: undefined as Error | undefined,
}));

vi.mock("@signal-foundry/collab", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@signal-foundry/collab")>();
  const yjs = await import("yjs");
  const loadDocFromIdbResult = vi.fn(async (roomId: string, document: Y.Doc) => {
    const update = transport.stored.get(roomId);
    if (!update) return { status: "empty" as const };
    yjs.applyUpdate(document, update, "idb");
    return { status: "loaded" as const };
  });
  const saveDocToIdbResult = vi.fn(async (roomId: string, document: Y.Doc) => {
    const update = yjs.encodeStateAsUpdate(document);
    await transport.writeGate;
    if (transport.writeError) return { status: "error" as const, error: transport.writeError };
    transport.stored.set(roomId, update);
    return { status: "saved" as const };
  });
  return {
    ...actual,
    loadDocFromIdbResult,
    saveDocToIdbResult,
    bindIdbPersistence: (
      roomId: string,
      document: Y.Doc,
      onPersisted?: () => void,
      onError?: (error: Error) => void,
    ) =>
      actual.bindDebouncedDocPersistenceResult(
        document,
        () => saveDocToIdbResult(roomId, document),
        (result) => {
          if (result.status === "saved") onPersisted?.();
          else onError?.(result.error);
        },
      ),
  };
});

const bindings: CircuitBinding[] = [];
const sessions: EditorDocumentSession[] = [];
const releaseWrites: Array<() => void> = [];

beforeEach(() => {
  vi.clearAllMocks();
  transport.stored.clear();
  transport.writeGate = undefined;
  transport.writeError = undefined;
});

afterEach(async () => {
  for (const release of releaseWrites.splice(0)) release();
  for (const session of sessions.splice(0)) session.dispose();
  for (const binding of bindings.splice(0)) {
    await waitForDocumentCheckpoint(String(binding.circuitId));
    binding.doc.destroy();
  }
});

function bindingFor(roomId: string, initialize = true) {
  const binding = createCircuitDoc(roomId as never, "Main", { initialize });
  bindings.push(binding);
  return binding;
}

function sessionFor(binding: CircuitBinding, overrides: Partial<DocumentSessionOptions> = {}) {
  const session = new EditorDocumentSession({
    roomId: String(binding.circuitId),
    binding,
    getFallbackSnapshot: () => undefined,
    persistProject: vi.fn(),
    onRevision: vi.fn(),
    onPersisted: vi.fn(),
    onState: vi.fn(),
    onPersistenceError: vi.fn(),
    onBindingReplaced: vi.fn(),
    onSelectionPrune: vi.fn(),
    refresh: vi.fn(),
    ...overrides,
  });
  sessions.push(session);
  session.attach();
  return session;
}

function seedStoredCircuit(roomId: string) {
  const binding = bindingFor(roomId, true);
  const input = placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
  const output = placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
  addWire(
    binding,
    [
      { x: 28, y: 14 },
      { x: 100, y: 14 },
    ],
    {
      start: { componentId: input, pinId: "y", role: "source" },
      end: { componentId: output, pinId: "a", role: "target" },
    },
  );
  transport.stored.set(roomId, Y.encodeStateAsUpdate(binding.doc));
  return snapshotCircuit(binding);
}

function delayDurableWrites() {
  let release!: () => void;
  transport.writeGate = new Promise<void>((resolve) => {
    release = resolve;
  });
  releaseWrites.push(release);
  return release;
}

describe("document session checkpoints", () => {
  it("does not merge the saved circuit into competing higher-client empty root maps", async () => {
    const roomId = "checkpoint-competing-roots";
    const saved = bindingFor(roomId, false);
    saved.doc.clientID = 1;
    rebindCircuitDoc(saved);
    placeComponent(saved, "C-INPUT", { x: 0, y: 0 });
    const expected = listComponents(saved);
    transport.stored.set(roomId, Y.encodeStateAsUpdate(saved.doc));
    const binding = bindingFor(roomId, false);
    binding.doc.clientID = 2;
    rebindCircuitDoc(binding);
    const session = sessionFor(binding);
    await session.hydrate();
    expect(listComponents(binding)).toEqual(expected);
  });
  it("waits for the departing sheet's final write before remounting a nonempty stored circuit", async () => {
    const roomId = "checkpoint-remount-nonempty";
    const original = seedStoredCircuit(roomId);
    const binding = bindingFor(roomId);
    let fallback: CircuitSnapshot = original;
    const persistProject = vi.fn((active: CircuitBinding) => {
      fallback = snapshotCircuit(active);
    });
    const session = sessionFor(binding, { persistProject, getFallbackSnapshot: () => fallback });
    await session.hydrate();
    session.installPersistence();
    expect(listComponents(binding)).toEqual(original.components);
    binding.doc.transact(() => {
      moveComponent(binding, listComponents(binding)[0]!.id, { x: 40, y: 60 });
      deleteWire(binding, listWires(binding)[0]!.id);
      placeComponent(binding, "C-NOT", { x: 200, y: 40 });
    }, "local");
    const modified = snapshotCircuit(binding);
    const release = delayDurableWrites();
    session.dispose();
    binding.doc.destroy();
    expect(persistProject).toHaveBeenCalledWith(binding, true);
    await Promise.resolve();
    expect(saveDocToIdbResult).toHaveBeenCalledOnce();

    const replacement = bindingFor(roomId);
    const next = sessionFor(replacement, { getFallbackSnapshot: () => fallback });
    let ready = false;
    const hydration = next.hydrate().then(() => {
      ready = true;
    });
    await Promise.resolve();
    expect(ready).toBe(false);
    expect(loadDocFromIdbResult).toHaveBeenCalledOnce();
    release();
    await hydration;
    expect(listComponents(replacement)).toEqual(modified.components);
    expect(listWires(replacement)).toEqual([]);
    expect(loadDocFromIdbResult).toHaveBeenCalledTimes(2);

    const durable = bindingFor(roomId);
    const durableSession = sessionFor(durable);
    await durableSession.hydrate();
    expect(listComponents(durable)).toEqual(modified.components);
    expect(listWires(durable)).toEqual([]);
  });

  it("respects an explicitly preferred empty fallback over stale nonempty durable state", async () => {
    const roomId = "checkpoint-preferred-empty";
    seedStoredCircuit(roomId);
    const binding = bindingFor(roomId);
    const session = sessionFor(binding, {
      getFallbackSnapshot: () => ({ components: [], wires: [], junctions: [] }),
      preferFallbackSnapshot: () => true,
    });
    expect(await session.hydrate()).toBe(false);
    expect(loadDocFromIdbResult).toHaveBeenCalledOnce();
    expect(listComponents(binding)).toEqual([]);
    expect(listWires(binding)).toEqual([]);
  });

  it.each(["saved", "error"] as const)(
    "retains the latest Yjs state when the project checkpoint fails and durable transport returns %s",
    async (durableStatus) => {
      const roomId = `checkpoint-project-failure-${durableStatus}`;
      seedStoredCircuit(roomId);
      const binding = bindingFor(roomId);
      const projectError = new Error("Project storage quota exceeded");
      const onPersistenceError = vi.fn();
      const persistProject = vi.fn(() => {
        throw projectError;
      });
      const session = sessionFor(binding, { persistProject, onPersistenceError });
      await session.hydrate();
      placeComponent(binding, "C-NOT", { x: 220, y: 100 });
      const modified = snapshotCircuit(binding);
      if (durableStatus === "error")
        transport.writeError = new Error("Durable storage unavailable");
      session.dispose();
      binding.doc.destroy();
      expect(onPersistenceError).toHaveBeenLastCalledWith(projectError);
      expect(persistProject).toHaveBeenCalledOnce();

      const replacement = bindingFor(roomId);
      const next = sessionFor(replacement);
      await next.hydrate();
      expect(saveDocToIdbResult).toHaveBeenCalledOnce();
      expect(listComponents(replacement)).toEqual(modified.components);
      expect(listWires(replacement)).toEqual(modified.wires);
      expect(listComponents(replacement)).toHaveLength(3);
    },
  );

  it("writes only once when checkpoint and dispose repeat without another edit", async () => {
    const roomId = "checkpoint-unchanged-repeat";
    const binding = bindingFor(roomId);
    const persistProject = vi.fn();
    const session = sessionFor(binding, { persistProject });
    await session.hydrate();
    placeComponent(binding, "C-INPUT", { x: 20, y: 40 });
    session.checkpoint();
    session.checkpoint();
    session.dispose();
    await waitForDocumentCheckpoint(roomId);
    expect(persistProject).toHaveBeenCalledOnce();
    expect(saveDocToIdbResult).toHaveBeenCalledOnce();
    const replacement = bindingFor(roomId);
    await sessionFor(replacement).hydrate();
    expect(listComponents(replacement)).toEqual(snapshotCircuit(binding).components);
  });
});
