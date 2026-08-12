import { describe, expect, it, vi } from "vitest";
import { createCircuitDoc, placeComponent } from "@signal-foundry/collab";
import { EditorDocumentSession } from "./session";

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
});
