import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import {
  createRemoteCollaborationProvider,
  LocalAwareness,
  markCollaborationRoom,
} from "@signal-foundry/collab";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { MemoryMembershipDirectory, RoomAccessService } from "./membership";
import { createCollaborationServer } from "./server";
import { FileDocumentStore } from "./documentStore";
import { MemoryCollaborationUpdateBus } from "./updateBus";

const SECRET = "test-secret-with-at-least-thirty-two-characters";
const servers: Array<ReturnType<typeof createCollaborationServer>> = [];
const providers: HocuspocusProvider[] = [];
const sockets: HocuspocusProviderWebsocket[] = [];
const remoteProviders: Array<ReturnType<typeof createRemoteCollaborationProvider>> = [];
const directories: string[] = [];

afterEach(async () => {
  providers.splice(0).forEach((provider) => provider.destroy());
  sockets.splice(0).forEach((socket) => socket.destroy());
  remoteProviders.splice(0).forEach((provider) => provider.destroy());
  await Promise.all(servers.splice(0).map((server) => server.destroy()));
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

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

function waitForMapValue(doc: Y.Doc, key: string, expected: unknown): Promise<void> {
  const map = doc.getMap("circuit");
  if (map.get(key) === expected) return Promise.resolve();
  return new Promise((resolve) => {
    const observer = () => {
      if (map.get(key) !== expected) return;
      map.unobserve(observer);
      resolve();
    };
    map.observe(observer);
  });
}

function waitForSynced(provider: HocuspocusProvider): Promise<void> {
  if (provider.isSynced) return Promise.resolve();
  return new Promise((resolve) => {
    const onSynced = ({ state }: { state: boolean }) => {
      if (!state) return;
      provider.off("synced", onSynced);
      resolve();
    };
    provider.on("synced", onSynced);
  });
}

function waitForRemoteSynced(
  provider: ReturnType<typeof createRemoteCollaborationProvider>,
): Promise<void> {
  return new Promise((resolve) => {
    let unsubscribe: (() => void) | undefined;
    const check = (snapshot: ReturnType<typeof provider.getSnapshot>) => {
      if (!snapshot.remoteSynchronized) return;
      unsubscribe?.();
      resolve();
    };
    unsubscribe = provider.subscribe(check);
    check(provider.getSnapshot());
  });
}

function waitForRemoteWritable(
  provider: ReturnType<typeof createRemoteCollaborationProvider>,
): Promise<void> {
  return new Promise((resolve) => {
    let unsubscribe: (() => void) | undefined;
    const check = (snapshot: ReturnType<typeof provider.getSnapshot>) => {
      if (!snapshot.remoteSynchronized || !snapshot.writable) return;
      unsubscribe?.();
      resolve();
    };
    unsubscribe = provider.subscribe(check);
    check(provider.getSnapshot());
  });
}

function waitForSocketStatus(
  socket: HocuspocusProviderWebsocket,
  expected: "connected" | "disconnected",
): Promise<void> {
  if (socket.status === expected) return Promise.resolve();
  return new Promise((resolve) => {
    const onStatus = ({ status }: { status: string }) => {
      if (status !== expected) return;
      socket.off("status", onStatus);
      resolve();
    };
    socket.on("status", onStatus);
  });
}

describe("raw Hocuspocus authorization", () => {
  it("propagates an authorized update between two server instances", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-multi", "user-a", "editor");
    const bus = new MemoryCollaborationUpdateBus();
    const serverA = createCollaborationServer({
      access: new RoomAccessService(directory, SECRET),
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
      updateBus: bus,
    });
    const serverB = createCollaborationServer({
      access: new RoomAccessService(directory, SECRET),
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
      updateBus: bus,
    });
    servers.push(serverA, serverB);
    await Promise.all([serverA.listen(), serverB.listen()]);
    const token = await new RoomAccessService(directory, SECRET).issueSessionCredential(
      "room-multi",
      "user-a",
      60_000,
    );
    const docA = new Y.Doc();
    const docB = new Y.Doc();
    const providerA = createProvider(
      `ws://127.0.0.1:${serverA.address.port}`,
      "room-multi",
      token,
      docA,
    );
    const providerB = createProvider(
      `ws://127.0.0.1:${serverB.address.port}`,
      "room-multi",
      token,
      docB,
    );
    await Promise.all([waitForSynced(providerA), waitForSynced(providerB)]);
    docA.getMap("circuit").set("from-instance-a", true);
    await waitForMapValue(serverB.hocuspocus.documents.get("room-multi")!, "from-instance-a", true);
    await waitForMapValue(docB, "from-instance-a", true);
    expect(docB.getMap("circuit").get("from-instance-a")).toBe(true);
  }, 15_000);

  it("applies a live editor-to-viewer demotion to the same incoming update", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    const access = new RoomAccessService(directory, SECRET);
    let rejected!: () => void;
    const rejectedMessage = new Promise<void>((resolve) => {
      rejected = resolve;
    });
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
      onAuthorizationChanged(session) {
        if (session.userId === "user-a") rejected();
      },
    });
    servers.push(server);
    await server.listen();
    const token = await access.issueSessionCredential("room-a", "user-a", 60_000);
    const editorDocument = new Y.Doc();
    const provider = createProvider(
      `ws://127.0.0.1:${server.address.port}`,
      "room-a",
      token,
      editorDocument,
    );
    await waitForSynced(provider);

    await directory.setMembership("room-a", "user-a", "viewer");
    editorDocument.getMap("circuit").set("forbidden", true);
    await rejectedMessage;

    const authoritative = server.hocuspocus.documents.get("room-a");
    expect(authoritative?.getMap("circuit").has("forbidden")).toBe(false);
  });

  it("uses server scope to roll back a stale-role viewer after a local mutation", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "viewer-a", "viewer");
    const access = new RoomAccessService(directory, SECRET);
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    const token = await access.issueSessionCredential("room-a", "viewer-a", 60_000);
    let replaced = new Y.Doc();
    const remote = createRemoteCollaborationProvider({
      roomId: "room-a",
      url: `ws://127.0.0.1:${server.address.port}`,
      token,
      document: new Y.Doc(),
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "join-room" },
      WebSocketPolyfill: WebSocket,
      onDocumentReplaced(document) {
        replaced = document;
      },
    });
    remoteProviders.push(remote);
    await new Promise<void>((resolve) => {
      if (remote.getSnapshot().remoteSynchronized) return resolve();
      remote.subscribe((snapshot) => {
        if (snapshot.remoteSynchronized) resolve();
      });
    });
    expect(remote.awareness.getStates().size).toBe(1);
    const beforeMutation = remote.document;
    beforeMutation.getMap("circuit").set("forbidden", true);
    expect(remote.document).toBe(replaced);
    expect(remote.document).not.toBe(beforeMutation);
    expect(remote.document.getMap("circuit").has("forbidden")).toBe(false);
  });

  it("resyncs a clean authoritative document after live editor demotion", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    const access = new RoomAccessService(directory, SECRET);
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    let demotionStarted = false;
    let rolledBack!: () => void;
    const rollback = new Promise<void>((resolve) => {
      rolledBack = resolve;
    });
    const remote = createRemoteCollaborationProvider({
      roomId: "room-a",
      url: `ws://127.0.0.1:${server.address.port}`,
      token: await access.issueSessionCredential("room-a", "user-a", 60_000),
      document: new Y.Doc(),
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "create-room" },
      WebSocketPolyfill: WebSocket,
      onDocumentReplaced(document) {
        if (demotionStarted && !document.getMap("circuit").has("forbidden")) rolledBack();
      },
    });
    remoteProviders.push(remote);
    await waitForRemoteWritable(remote);
    await directory.setMembership("room-a", "user-a", "viewer");
    demotionStarted = true;
    remote.document.getMap("circuit").set("forbidden", true);
    await rollback;
    expect(remote.getSnapshot()).toMatchObject({ writable: false, remoteSynchronized: true });
    expect(remote.document.getMap("circuit").has("forbidden")).toBe(false);
    expect(server.hocuspocus.documents.get("room-a")?.getMap("circuit").has("forbidden")).toBe(
      false,
    );
  }, 15_000);

  it("stamps awareness with authenticated identity and current role", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    await directory.setMembership("room-a", "user-b", "viewer");
    const access = new RoomAccessService(directory, SECRET);
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    const url = `ws://127.0.0.1:${server.address.port}`;
    const providerA = createProvider(
      url,
      "room-a",
      await access.issueSessionCredential("room-a", "user-a", 60_000, "Ada"),
      new Y.Doc(),
    );
    const providerB = createProvider(
      url,
      "room-a",
      await access.issueSessionCredential("room-a", "user-b", 60_000, "Ben"),
      new Y.Doc(),
    );
    await Promise.all([waitForSynced(providerA), waitForSynced(providerB)]);
    const stamped = new Promise<Record<string, unknown>>((resolve) => {
      const onChange = () => {
        for (const state of providerB.awareness?.getStates().values() ?? []) {
          const user = state.user as Record<string, unknown> | undefined;
          if (user?.id === "user-a") {
            providerB.awareness?.off("change", onChange);
            resolve(state);
          }
        }
      };
      providerB.awareness?.on("change", onChange);
    });
    providerA.awareness?.setLocalState({
      user: { id: "owner-a", name: "Imposter", role: "owner" },
      cursor: { x: 3, y: 4 },
      arbitrary: "removed",
    });
    expect(await stamped).toEqual({
      user: { id: "user-a", name: "Ada", role: "editor", color: "#2563eb" },
      cursor: { x: 3, y: 4 },
      selection: [],
      viewport: null,
      softLock: null,
      tool: null,
      circuit: null,
    });
  });
});

