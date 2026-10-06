import { describe, expect, it, vi } from "vitest";
import { createStudioRuntime } from "./studioRuntime";
import type { StudioRuntimeOptions } from "./studioRuntime";

function runtimeOptions(overrides: Partial<StudioRuntimeOptions> = {}): StudioRuntimeOptions {
  return {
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
    onUser: vi.fn(),
    onCollaborationState: vi.fn(),
    onRole: vi.fn(),
    onAwarenessChange: vi.fn(),
    ...overrides,
  };
}

describe("studio runtime", () => {
  it("constructs one document/awareness/collaboration bundle and disposes it", () => {
    const onUser = vi.fn();
    const onState = vi.fn();
    const runtime = createStudioRuntime(runtimeOptions({ onUser, onCollaborationState: onState }));
    expect(runtime.binding.doc).toBeDefined();
    expect(runtime.awareness.getLocalState()?.tool).toBe("select");
    expect(onUser).toHaveBeenCalledOnce();
    expect(onState).not.toHaveBeenCalled();
    runtime.dispose();
    runtime.binding.doc.destroy();
  });

  it("follows live local permission changes without replacing the document runtime", () => {
    let role: "owner" | "viewer" | "editor" = "owner";
    const runtime = createStudioRuntime(runtimeOptions({ getLocalRole: () => role }));
    const controller = runtime.collaborationController;
    expect(controller.canMutate()).toBe(true);
    role = "viewer";
    expect(controller.canMutate()).toBe(false);
    role = "editor";
    expect(controller.canMutate()).toBe(true);
    expect(runtime.collaborationController).toBe(controller);
    runtime.dispose();
    runtime.binding.doc.destroy();
  });
});
