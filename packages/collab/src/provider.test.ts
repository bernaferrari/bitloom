import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { LocalAwareness } from "./awareness";
import { createLocalCollaborationProvider } from "./provider";

afterEach(() => vi.unstubAllGlobals());

describe("local collaboration provider", () => {
  it("preserves serverless writable operation when BroadcastChannel is absent", () => {
    vi.stubGlobal("BroadcastChannel", undefined);
    const document = new Y.Doc();
    const provider = createLocalCollaborationProvider({
      roomId: "room-a",
      document,
      awareness: new LocalAwareness(1),
    });
    const snapshots: string[] = [];
    provider.subscribe((snapshot) => snapshots.push(snapshot.status));
    provider.connect();
    expect(provider.getSnapshot()).toMatchObject({
      kind: "local",
      status: "connected",
      remoteSynchronized: false,
      writable: true,
      limitation: "device-only",
    });
    document.getMap("circuit").set("name", "offline work");
    expect(document.getMap("circuit").get("name")).toBe("offline work");
    provider.disconnect();
    expect(snapshots).toEqual(["connected", "disconnected"]);
  });
});
