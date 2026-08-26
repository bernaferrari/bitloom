import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { CollaborationServerEnvironment } from "./config";
import { createServerRuntime } from "./runtime";

const ROOM_SECRET = "room-secret-with-at-least-thirty-two-characters";
const IDENTITY_SECRET = "identity-secret-with-at-least-thirty-two-chars";
const ORIGIN = "https://studio.signal-foundry.test";
const directories: string[] = [];
const servers: Array<Awaited<ReturnType<typeof createServerRuntime>>["server"]> = [];

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.destroy()));
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

async function startRuntime(
  directory: string,
  allowGuestIdentity = true,
  authMode: "noop" | "oidc" = "noop",
) {
  const config: CollaborationServerEnvironment = {
    port: 0,
    secret: ROOM_SECRET,
    identitySecret: IDENTITY_SECRET,
    dataDirectory: directory,
    allowedOrigins: [ORIGIN],
    allowGuestIdentity,
    authMode,
    bootstrapRoomId: "room-a",
    bootstrapOwnerUserId: "owner-a",
    ...(authMode === "oidc"
      ? {
          oidcIssuer: "https://issuer.signal-foundry.test",
          oidcAudience: "signal-foundry-collab",
          oidcJwksUrl: "https://issuer.signal-foundry.test/jwks.json",
        }
      : {}),
  };
  const runtime = await createServerRuntime(config);
  servers.push(runtime.server);
  await runtime.server.listen();
  return runtime;
}

function apiUrl(server: Awaited<ReturnType<typeof createServerRuntime>>["server"], path: string) {
  return `http://127.0.0.1:${server.address.port}${path}`;
}

