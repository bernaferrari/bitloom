import {
  CollaborationControlClient,
  collaborationRoomMarker,
  createRemoteCollaborationProvider,
  bindBroadcastSync,
  type CollaborationProvider,
  type CollaborationProviderSnapshot,
  type CollaborationRole,
  type LocalAwareness,
} from "@signal-foundry/collab";
import type * as Y from "yjs";

export type StudioCollaborationState = {
  mode: "local" | "connecting" | "connected" | "reconnecting" | "error";
  roomId: string | null;
  role: CollaborationRole | null;
  peerCount: number;
  reason: string | null;
};

export type StudioCollaborationController = {
  installLocal(): void;
  createRoom(serverUrl: string, identityCredential: string): Promise<void>;
  joinRoom(serverUrl: string, identityCredential: string, inviteToken: string): Promise<void>;
  reconnect(): Promise<void>;
  disconnect(): void;
  createInvite(role: "editor" | "viewer"): Promise<{ token: string; inviteId: string }>;
  revokeInvite(inviteId: string): Promise<void>;
  handleOffline(): void;
  handleOnline(): void;
  canMutate(): boolean;
  destroy(): void;
};

type ControllerOptions = {
  localRoomId: string;
  storageKey: string;
  credentialKey: string;
  awareness: LocalAwareness;
  getDocument: () => Y.Doc;
  replaceDocument: (document: Y.Doc) => void;
  onState: (state: StudioCollaborationState) => void;
  onRole: (role: CollaborationRole) => void;
  onAwarenessChange: () => void;
  localStorage?: Storage;
  sessionStorage?: Storage;
};

type StoredRoom = { baseUrl: string; roomId: string; role: CollaborationRole };

function parseStoredRoom(raw: string): StoredRoom {
  const value: unknown = JSON.parse(raw);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("collaboration_config_invalid");
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.baseUrl !== "string" || typeof candidate.roomId !== "string"
    || (candidate.role !== "owner" && candidate.role !== "editor" && candidate.role !== "viewer")) {
    throw new Error("collaboration_config_invalid");
  }
  return candidate as StoredRoom;
}

