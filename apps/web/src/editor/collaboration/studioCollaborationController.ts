import {
  CollaborationControlClient,
  clearCollaborationRoomMarker,
  collaborationRoomMarker,
  createRemoteCollaborationProvider,
  bindBroadcastSync,
  type CollaborationProvider,
  type CollaborationProviderSnapshot,
  type CollaborationRole,
  type LocalAwareness,
} from "@signal-foundry/collab";
import type * as Y from "yjs";

export type StudioCollaborationPeer = {
  clientId: number;
  userId: string;
  name: string;
  color: string;
  role: CollaborationRole;
};

export type StudioCollaborationState = {
  mode: "local" | "connecting" | "connected" | "reconnecting" | "error";
  roomId: string | null;
  role: CollaborationRole | null;
  peerCount: number;
  peers: StudioCollaborationPeer[];
  identityKind: "guest" | "external" | null;
  displayName: string | null;
  reason: string | null;
};

export type StudioCollaborationController = {
  installLocal(): void;
  createRoom(serverUrl: string, displayName: string): Promise<void>;
  joinRoom(serverUrl: string, displayName: string, inviteToken: string): Promise<void>;
  reconnect(): Promise<void>;
  workOffline(): void;
  leaveRoom(): Promise<void>;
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
  getExternalIdentityCredential?: () => string | null | Promise<string | null>;
  localStorage?: Storage;
  sessionStorage?: Storage;
};

type StoredRoom = {
  baseUrl: string;
  roomId: string;
  role: CollaborationRole;
  identityKind: "guest" | "external";
  displayName: string;
};

function isRole(value: unknown): value is CollaborationRole {
  return value === "owner" || value === "editor" || value === "viewer";
}

function parseStoredRoom(raw: string): StoredRoom {
  const value: unknown = JSON.parse(raw);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("collaboration_config_invalid");
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.baseUrl !== "string" || typeof candidate.roomId !== "string"
    || !isRole(candidate.role)) throw new Error("collaboration_config_invalid");
  return {
    baseUrl: candidate.baseUrl,
    roomId: candidate.roomId,
    role: candidate.role,
    identityKind: candidate.identityKind === "guest" ? "guest" : "external",
    displayName: typeof candidate.displayName === "string" ? candidate.displayName : "",
  };
}

function webSocketUrl(baseUrl: string): string {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url.toString();
}

function remotePeers(awareness: LocalAwareness): StudioCollaborationPeer[] {
  const peers: StudioCollaborationPeer[] = [];
  for (const [clientId, value] of awareness.getStates()) {
    if (clientId === awareness.clientID) continue;
    const user = value.user as Record<string, unknown> | undefined;
    if (!user || typeof user.id !== "string" || typeof user.name !== "string"
      || typeof user.color !== "string" || !isRole(user.role)) continue;
    peers.push({ clientId, userId: user.id, name: user.name, color: user.color, role: user.role });
  }
  return peers.sort((a, b) => a.name.localeCompare(b.name) || a.clientId - b.clientId);
}

export function collaborationMutationAllowed(
  roomId: string | null,
  role: CollaborationRole | null,
  mode: StudioCollaborationState["mode"],
  providerWritable: boolean,
  offlineAuthorized = false,
): boolean {
  if (!roomId) return true;
  if (role === "viewer" || role === null || mode === "connecting") return false;
  return mode === "connected" ? providerWritable : mode === "reconnecting" && offlineAuthorized;
}

