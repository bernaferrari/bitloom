import { describe, expect, it, vi } from "vitest";
import { hydrateStudioDocument } from "./studioHydration";

function ports(overrides: Partial<Parameters<typeof hydrateStudioDocument>[0]> = {}) {
  const documentSession = {
    hydrate: vi.fn(async () => true),
    installPersistence: vi.fn(),
  } as unknown as Parameters<typeof hydrateStudioDocument>[0]["documentSession"];
  return {
    documentSession,
    installLocalCollaboration: vi.fn(),
    reconnectCollaboration: vi.fn(async () => undefined),
    hasStoredCollaborationSession: vi.fn(() => true),
    currentRevision: vi.fn(() => 7),
    hydrationState: vi.fn(() => "ready" as const),
    onPersistedRevision: vi.fn(),
    onReconnectFailure: vi.fn(),
    retryPersistence: vi.fn(async () => true),
    ...overrides,
  };
}

describe("studio document hydration", () => {
  it("hydrates before persistence/realtime and reports the durable revision", async () => {
    const actionPorts = ports();
    expect(await hydrateStudioDocument(actionPorts)).toBe(true);
    expect(actionPorts.documentSession.hydrate).toHaveBeenCalledBefore(
      actionPorts.documentSession.installPersistence,
    );
    expect(actionPorts.installLocalCollaboration).toHaveBeenCalledOnce();
    expect(actionPorts.onPersistedRevision).toHaveBeenCalledWith(7);
    expect(actionPorts.retryPersistence).not.toHaveBeenCalled();
  });

  it("retries a ready empty restore and contains reconnect failures", async () => {
    const actionPorts = ports({
      documentSession: {
        hydrate: vi.fn(async () => false),
        installPersistence: vi.fn(),
      } as unknown as Parameters<typeof hydrateStudioDocument>[0]["documentSession"],
      reconnectCollaboration: vi.fn(async () => {
        throw new Error("offline");
      }),
      hydrationState: vi.fn(() => "ready" as const),
    });
    expect(await hydrateStudioDocument(actionPorts)).toBe(false);
    expect(actionPorts.onReconnectFailure).toHaveBeenCalledOnce();
    expect(actionPorts.retryPersistence).toHaveBeenCalledOnce();
    expect(actionPorts.onPersistedRevision).not.toHaveBeenCalled();
  });

  it("does not reconnect or retry when there is no stored room or hydration is still loading", async () => {
    const actionPorts = ports({
      hasStoredCollaborationSession: vi.fn(() => false),
      hydrationState: vi.fn(() => "loading" as const),
      documentSession: {
        hydrate: vi.fn(async () => false),
        installPersistence: vi.fn(),
      } as unknown as Parameters<typeof hydrateStudioDocument>[0]["documentSession"],
    });
    await hydrateStudioDocument(actionPorts);
    expect(actionPorts.reconnectCollaboration).not.toHaveBeenCalled();
    expect(actionPorts.retryPersistence).not.toHaveBeenCalled();
  });

  it("stops installing persistence and realtime after the mount is superseded", async () => {
    let release!: () => void;
    let active = true;
    const actionPorts = ports({
      isActive: () => active,
      documentSession: {
        hydrate: vi.fn(() => new Promise<boolean>((resolve) => (release = () => resolve(true)))),
        installPersistence: vi.fn(),
      } as unknown as Parameters<typeof hydrateStudioDocument>[0]["documentSession"],
    });
    const pending = hydrateStudioDocument(actionPorts);
    active = false;
    release();
    await expect(pending).resolves.toBe(true);
    expect(actionPorts.documentSession.installPersistence).not.toHaveBeenCalled();
    expect(actionPorts.installLocalCollaboration).not.toHaveBeenCalled();
    expect(actionPorts.reconnectCollaboration).not.toHaveBeenCalled();
  });
});
