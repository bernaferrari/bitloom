import { describe, expect, it } from "vitest";
import { peerColor, sanitizeAwarenessStates } from "./awarenessPolicy";

const session = {
  roomId: "room-a",
  userId: "user-a",
  displayName: "Ada",
  role: "editor" as const,
  membershipRevision: 1,
  authenticatedAt: 100,
  credentialExpiresAt: 200,
};

describe("awareness policy", () => {
  it("stamps authenticated identity and strips impersonation and unbounded fields", () => {
    const states = new Map([
      [
        7,
        {
          user: { id: "owner", name: "Imposter", role: "owner" },
          cursor: { x: 12, y: Number.POSITIVE_INFINITY },
          selection: ["a", "b"],
          viewport: { x: 1, y: 2, zoom: 99 },
          tool: "wire",
          arbitrary: "not forwarded",
        },
      ],
    ]);
    sanitizeAwarenessStates(states, session, "viewer");
    expect(states.get(7)).toEqual({
      user: { id: "user-a", name: "Ada", role: "viewer", color: peerColor("user-a") },
      cursor: { x: 12, y: 0 },
      selection: ["a", "b"],
      viewport: { x: 1, y: 2, zoom: 8 },
      softLock: null,
      tool: "wire",
      circuit: null,
    });
  });

  it("assigns a stable palette color from authenticated identity", () => {
    expect(peerColor("user-a")).toBe(peerColor("user-a"));
    expect(peerColor("user-a")).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("rejects multi-client and oversized states", () => {
    expect(() =>
      sanitizeAwarenessStates(
        new Map([
          [1, { cursor: null }],
          [2, { cursor: null }],
        ]),
        session,
        "editor",
      ),
    ).toThrow("awareness_client_impersonation");
    expect(() =>
      sanitizeAwarenessStates(new Map([[1, { padding: "x".repeat(9 * 1024) }]]), session, "editor"),
    ).toThrow("awareness_payload_too_large");
  });

  it("allows a known client id to be removed before a replacement is registered", () => {
    const known = new Set([1]);
    const states = new Map<number, Record<string, unknown>>([
      [1, {}],
      [2, { cursor: null }],
    ]);
    sanitizeAwarenessStates(states, session, "editor", known);
    expect(known).toEqual(new Set([2]));
    expect(states.get(1)).toEqual({});
  });
});