describe("remote convergence and durability", () => {
  it("allows exactly one simultaneous creator to seed a reserved room", async () => {
    const directory = new MemoryMembershipDirectory();
    const access = new RoomAccessService(directory, SECRET);
    const room = await access.createRoom("creator");
    const token = await access.issueSessionCredential(
      room.roomId,
      "creator",
      60_000,
      "Creator",
      room.initializationId,
    );
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    const url = `ws://127.0.0.1:${server.address.port}`;
    const firstDocument = new Y.Doc();
    firstDocument.getMap("circuit").set("first", true);
    const secondDocument = new Y.Doc();
    secondDocument.getMap("circuit").set("second", true);
    const first = createRemoteCollaborationProvider({
      roomId: room.roomId,
      url,
      token,
      document: firstDocument,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "create-room" },
      WebSocketPolyfill: WebSocket,
    });
    const second = createRemoteCollaborationProvider({
      roomId: room.roomId,
      url,
      token,
      document: secondDocument,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "create-room" },
      WebSocketPolyfill: WebSocket,
    });
    remoteProviders.push(first, second);
    await Promise.all([waitForRemoteSynced(first), waitForRemoteSynced(second)]);
    const authoritative = server.hocuspocus.documents.get(room.roomId)!;
    await new Promise<void>((resolve) => {
      const map = authoritative.getMap("circuit");
      if (map.has("first") || map.has("second")) return resolve();
      const observer = () => {
        if (!map.has("first") && !map.has("second")) return;
        map.unobserve(observer);
        resolve();
      };
      map.observe(observer);
    });
    const state = authoritative.getMap("circuit").toJSON();
    expect([state.first === true, state.second === true].filter(Boolean)).toHaveLength(1);
    expect(await directory.getRoom(room.roomId)).toMatchObject({ initialized: true });
  });

  it("keeps room hydration intent explicit across create, join, and resume", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "creator", "owner");
    await directory.setMembership("room-a", "joiner", "editor");
    await directory.setMembership("room-a", "resumer", "editor");
    const access = new RoomAccessService(directory, SECRET);
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    const url = `ws://127.0.0.1:${server.address.port}`;

    const seed = new Y.Doc();
    seed.getMap("circuit").set("canonical", "seed");
    const creator = createRemoteCollaborationProvider({
      roomId: "room-a",
      url,
      token: await access.issueSessionCredential("room-a", "creator", 60_000),
      document: seed,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "create-room" },
      WebSocketPolyfill: WebSocket,
    });
    remoteProviders.push(creator);
    await waitForRemoteSynced(creator);
    const authoritative = server.hocuspocus.documents.get("room-a")!;
    await waitForMapValue(authoritative, "canonical", "seed");

    const unrelated = new Y.Doc();
    unrelated.getMap("circuit").set("unrelated", true);
    const joiner = createRemoteCollaborationProvider({
      roomId: "room-a",
      url,
      token: await access.issueSessionCredential("room-a", "joiner", 60_000),
      document: unrelated,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "join-room" },
      WebSocketPolyfill: WebSocket,
    });
    remoteProviders.push(joiner);
    await waitForRemoteSynced(joiner);
    expect(joiner.document.getMap("circuit").toJSON()).toEqual({ canonical: "seed" });
    expect(authoritative.getMap("circuit").has("unrelated")).toBe(false);

    const duplicateSeed = new Y.Doc();
    duplicateSeed.getMap("circuit").set("duplicate-seed", true);
    const secondCreator = createRemoteCollaborationProvider({
      roomId: "room-a",
      url,
      token: await access.issueSessionCredential("room-a", "joiner", 60_000),
      document: duplicateSeed,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "create-room" },
      WebSocketPolyfill: WebSocket,
    });
    remoteProviders.push(secondCreator);
    await waitForRemoteSynced(secondCreator);
    expect(secondCreator.document.getMap("circuit").toJSON()).toEqual({ canonical: "seed" });
    expect(authoritative.getMap("circuit").has("duplicate-seed")).toBe(false);

    const cached = new Y.Doc();
    markCollaborationRoom(cached, "room-a");
    cached.getMap("circuit").set("offline-edit", "preserved");
    const resumer = createRemoteCollaborationProvider({
      roomId: "room-a",
      url,
      token: await access.issueSessionCredential("room-a", "resumer", 60_000),
      document: cached,
      awareness: new LocalAwareness(),
      writable: true,
      hydrationIntent: { kind: "resume-room", cacheRoomId: "room-a" },
      WebSocketPolyfill: WebSocket,
    });
    remoteProviders.push(resumer);
    await waitForRemoteSynced(resumer);
    await waitForMapValue(authoritative, "offline-edit", "preserved");
    expect(resumer.document.getMap("circuit").toJSON()).toEqual({
      canonical: "seed",
      "offline-edit": "preserved",
    });
  });

  it("rejects resume without a matching room cache marker", async () => {
    expect(() =>
      createRemoteCollaborationProvider({
        roomId: "room-a",
        url: "ws://127.0.0.1:1",
        token: "unused",
        document: new Y.Doc(),
        awareness: new LocalAwareness(),
        writable: true,
        hydrationIntent: { kind: "resume-room", cacheRoomId: "room-a" },
        WebSocketPolyfill: WebSocket,
      }),
    ).toThrow("collaboration_room_cache_mismatch");
  });

  it("converges independent providers and concurrent offline edits without loss", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    await directory.setMembership("room-a", "user-b", "editor");
    const access = new RoomAccessService(directory, SECRET);
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
    });
    servers.push(server);
    await server.listen();
    const url = `ws://127.0.0.1:${server.address.port}`;
    const documentA = new Y.Doc();
    const documentB = new Y.Doc();
    const providerA = createProvider(
      url,
      "room-a",
      await access.issueSessionCredential("room-a", "user-a", 60_000),
      documentA,
    );
    const providerB = createProvider(
      url,
      "room-a",
      await access.issueSessionCredential("room-a", "user-b", 60_000),
      documentB,
    );
    await Promise.all([waitForSynced(providerA), waitForSynced(providerB)]);
    const firstConvergence = waitForMapValue(documentB, "from-a", 1);
    documentA.getMap("circuit").set("from-a", 1);
    await firstConvergence;

    const socketB = providerB.configuration.websocketProvider;
    const disconnected = waitForSocketStatus(socketB, "disconnected");
    socketB.disconnect();
    await disconnected;
    documentB.getMap("circuit").set("offline-b", 2);
    documentA.getMap("circuit").set("online-a", 3);
    await socketB.connect();
    await waitForSynced(providerB);
    await Promise.all([
      waitForMapValue(documentA, "offline-b", 2),
      waitForMapValue(documentB, "online-a", 3),
    ]);
    expect(documentA.getMap("circuit").toJSON()).toEqual(documentB.getMap("circuit").toJSON());
  });

  it("loads the exact persisted Yjs topology after server restart", async () => {
    const dataDirectory = await mkdtemp(join(tmpdir(), "signal-foundry-restart-"));
    directories.push(dataDirectory);
    const membership = new MemoryMembershipDirectory();
    await membership.setMembership("room-a", "user-a", "editor");
    const access = new RoomAccessService(membership, SECRET);
    const store = new FileDocumentStore(dataDirectory);
    let stored!: () => void;
    const storedState = new Promise<void>((resolve) => {
      stored = resolve;
    });
    const firstServer = createCollaborationServer({
      access,
      documents: {
        read: (documentName) => store.read(documentName),
        async write(documentName, state) {
          await store.write(documentName, state);
          stored();
        },
      },
      port: 0,
    });
    servers.push(firstServer);
    await firstServer.listen();
    const token = await access.issueSessionCredential("room-a", "user-a", 60_000);
    const firstDocument = new Y.Doc();
    const firstProvider = createProvider(
      `ws://127.0.0.1:${firstServer.address.port}`,
      "room-a",
      token,
      firstDocument,
    );
    await waitForSynced(firstProvider);
    firstDocument.getMap("circuit").set("component-count", 2);
    await storedState;
    firstProvider.destroy();
    providers.splice(providers.indexOf(firstProvider), 1);
    await firstServer.destroy();
    servers.splice(servers.indexOf(firstServer), 1);
    expect(await store.read("room-a")).not.toBeNull();

    const restarted = createCollaborationServer({ access, documents: store, port: 0 });
    servers.push(restarted);
    await restarted.listen();
    const restoredDocument = new Y.Doc();
    const restoredProvider = createProvider(
      `ws://127.0.0.1:${restarted.address.port}`,
      "room-a",
      token,
      restoredDocument,
    );
    await waitForSynced(restoredProvider);
    expect(restoredDocument.getMap("circuit").get("component-count")).toBe(2);
  });
});