async function post(
  server: Awaited<ReturnType<typeof createServerRuntime>>["server"],
  path: string,
  bearer: string | null,
  body?: Record<string, unknown>,
  origin = ORIGIN,
) {
  return fetch(apiUrl(server, path), {
    method: "POST",
    headers: {
      Origin: origin,
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe("collaboration control plane", () => {
  it("issues origin-bound, rate-limited guest identities only when enabled", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(directory);
    const runtime = await startRuntime(directory);
    const response = await post(runtime.server, "/v1/identity/guest", null, {
      displayName: "  Ada  ",
    });
    expect(response.status).toBe(201);
    const guest = (await response.json()) as {
      credential: string;
      displayName: string;
      expiresAt: number;
      refreshCredential: string;
    };
    expect(guest).toMatchObject({
      displayName: "Ada",
      expiresAt: expect.any(Number),
      refreshCredential: expect.any(String),
    });
    await expect(runtime.identities.verify(guest.credential)).resolves.toMatchObject({
      userId: expect.stringMatching(/^guest-/),
      displayName: "Ada",
    });

    const crossOrigin = await post(
      runtime.server,
      "/v1/identity/guest",
      null,
      { displayName: "Mallory" },
      "https://attacker.invalid",
    );
    expect(crossOrigin.status).toBe(403);
    const noOrigin = await fetch(apiUrl(runtime.server, "/v1/identity/guest"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: "No origin" }),
    });
    expect(noOrigin.status).toBe(401);
    const refreshed = await post(runtime.server, "/v1/identity/guest/refresh", null, {
      refreshCredential: guest.refreshCredential,
    });
    expect(refreshed.status).toBe(200);
    expect(((await refreshed.json()) as { refreshCredential: string }).refreshCredential).not.toBe(
      guest.refreshCredential,
    );
    expect(
      (
        await post(runtime.server, "/v1/identity/guest/refresh", null, {
          refreshCredential: guest.refreshCredential,
        })
      ).status,
    ).toBe(401);

    const rateDirectory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(rateDirectory);
    const rateRuntime = await startRuntime(rateDirectory);
    for (let request = 0; request < 10; request += 1) {
      expect(
        (
          await post(rateRuntime.server, "/v1/identity/guest", null, {
            displayName: `Guest ${request}`,
          })
        ).status,
      ).toBe(201);
    }
    expect(
      (
        await post(rateRuntime.server, "/v1/identity/guest", null, {
          displayName: "Rate limited",
        })
      ).status,
    ).toBe(401);

    const disabledDirectory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(disabledDirectory);
    const disabled = await startRuntime(disabledDirectory, false);
    expect(
      (
        await post(disabled.server, "/v1/identity/guest", null, {
          displayName: "Unavailable",
        })
      ).status,
    ).toBe(401);
  });

  it("creates a server-named room and durable owner membership from signed identity", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(directory);
    const runtime = await startRuntime(directory);
    const identity = runtime.identities.issue("new-owner", "New Owner");
    const response = await post(runtime.server, "/v1/rooms", identity);
    expect(response.status).toBe(201);
    const created = (await response.json()) as { roomId: string; token: string; role: string };
    expect(created).toMatchObject({ role: "owner" });
    expect(created.roomId).toMatch(/^room-/);
    expect(await runtime.memberships.getMembership(created.roomId, "new-owner")).toMatchObject({
      role: "owner",
      revokedAt: null,
    });
    expect(await runtime.access.authenticate(created.token, created.roomId)).toMatchObject({
      userId: "new-owner",
      initializationId: expect.any(String),
    });
    const resumed = await post(runtime.server, `/v1/rooms/${created.roomId}/session`, identity);
    expect(resumed.status).toBe(200);
    const resumedToken = ((await resumed.json()) as { token: string }).token;
    expect(await runtime.access.authenticate(resumedToken, created.roomId)).toMatchObject({
      initializationId: expect.any(String),
    });
  });

  it("uses authenticated identity, one-time invites, and durable membership", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(directory);
    const first = await startRuntime(directory);
    const ownerIdentity = first.identities.issue("owner-a");
    const inviteeIdentity = first.identities.issue("user-b");
    const otherIdentity = first.identities.issue("user-c");

    const inviteResponse = await post(first.server, "/v1/rooms/room-a/invites", ownerIdentity, {
      role: "editor",
      ttlSeconds: 60,
      userId: "attacker-controlled-value-is-ignored",
    });
    expect(inviteResponse.status).toBe(201);
    expect(inviteResponse.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    const invite = (await inviteResponse.json()) as { token: string; inviteId: string };

    const acceptResponse = await post(first.server, "/v1/invites/accept", inviteeIdentity, {
      inviteToken: invite.token,
      userId: "user-c",
    });
    expect(acceptResponse.status).toBe(200);
    expect(await acceptResponse.json()).toMatchObject({ roomId: "room-a", role: "editor" });

    const replay = await post(first.server, "/v1/invites/accept", otherIdentity, {
      inviteToken: invite.token,
    });
    expect(replay.status).toBe(401);
    expect(await replay.json()).toEqual({ error: "request_rejected" });

    await first.server.destroy();
    servers.splice(servers.indexOf(first.server), 1);
    const afterRestart = await startRuntime(directory);
    const durableIdentity = afterRestart.identities.issue("user-b");
    const session = await post(afterRestart.server, "/v1/rooms/room-a/session", durableIdentity);
    expect(session.status).toBe(200);
    expect(((await session.json()) as { token?: string }).token).toBeTypeOf("string");

    const revocableResponse = await post(
      afterRestart.server,
      "/v1/rooms/room-a/invites",
      ownerIdentity,
      {
        role: "viewer",
        ttlSeconds: 60,
      },
    );
    const revocable = (await revocableResponse.json()) as { token: string; inviteId: string };
    const revoke = await post(
      afterRestart.server,
      `/v1/rooms/room-a/invites/${revocable.inviteId}/revoke`,
      ownerIdentity,
    );
    expect(revoke.status).toBe(200);
    const revokedAccept = await post(afterRestart.server, "/v1/invites/accept", otherIdentity, {
      inviteToken: revocable.token,
    });
    expect(revokedAccept.status).toBe(401);

    const leave = await post(afterRestart.server, "/v1/rooms/room-a/leave", durableIdentity);
    expect(leave.status).toBe(200);
    const afterLeave = await post(afterRestart.server, "/v1/rooms/room-a/session", durableIdentity);
    expect(afterLeave.status).toBe(401);
  });

  it("rejects unsigned identity, disallowed origins, and oversized JSON generically", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(directory);
    const runtime = await startRuntime(directory);
    const unsigned = await post(runtime.server, "/v1/rooms/room-a/session", null, {
      userId: "owner-a",
    });
    expect(unsigned.status).toBe(401);
    expect(await unsigned.json()).toEqual({ error: "request_rejected" });

    const wrongCredentialClass = await runtime.access.issueSessionCredential(
      "room-a",
      "owner-a",
      60_000,
    );
    const roomTokenAsIdentity = await post(
      runtime.server,
      "/v1/rooms/room-a/session",
      wrongCredentialClass,
    );
    expect(roomTokenAsIdentity.status).toBe(401);
    expect(await roomTokenAsIdentity.json()).toEqual({ error: "request_rejected" });

    const ownerIdentity = runtime.identities.issue("owner-a");
    const crossOrigin = await post(
      runtime.server,
      "/v1/rooms/room-a/session",
      ownerIdentity,
      undefined,
      "https://attacker.invalid",
    );
    expect(crossOrigin.status).toBe(403);
    expect(crossOrigin.headers.get("access-control-allow-origin")).toBeNull();
    expect(await crossOrigin.json()).toEqual({ error: "request_rejected" });

    const oversized = await post(runtime.server, "/v1/rooms/room-a/invites", ownerIdentity, {
      role: "viewer",
      ttlSeconds: 60,
      padding: "x".repeat(17 * 1024),
    });
    expect(oversized.status).toBe(401);
    expect(await oversized.json()).toEqual({ error: "request_rejected" });
  });

  it("exposes cacheable liveness and readiness probes without an auth token", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-"));
    directories.push(directory);
    const runtime = await startRuntime(directory);
    expect(runtime.identities).toBe(runtime.signedIdentities);
    const health = await fetch(apiUrl(runtime.server, "/healthz"));
    expect(health.status).toBe(200);
    expect(health.headers.get("cache-control")).toBe("no-store");
    expect(await health.json()).toMatchObject({
      status: "ok",
      service: "signal-foundry-collaboration",
      storage: "file",
      oidc: false,
      authMode: "noop",
    });
    const ready = await fetch(apiUrl(runtime.server, "/readyz"));
    expect(ready.status).toBe(200);
    expect(await ready.json()).toMatchObject({ status: "ok" });
    expect((await fetch(apiUrl(runtime.server, "/healthz"), { method: "POST" })).status).toBe(405);
  });

  it("activates the OIDC verifier and reports it in readiness probes", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-control-oidc-"));
    directories.push(directory);
    const runtime = await startRuntime(directory, false, "oidc");
    expect(runtime.identities).not.toBe(runtime.signedIdentities);
    const health = await fetch(apiUrl(runtime.server, "/healthz"));
    expect(health.status).toBe(200);
    expect(await health.json()).toMatchObject({
      status: "ok",
      storage: "file",
      oidc: true,
      authMode: "oidc",
    });
    const ready = await fetch(apiUrl(runtime.server, "/readyz"));
    expect(ready.status).toBe(200);
    expect(await ready.json()).toMatchObject({ oidc: true, authMode: "oidc" });
  });
});
