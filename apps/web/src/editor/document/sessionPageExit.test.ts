import { describe, expect, it, vi } from "vitest";
import { createCircuitDoc, placeComponent, snapshotCircuit } from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import { EditorDocumentSession } from "./session";
import { installDocumentExitCheckpoint } from "./sessionPageExit";

describe("browser exit document checkpoints", () => {
  it("saves live edits synchronously on navigation/reload and removes scoped listeners", async () => {
    const binding = createCircuitDoc("page-exit-checkpoint" as CircuitId, "Exit");
    const snapshots: ReturnType<typeof snapshotCircuit>[] = [];
    const session = new EditorDocumentSession({
      roomId: "page-exit-checkpoint",
      binding,
      getFallbackSnapshot: () => undefined,
      persistProject: (current) => snapshots.push(snapshotCircuit(current)),
      onRevision: vi.fn(),
      onPersisted: vi.fn(),
      onState: vi.fn(),
      onPersistenceError: vi.fn(),
      onBindingReplaced: vi.fn(),
      onSelectionPrune: vi.fn(),
      refresh: vi.fn(),
    });
    session.attach();
    await session.hydrate();
    const browser = new EventTarget();
    const cleanup = installDocumentExitCheckpoint(session, browser);
    placeComponent(binding, "C-INPUT", { x: 0, y: 0 });
    browser.dispatchEvent(new Event("beforeunload"));
    expect(snapshots.at(-1)?.components).toHaveLength(1);
    browser.dispatchEvent(new Event("pagehide"));
    expect(snapshots).toHaveLength(1);
    placeComponent(binding, "C-OUTPUT", { x: 100, y: 0 });
    browser.dispatchEvent(new Event("pagehide"));
    expect(snapshots.at(-1)?.components).toHaveLength(2);
    cleanup();
    placeComponent(binding, "C-NOT", { x: 50, y: 0 });
    browser.dispatchEvent(new Event("beforeunload"));
    browser.dispatchEvent(new Event("pagehide"));
    expect(snapshots).toHaveLength(2);
    session.dispose();
    binding.doc.destroy();
  });
});
