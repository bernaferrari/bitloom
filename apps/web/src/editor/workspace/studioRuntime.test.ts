import { describe, expect, it, vi } from "vitest";
import { createStudioRuntime } from "./studioRuntime";

describe("studio runtime", () => {
  it("constructs one document/awareness/collaboration bundle and disposes it", () => {
    const onUser = vi.fn();
    const onState = vi.fn();
    const runtime = createStudioRuntime({
      circuitId: "main" as never,
      circuitName: "Main",
      roomId: "circuit:main",
      storageKey: "test-room",
      credentialKey: "test-identity",
      getFallbackSnapshot: () => undefined,
      persistProject: vi.fn(),
      onRevision: vi.fn(),
      onPersisted: vi.fn(),
      onHydrationState: vi.fn(),
      onPersistenceError: vi.fn(),
      onBindingReplaced: vi.fn(),
      onSelectionPrune: vi.fn(),
      onRefresh: vi.fn(),
      onUser,
      onCollaborationState: onState,
      onRole: vi.fn(),
      onAwarenessChange: vi.fn(),
    });
    expect(runtime.binding.doc).toBeDefined();
    expect(runtime.awareness.getLocalState()?.tool).toBe("select");
    expect(onUser).toHaveBeenCalledOnce();
    expect(onState).not.toHaveBeenCalled();
    runtime.dispose();
    runtime.binding.doc.destroy();
  });
});
