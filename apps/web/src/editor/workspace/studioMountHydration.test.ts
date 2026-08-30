import { describe, expect, it, vi } from "vitest";
import {
  blankOrFreePlayStatus,
  hydrateAndRestoreStudio,
  resolveMissionSeed,
} from "./studioMountHydration";

describe("studio mount hydration helpers", () => {
  it("maps blank vs free-play status keys", () => {
    expect(blankOrFreePlayStatus("blank", "blank canvas", "free play")).toBe("blank canvas");
    expect(blankOrFreePlayStatus("free", "blank canvas", "free play")).toBe("free play");
  });

  it("prefers a mission-id seed over the capsule default", () => {
    expect(
      resolveMissionSeed({ id: "sf.and", seed: "fallback" }, (id) =>
        id === "sf.and" ? "taught" : undefined,
      ),
    ).toBe("taught");
    expect(resolveMissionSeed({ id: "sf.or", seed: "capsule" }, () => undefined)).toBe("capsule");
  });

  it("does not restore a superseded mount after document hydration resolves", async () => {
    let release!: (loaded: boolean) => void;
    let active = true;
    const listBlueprints = vi.fn(() => []);
    const setBlueprints = vi.fn();
    const p = {
      isActive: () => active,
      document: {
        documentSession: {
          hydrate: () => new Promise<boolean>((resolve) => (release = resolve)),
          installPersistence: vi.fn(),
          currentRevision: 0,
        },
        installLocalCollaboration: vi.fn(),
        reconnectCollaboration: vi.fn(async () => undefined),
        hasStoredCollaborationSession: () => false,
        currentRevision: () => 0,
        hydrationState: () => "ready",
        onPersistedRevision: vi.fn(),
        onReconnectFailure: vi.fn(),
        retryPersistence: vi.fn(async () => true),
      },
      mission: {} as never,
      restore: {} as never,
      listBlueprints,
      setBlueprints,
    } as never;

    const pending = hydrateAndRestoreStudio(p);
    active = false;
    release(false);
    await pending;
    expect(listBlueprints).not.toHaveBeenCalled();
    expect(setBlueprints).not.toHaveBeenCalled();
  });
});
