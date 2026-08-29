import { describe, expect, it, vi } from "vitest";
import { CollaborationControlClient, CollaborationControlError } from "./controlClient";

describe("CollaborationControlClient", () => {
  it("uses only the Bearer identity and validates room session responses", async () => {
    const fetch = vi.fn(
      async (_input: URL | RequestInfo, init?: RequestInit) =>
        new Response(JSON.stringify({ token: "room-token", role: "editor" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    const client = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: async () => "identity-token",
      fetch,
    });
    await expect(client.openSession("room a")).resolves.toEqual({
      token: "room-token",
      role: "editor",
    });
    expect(fetch).toHaveBeenCalledWith(
      new URL("https://collab.test/v1/rooms/room%20a/session"),
      expect.objectContaining({ headers: { Authorization: "Bearer identity-token" } }),
    );
  });

  it("creates a server-named room without sending user identity or room fields", async () => {
    const fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ roomId: "room-generated", token: "room-token", role: "owner" }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        ),
    );
    const client = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: "identity-token",
      fetch,
    });
    await expect(client.createRoom()).resolves.toEqual({
      roomId: "room-generated",
      token: "room-token",
      role: "owner",
    });
    expect(fetch).toHaveBeenCalledWith(new URL("https://collab.test/v1/rooms"), {
      method: "POST",
      headers: { Authorization: "Bearer identity-token" },
    });
  });

  it("surfaces a constant typed rejection without trusting malformed JSON", async () => {
    const denied = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: "identity-token",
      fetch: vi.fn(async () => new Response('{"error":"request_rejected"}', { status: 401 })),
    });
    await expect(denied.openSession("room-a")).rejects.toEqual(new CollaborationControlError(401));

    const malformed = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: "identity-token",
      fetch: vi.fn(async () => new Response('{"token":4,"role":"owner"}', { status: 200 })),
    });
    await expect(malformed.openSession("room-a")).rejects.toMatchObject({ status: 502 });
  });

  it("bootstraps a guest without an authorization header and leaves through authenticated control", async () => {
    const fetch = vi.fn(
      async (_input: URL | RequestInfo, init?: RequestInit) =>
        new Response(
          JSON.stringify(
            init?.headers && "Authorization" in (init.headers as Record<string, string>)
              ? { left: true }
              : {
                  credential: "guest-token",
                  displayName: "Ada",
                  expiresAt: 123,
                  refreshCredential: "refresh-token",
                  refreshExpiresAt: 456,
                },
          ),
          {
            status:
              init?.headers && "Authorization" in (init.headers as Record<string, string>)
                ? 200
                : 201,
            headers: { "Content-Type": "application/json" },
          },
        ),
    );
    await expect(
      CollaborationControlClient.bootstrapGuest("https://collab.test", "Ada", fetch),
    ).resolves.toEqual({
      credential: "guest-token",
      displayName: "Ada",
      expiresAt: 123,
      refreshCredential: "refresh-token",
      refreshExpiresAt: 456,
    });
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: "Ada" }),
    });
    const client = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: "identity-token",
      fetch,
    });
    await expect(client.leaveRoom("room-a")).resolves.toBeUndefined();
    expect(fetch.mock.calls[1]?.[0]).toEqual(new URL("https://collab.test/v1/rooms/room-a/leave"));
    await expect(
      CollaborationControlClient.refreshGuest("https://collab.test", "refresh-token", fetch),
    ).resolves.toMatchObject({ refreshCredential: "refresh-token" });
    await expect(
      CollaborationControlClient.forgetGuest("https://collab.test", "refresh-token", fetch),
    ).resolves.toBeUndefined();
  });
});