export function createStudioCollaborationController(options: ControllerOptions): StudioCollaborationController {
  const durableStorage = options.localStorage ?? globalThis.localStorage;
  const credentialStorage = options.sessionStorage ?? globalThis.sessionStorage;
  let provider: CollaborationProvider | undefined;
  let unsubscribeProvider: (() => void) | undefined;
  let stopLocal: (() => void) | undefined;
  let awarenessListening = false;
  let authorizedRole: CollaborationRole | null = null;
  let offlineAuthorized = false;
  let state: StudioCollaborationState = {
    mode: "local",
    roomId: null,
    role: null,
    peerCount: 0,
    peers: [],
    identityKind: null,
    displayName: null,
    reason: null,
  };

  const publish = (patch: Partial<StudioCollaborationState>) => {
    state = { ...state, ...patch };
    options.onState(state);
  };
  const onAwarenessChange = () => {
    const peers = remotePeers(options.awareness);
    publish({ peerCount: peers.length, peers });
    options.onAwarenessChange();
  };

  function installLocal() {
    if (!stopLocal) stopLocal = bindBroadcastSync(options.localRoomId, options.getDocument(), options.awareness);
    if (!awarenessListening) {
      awarenessListening = true;
      options.awareness.on("change", onAwarenessChange);
    }
  }

  function updateAuthorizedRole(room: StoredRoom, role: CollaborationRole) {
    authorizedRole = role;
    room.role = role;
    durableStorage.setItem(options.storageKey, JSON.stringify(room));
    publish({ role });
    options.onRole(role);
  }

  const applySnapshot = (room: StoredRoom, snapshot: CollaborationProviderSnapshot) => {
    const mode: StudioCollaborationState["mode"] = snapshot.status === "authentication-failed" || snapshot.status === "error"
      ? "error"
      : snapshot.remoteSynchronized
        ? "connected"
        : snapshot.status === "disconnected"
          ? "reconnecting"
          : "connecting";
    publish({ mode, roomId: room.roomId, role: authorizedRole, reason: snapshot.limitation });
  };

  async function connect(connection: {
    room: StoredRoom;
    identityCredential: string;
    token: string;
    intent: "create" | "join" | "resume";
  }) {
    provider?.destroy();
    provider = undefined;
    unsubscribeProvider?.();
    unsubscribeProvider = undefined;
    stopLocal?.();
    stopLocal = undefined;
    options.awareness.clearRemoteStates();
    offlineAuthorized = false;
    authorizedRole = connection.room.role;
    publish({
      mode: "connecting",
      roomId: connection.room.roomId,
      role: connection.room.role,
      identityKind: connection.room.identityKind,
      displayName: connection.room.displayName,
      reason: null,
    });
    options.onRole(connection.room.role);
    const client = new CollaborationControlClient({
      baseUrl: connection.room.baseUrl,
      identityCredential: () => credentialStorage.getItem(options.credentialKey) ?? connection.identityCredential,
    });
    let initialToken: string | null = connection.token;
    const roomToken = async () => {
      if (initialToken) {
        const token = initialToken;
        initialToken = null;
        return token;
      }
      const session = await client.openSession(connection.room.roomId);
      updateAuthorizedRole(connection.room, session.role);
      return session.token;
    };
    const hydrationIntent = connection.intent === "create"
      ? { kind: "create-room" as const }
      : connection.intent === "join"
        ? { kind: "join-room" as const }
        : { kind: "resume-room" as const, cacheRoomId: connection.room.roomId };
    provider = createRemoteCollaborationProvider({
      roomId: connection.room.roomId,
      url: webSocketUrl(connection.room.baseUrl),
      token: roomToken,
      document: options.getDocument(),
      awareness: options.awareness,
      writable: connection.room.role !== "viewer",
      hydrationIntent,
      onDocumentReplaced: options.replaceDocument,
    });
    unsubscribeProvider = provider.subscribe((snapshot) => applySnapshot(connection.room, snapshot));
    applySnapshot(connection.room, provider.getSnapshot());
    durableStorage.setItem(options.storageKey, JSON.stringify(connection.room));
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

  async function acquireIdentity(baseUrl: string, displayName: string): Promise<{
    credential: string;
    identityKind: "guest" | "external";
    displayName: string;
  }> {
    const external = await options.getExternalIdentityCredential?.();
    if (external) return { credential: external, identityKind: "external", displayName };
    const guest = await CollaborationControlClient.bootstrapGuest(baseUrl, displayName);
    return { credential: guest.credential, identityKind: "guest", displayName: guest.displayName };
  }

  async function resume() {
    const { client, room, identity } = controlClient();
    const session = await client.openSession(room.roomId);
    room.role = session.role;
    await connect({
      room,
      identityCredential: identity,
      token: session.token,
      intent: collaborationRoomMarker(options.getDocument()) === room.roomId ? "resume" : "join",
    });
  }

  function returnToLocal(clearMembership: boolean) {
    if (clearMembership) {
      provider?.destroy();
      provider = undefined;
      unsubscribeProvider?.();
      unsubscribeProvider = undefined;
    } else {
      provider?.disconnect();
    }
    options.awareness.clearRemoteStates();
    if (clearMembership) {
      durableStorage.removeItem(options.storageKey);
      credentialStorage.removeItem(options.credentialKey);
      clearCollaborationRoomMarker(options.getDocument());
      authorizedRole = null;
      state = {
        mode: "local",
        roomId: null,
        role: null,
        peerCount: 0,
        peers: [],
        identityKind: null,
        displayName: null,
        reason: null,
      };
      options.onState(state);
      options.onRole("owner");
    } else {
      offlineAuthorized = true;
      publish({ mode: "reconnecting", peerCount: 0, peers: [], reason: "offline-mode" });
    }
    installLocal();
  }

  return {
    installLocal,
    async createRoom(baseUrl, displayName) {
      const identity = await acquireIdentity(baseUrl, displayName);
      const client = new CollaborationControlClient({ baseUrl, identityCredential: identity.credential });
      const created = await client.createRoom();
      await connect({
        room: { baseUrl, roomId: created.roomId, role: created.role, ...identity },
        identityCredential: identity.credential,
        token: created.token,
        intent: "create",
      });
    },
    async joinRoom(baseUrl, displayName, inviteToken) {
      const identity = await acquireIdentity(baseUrl, displayName);
      const client = new CollaborationControlClient({ baseUrl, identityCredential: identity.credential });
      const joined = await client.acceptInvite(inviteToken);
      await connect({
        room: { baseUrl, roomId: joined.roomId, role: joined.role, ...identity },
        identityCredential: identity.credential,
        token: joined.token,
        intent: "join",
      });
    },
    async reconnect() {
      try {
        if (provider && state.roomId) {
          stopLocal?.();
          stopLocal = undefined;
          offlineAuthorized = false;
          publish({ mode: "connecting", reason: null });
          provider.connect();
        } else {
          await resume();
        }
      } catch (error) {
        publish({ mode: "error", reason: "reconnect-failed" });
        throw error;
      }
    },
    workOffline() {
      returnToLocal(false);
    },
    async leaveRoom() {
      const { client, room } = controlClient();
      await client.leaveRoom(room.roomId);
      returnToLocal(true);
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
      offlineAuthorized = true;
      provider.disconnect();
      publish({ mode: "reconnecting", reason: "offline" });
    },
    handleOnline() {
      offlineAuthorized = false;
      provider?.connect();
    },
    canMutate() {
      return collaborationMutationAllowed(
        state.roomId,
        authorizedRole,
        state.mode,
        provider?.getSnapshot().writable === true,
        offlineAuthorized,
      );
    },
    destroy() {
      stopLocal?.();
      provider?.destroy();
      unsubscribeProvider?.();
      options.awareness.clearRemoteStates();
      if (awarenessListening) options.awareness.off("change", onAwarenessChange);
      awarenessListening = false;
    },
  };
}
