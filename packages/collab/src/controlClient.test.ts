import { describe, expect, it, vi } from "vitest";
import { CollaborationControlClient, CollaborationControlError } from "./controlClient";

describe("CollaborationControlClient", () => {
  it("uses only the Bearer identity and validates room session responses", async () => {
    const fetch = vi.fn(async (_input: URL | RequestInfo, init?: RequestInit) => new Response(
      JSON.stringify({ token: "room-token", role: "editor" }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    ));
    const client = new CollaborationControlClient({
      baseUrl: "https://collab.test",
      identityCredential: async () => "identity-token",
      fetch,
    });
    await expect(client.openSession("room a")).resolves.toEqual({ token: "room-token", role: "editor" });
    expect(fetch).toHaveBeenCalledWith(
      new URL("https://collab.test/v1/rooms/room%20a/session"),
      expect.objectContaining({ headers: { Authorization: "Bearer identity-token" } }),
    );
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
});
