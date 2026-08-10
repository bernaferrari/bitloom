import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import WebSocket from "ws";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { MemoryMembershipDirectory, RoomAccessService } from "./membership";
import { createCollaborationServer } from "./server";

const SECRET = "test-secret-with-at-least-thirty-two-characters";
const servers: Array<ReturnType<typeof createCollaborationServer>> = [];
const providers: HocuspocusProvider[] = [];
const sockets: HocuspocusProviderWebsocket[] = [];

afterEach(async () => {
  providers.splice(0).forEach((provider) => provider.destroy());
  sockets.splice(0).forEach((socket) => socket.destroy());
  await Promise.all(servers.splice(0).map((server) => server.destroy()));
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

describe("raw Hocuspocus authorization", () => {
  it("applies a live editor-to-viewer demotion to the same incoming update", async () => {
    const directory = new MemoryMembershipDirectory();
    await directory.setMembership("room-a", "user-a", "editor");
    const access = new RoomAccessService(directory, SECRET);
    let handled!: () => void;
    const handledMessage = new Promise<void>((resolve) => { handled = resolve; });
    const server = createCollaborationServer({
      access,
      documents: { read: async () => null, write: async () => undefined },
      port: 0,
      onMessageHandled(session) {
        if (session.userId === "user-a") handled();
      },
    });
    servers.push(server);
    await server.listen();
    const token = await access.issueSessionCredential("room-a", "user-a", 60_000);
    const editorDocument = new Y.Doc();
    const provider = createProvider(`ws://127.0.0.1:${server.address.port}`, "room-a", token, editorDocument);
    await waitForSynced(provider);

    await directory.setMembership("room-a", "user-a", "viewer");
    editorDocument.getMap("circuit").set("forbidden", true);
    await handledMessage;

    const authoritative = server.hocuspocus.documents.get("room-a");
    expect(authoritative?.getMap("circuit").has("forbidden")).toBe(false);
  });
});