function webSocketUrl(baseUrl: string): string {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export function createStudioCollaborationController(options: ControllerOptions): StudioCollaborationController {
  const durableStorage = options.localStorage ?? globalThis.localStorage;
  const credentialStorage = options.sessionStorage ?? globalThis.sessionStorage;
  let provider: CollaborationProvider | undefined;
  let unsubscribeProvider: (() => void) | undefined;
  let stopLocal: (() => void) | undefined;
  let awarenessListening = false;
  let state: StudioCollaborationState = {
    mode: "local",
    roomId: null,
    role: null,
    peerCount: 0,
    reason: null,
  };

  const publish = (patch: Partial<StudioCollaborationState>) => {
    state = { ...state, ...patch };
    options.onState(state);
  };
  const onAwarenessChange = () => {
    const peerCount = [...options.awareness.getStates().keys()]
      .filter((clientId) => clientId !== options.awareness.clientID).length;
    publish({ peerCount });
    options.onAwarenessChange();
  };

  function installLocal() {
    if (!stopLocal) stopLocal = bindBroadcastSync(options.localRoomId, options.getDocument(), options.awareness);
    if (!awarenessListening) {
      awarenessListening = true;
      options.awareness.on("change", onAwarenessChange);
    }
  }

  const applySnapshot = (roomId: string, role: CollaborationRole, snapshot: CollaborationProviderSnapshot) => {
    const mode: StudioCollaborationState["mode"] = snapshot.status === "authentication-failed" || snapshot.status === "error"
      ? "error"
      : snapshot.remoteSynchronized
        ? "connected"
        : snapshot.status === "disconnected"
          ? "reconnecting"
          : "connecting";
    publish({ mode, roomId, role, reason: snapshot.limitation });
    options.onRole(role);
  };

  async function connect(connection: {
    baseUrl: string;
    identityCredential: string;
    roomId: string;
    token: string;
    role: CollaborationRole;
    intent: "create" | "join" | "resume";
  }) {
    provider?.destroy();
    provider = undefined;
    unsubscribeProvider?.();
    unsubscribeProvider = undefined;
    stopLocal?.();
    stopLocal = undefined;
    publish({ mode: "connecting", roomId: connection.roomId, role: connection.role, reason: null });
    const hydrationIntent = connection.intent === "create"
      ? { kind: "create-room" as const }
      : connection.intent === "join"
        ? { kind: "join-room" as const }
        : { kind: "resume-room" as const, cacheRoomId: connection.roomId };
    provider = createRemoteCollaborationProvider({
      roomId: connection.roomId,
      url: webSocketUrl(connection.baseUrl),
      token: connection.token,
      document: options.getDocument(),
      awareness: options.awareness,
      writable: connection.role !== "viewer",
      hydrationIntent,
      onDocumentReplaced: options.replaceDocument,
    });
    unsubscribeProvider = provider.subscribe((snapshot) => {
      applySnapshot(connection.roomId, connection.role, snapshot);
    });
    applySnapshot(connection.roomId, connection.role, provider.getSnapshot());
    durableStorage.setItem(options.storageKey, JSON.stringify({
      baseUrl: connection.baseUrl,
      roomId: connection.roomId,
      role: connection.role,
    } satisfies StoredRoom));
    credentialStorage.setItem(options.credentialKey, connection.identityCredential);
  }

  function controlClient(): { client: CollaborationControlClient; room: StoredRoom; identity: string } {
    const raw = durableStorage.getItem(options.storageKey);
    const identity = credentialStorage.getItem(options.credentialKey);
    if (!raw || !identity) throw new Error("collaboration_identity_unavailable");
    const room = parseStoredRoom(raw);
    return {
      client: new CollaborationControlClient({ baseUrl: room.baseUrl, identityCredential: identity }),
      room,
      identity,
    };
  }

  return {
    installLocal,
    async createRoom(baseUrl, identityCredential) {
      const room = await new CollaborationControlClient({ baseUrl, identityCredential }).createRoom();
      await connect({ baseUrl, identityCredential, ...room, intent: "create" });
    },
    async joinRoom(baseUrl, identityCredential, inviteToken) {
      const room = await new CollaborationControlClient({ baseUrl, identityCredential }).acceptInvite(inviteToken);
      await connect({ baseUrl, identityCredential, ...room, intent: "join" });
    },
    async reconnect() {
      const { client, room, identity } = controlClient();
      const session = await client.openSession(room.roomId);
      await connect({
        baseUrl: room.baseUrl,
        identityCredential: identity,
        roomId: room.roomId,
        ...session,
        intent: collaborationRoomMarker(options.getDocument()) === room.roomId ? "resume" : "join",
      });
    },
    disconnect() {
      provider?.destroy();
      provider = undefined;
      unsubscribeProvider?.();
      unsubscribeProvider = undefined;
      durableStorage.removeItem(options.storageKey);
      credentialStorage.removeItem(options.credentialKey);
      state = { mode: "local", roomId: null, role: null, peerCount: 0, reason: null };
      options.onState(state);
      options.onRole("owner");
      installLocal();
    },
    async createInvite(role) {
      const { client, room } = controlClient();
      return client.createInvite(room.roomId, role, 60 * 60);
    },
    async revokeInvite(inviteId) {
      const { client, room } = controlClient();
      await client.revokeInvite(room.roomId, inviteId);
    },
    handleOffline() {
      if (!provider) return;
      provider.disconnect();
      publish({ mode: "reconnecting", reason: "offline" });
    },
    handleOnline() {
      provider?.connect();
    },
    canMutate() {
      return state.mode !== "connecting"
        && (state.mode !== "connected" || provider?.getSnapshot().writable === true);
    },
    destroy() {
      stopLocal?.();
      provider?.destroy();
      unsubscribeProvider?.();
      if (awarenessListening) options.awareness.off("change", onAwarenessChange);
      awarenessListening = false;
    },
  };
}
