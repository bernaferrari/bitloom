import { describe, expect, it, vi } from "vitest";
import { MemoryMembershipDirectory, RoomAccessService } from "./membership";
import { createCollaborationServer, DEFAULT_MAX_PAYLOAD_BYTES } from "./server";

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
});
