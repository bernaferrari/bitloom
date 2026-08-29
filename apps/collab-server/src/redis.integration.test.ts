import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import type { Server } from "@hocuspocus/server";
import type { CollaborationSession } from "@signal-foundry/collab";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import type { CollaborationServerEnvironment } from "./config";
import { createServerRuntime } from "./runtime";

// CI provides COLLAB_REDIS_TEST_URL; COLLAB_TEST_REDIS_URL is accepted as an alias.
const redisUrl = process.env.COLLAB_REDIS_TEST_URL ?? process.env.COLLAB_TEST_REDIS_URL;

const ROOM_SECRET = "room-secret-with-at-least-thirty-two-characters";
const IDENTITY_SECRET = "identity-secret-with-at-least-thirty-two-chars";
const ORIGIN = "https://studio.signal-foundry.test";
const directories: string[] = [];
const servers: Server<CollaborationSession>[] = [];
const providers: HocuspocusProvider[] = [];
const sockets: HocuspocusProviderWebsocket[] = [];

afterEach(async () => {
  providers.splice(0).forEach((provider) => provider.destroy());
  sockets.splice(0).forEach((socket) => socket.destroy());
  await Promise.all(servers.splice(0).map((server) => server.destroy()));
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

async function startRuntime(directory: string) {
  const config: CollaborationServerEnvironment = {
    port: 0,
    secret: ROOM_SECRET,
    identitySecret: IDENTITY_SECRET,
    dataDirectory: directory,
    allowedOrigins: [ORIGIN],
    allowGuestIdentity: false,
    authMode: "noop",
    bootstrapRoomId: null,
    bootstrapOwnerUserId: null,
    redisUrl: redisUrl!,
    oidcIssuer: null,
    oidcAudience: null,
    oidcJwksUrl: null,
  };
  const runtime = await createServerRuntime(config);
  servers.push(runtime.server);
  await runtime.server.listen();
  return runtime;
}

function createProvider(url: string, roomId: string, token: string, document: Y.Doc) {
  const socket = new HocuspocusProviderWebsocket({
    url,
    WebSocketPolyfill: WebSocket,
    maxAttempts: 1,
    jitter: false,
  });
  sockets.push(socket);
  const provider = new HocuspocusProvider({
    name: roomId,
    document,
    token,
    websocketProvider: socket,
    sessionAwareness: true,
  });
  providers.push(provider);
  provider.attach();
  return provider;
}

function waitForSynced(provider: HocuspocusProvider): Promise<void> {
  if (provider.isSynced) return Promise.resolve();
  const { promise, resolve } = Promise.withResolvers<void>();
  const onSynced = ({ state }: { state: boolean }) => {
    if (!state) return;
    provider.off("synced", onSynced);
    resolve();
  };
  provider.on("synced", onSynced);
  return promise;
}

function waitForMapValue(doc: Y.Doc, key: string, expected: unknown): Promise<void> {
  const map = doc.getMap("circuit");
  if (map.get(key) === expected) return Promise.resolve();
  const { promise, resolve } = Promise.withResolvers<void>();
  const observer = () => {
    if (map.get(key) !== expected) return;
    map.unobserve(observer);
    resolve();
  };
  map.observe(observer);
  return promise;
}

async function post(
  server: Server<CollaborationSession>,
  path: string,
  bearer: string,
  body?: Record<string, unknown>,
) {
  return fetch(`http://127.0.0.1:${server.address.port}${path}`, {
    method: "POST",
    headers: {
      Origin: ORIGIN,
      Authorization: `Bearer ${bearer}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe.skipIf(!redisUrl)("Redis multi-instance consistency", () => {
  it("propagates a document from instance A to instance B through shared Redis", async () => {
    const [directoryA, directoryB] = await Promise.all([
      mkdtemp(join(tmpdir(), "signal-foundry-redis-a-")),
      mkdtemp(join(tmpdir(), "signal-foundry-redis-b-")),
    ]);
    directories.push(directoryA, directoryB);
    const runtimeA = await startRuntime(directoryA);
    const runtimeB = await startRuntime(directoryB);

    const identity = runtimeA.identities.issue("owner-a", "Owner A");
    const created = await post(runtimeA.server, "/v1/rooms", identity);
    expect(created.status).toBe(201);
    const room = (await created.json()) as { roomId: string; token: string };

    const docA = new Y.Doc();
    const providerA = createProvider(
      `ws://127.0.0.1:${runtimeA.server.address.port}`,
      room.roomId,
      room.token,
      docA,
    );
    await waitForSynced(providerA);

    const resumed = await post(runtimeB.server, `/v1/rooms/${room.roomId}/session`, identity);
    expect(resumed.status).toBe(200);
    const sessionB = (await resumed.json()) as { token: string };

    const docB = new Y.Doc();
    const providerB = createProvider(
      `ws://127.0.0.1:${runtimeB.server.address.port}`,
      room.roomId,
      sessionB.token,
      docB,
    );
    await waitForSynced(providerB);

    docA.getMap("circuit").set("from-instance-a", true);
    await waitForMapValue(docB, "from-instance-a", true);
    expect(docB.getMap("circuit").get("from-instance-a")).toBe(true);

    // Durable path: instance B's shared Redis checkpoint eventually carries the update.
    // Real time is required: the server flushes checkpoints on a live debounce while
    // real WebSockets and Redis I/O run, so fake timers cannot drive this condition.
    const durable = await vi.waitFor(
      async () => {
        const stored = await runtimeB.documents.read(room.roomId);
        if (!stored) throw new Error("checkpoint not yet visible through instance B");
        const restored = new Y.Doc();
        Y.applyUpdate(restored, stored);
        if (restored.getMap("circuit").get("from-instance-a") !== true) {
          restored.destroy();
          throw new Error("checkpoint does not yet contain the update from instance A");
        }
        return restored;
      },
      { timeout: 10_000, interval: 100 },
    );
    expect(durable.getMap("circuit").toJSON()).toEqual({ "from-instance-a": true });
    durable.destroy();
  }, 15_000);
});
