import { describe, expect, it, vi } from "vitest";
import { MemoryMembershipDirectory, RoomAccessService } from "./membership";
import { createCollaborationServer, DEFAULT_MAX_PAYLOAD_BYTES } from "./server";
import { MemoryCollaborationUpdateBus } from "./updateBus";

const SECRET = "test-secret-with-at-least-thirty-two-characters";

describe("collaboration server configuration", () => {
  it("sets a conservative websocket payload limit", () => {
    const server = createCollaborationServer({
      access: new RoomAccessService(new MemoryMembershipDirectory(), SECRET),
      documents: { read: vi.fn(async () => null), write: vi.fn(async () => undefined) },
    });
    expect(server.configuration.websocketOptions).toMatchObject({
      maxPayload: DEFAULT_MAX_PAYLOAD_BYTES,
    });
    expect(server.configuration.stopOnSignals).toBe(false);
    expect(server.hocuspocus.configuration).toMatchObject({
      maxUnauthenticatedQueueSize: DEFAULT_MAX_PAYLOAD_BYTES,
      maxUnauthenticatedQueueMessages: 32,
      maxPendingDocuments: 1,
    });
  });

  it("releases the room bus subscription after the final socket disconnects", async () => {
    const directory = new MemoryMembershipDirectory();
    const access = new RoomAccessService(directory, SECRET);
    await directory.setMembership("room-a", "owner-a", "owner");
    const bus = new MemoryCollaborationUpdateBus();
    const server = createCollaborationServer({
      access,
      documents: { read: vi.fn(async () => null), write: vi.fn(async () => undefined) },
      updateBus: bus,
    });
    const token = await access.issueSessionCredential("room-a", "owner-a", 60_000);
    const authenticate = server.hocuspocus.configuration.onAuthenticate!;
    const disconnect = server.hocuspocus.configuration.onDisconnect!;
    const connectionConfig = { isAuthenticated: false, readOnly: false };
    await authenticate({
      token,
      documentName: "room-a",
      socketId: "socket-a",
      connectionConfig,
    } as never);
    await authenticate({
      token,
      documentName: "room-a",
      socketId: "socket-b",
      connectionConfig: { ...connectionConfig },
    } as never);
    expect(bus.activeSubscriptionCount).toBe(1);
    const document = { getConnectionsCount: () => 1 };
    await disconnect({ socketId: "socket-a", document, documentName: "room-a" } as never);
    expect(bus.activeSubscriptionCount).toBe(1);
    await disconnect({ socketId: "socket-b", document, documentName: "room-a" } as never);
    expect(bus.activeSubscriptionCount).toBe(0);
    await server.destroy();
  });
});
