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
  exportGuestRecovery(): string;
  recoverGuest(payload: string): Promise<void>;
  forgetGuest(): Promise<void>;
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

type StoredGuestSession = { credential: string; expiresAt: number };
type GuestRecovery = {
  version: 1;
  baseUrl: string;
  roomId: string;
  displayName: string;
  refreshCredential: string;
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
  const baseUrl = new URL(candidate.baseUrl);
  if ((baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") || !candidate.roomId) {
    throw new Error("collaboration_config_invalid");
  }
  return {
    baseUrl: candidate.baseUrl,
    roomId: candidate.roomId,
    role: candidate.role,
    identityKind: candidate.identityKind === "guest" ? "guest" : "external",
    displayName: typeof candidate.displayName === "string" ? candidate.displayName : "",
  };
}

function parseGuestRecovery(raw: string): GuestRecovery {
  const value: unknown = JSON.parse(raw);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("collaboration_recovery_invalid");
  }
  const candidate = value as Record<string, unknown>;
  if (candidate.version !== 1 || typeof candidate.baseUrl !== "string"
    || typeof candidate.roomId !== "string" || typeof candidate.displayName !== "string"
    || typeof candidate.refreshCredential !== "string" || !candidate.roomId
    || !candidate.displayName || !candidate.refreshCredential) {
    throw new Error("collaboration_recovery_invalid");
  }
  const baseUrl = new URL(candidate.baseUrl);
  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    throw new Error("collaboration_recovery_invalid");
  }
  return candidate as GuestRecovery;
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
  const refreshKey = `${options.credentialKey}:refresh`;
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

  function persistGuestIdentity(guest: {
    credential: string;
    expiresAt: number;
    refreshCredential: string;
  }) {
    credentialStorage.setItem(options.credentialKey, JSON.stringify({
      credential: guest.credential,
      expiresAt: guest.expiresAt,
    } satisfies StoredGuestSession));
    durableStorage.setItem(refreshKey, guest.refreshCredential);
  }

  async function externalIdentityCredential(): Promise<string> {
    const credential = await options.getExternalIdentityCredential?.();
    if (!credential) throw new Error("collaboration_identity_unavailable");
    return credential;
  }

  async function identityCredential(room: StoredRoom): Promise<string> {
    if (room.identityKind === "external") return externalIdentityCredential();
    const stored = credentialStorage.getItem(options.credentialKey);
    if (stored) {
      try {
        const session = JSON.parse(stored) as Partial<StoredGuestSession>;
        if (typeof session.credential === "string" && typeof session.expiresAt === "number"
          && session.expiresAt - Date.now() > 30_000) return session.credential;
      } catch {
        // Refresh below from the durable rotating credential.
      }
    }
    const refreshCredential = durableStorage.getItem(refreshKey);
    if (!refreshCredential) throw new Error("collaboration_guest_recovery_unavailable");
    const guest = await CollaborationControlClient.refreshGuest(room.baseUrl, refreshCredential);
    persistGuestIdentity(guest);
    return guest.credential;
  }

  function clientFor(room: StoredRoom): CollaborationControlClient {
    return new CollaborationControlClient({
      baseUrl: room.baseUrl,
      identityCredential: () => identityCredential(room),
    });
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
    const client = clientFor(connection.room);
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
  }

  function controlClient(): { client: CollaborationControlClient; room: StoredRoom } {
    const raw = durableStorage.getItem(options.storageKey);
    if (!raw) throw new Error("collaboration_identity_unavailable");
    const room = parseStoredRoom(raw);
    return { client: clientFor(room), room };
  }

  async function acquireIdentity(baseUrl: string, displayName: string): Promise<{
    credential: string;
    identityKind: "guest" | "external";
    displayName: string;
  }> {
    if (options.getExternalIdentityCredential) {
      const external = await externalIdentityCredential();
      return { credential: external, identityKind: "external", displayName };
    }
    const guest = await CollaborationControlClient.bootstrapGuest(baseUrl, displayName);
    persistGuestIdentity(guest);
    return { credential: guest.credential, identityKind: "guest", displayName: guest.displayName };
  }

  async function resume() {
    const { client, room } = controlClient();
    const session = await client.openSession(room.roomId);
    room.role = session.role;
    await connect({
      room,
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
      durableStorage.removeItem(refreshKey);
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
      const room: StoredRoom = {
        baseUrl,
        roomId: "pending",
        role: "owner",
        identityKind: identity.identityKind,
        displayName: identity.displayName,
      };
      const client = new CollaborationControlClient({
        baseUrl,
        identityCredential: identity.identityKind === "external"
          ? externalIdentityCredential
          : () => identityCredential(room),
      });
      const created = await client.createRoom();
      room.roomId = created.roomId;
      await connect({
        room,
        token: created.token,
        intent: "create",
      });
    },
    async joinRoom(baseUrl, displayName, inviteToken) {
      const identity = await acquireIdentity(baseUrl, displayName);
      const pendingRoom: StoredRoom = {
        baseUrl,
        roomId: "pending",
        role: "viewer",
        identityKind: identity.identityKind,
        displayName: identity.displayName,
      };
      const client = new CollaborationControlClient({
        baseUrl,
        identityCredential: identity.identityKind === "external"
          ? externalIdentityCredential
          : () => identityCredential(pendingRoom),
      });
      const joined = await client.acceptInvite(inviteToken);
      pendingRoom.roomId = joined.roomId;
      pendingRoom.role = joined.role;
      await connect({
        room: pendingRoom,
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
      if (room.identityKind === "guest") {
        const refreshCredential = durableStorage.getItem(refreshKey);
        if (refreshCredential) {
          try { await CollaborationControlClient.forgetGuest(room.baseUrl, refreshCredential); } catch { /* membership is already revoked */ }
        }
      }
      returnToLocal(true);
    },
    exportGuestRecovery() {
      const raw = durableStorage.getItem(options.storageKey);
      const refreshCredential = durableStorage.getItem(refreshKey);
      if (!raw || !refreshCredential) throw new Error("collaboration_guest_recovery_unavailable");
      const room = parseStoredRoom(raw);
      if (room.identityKind !== "guest") throw new Error("collaboration_guest_recovery_unavailable");
      return JSON.stringify({
        version: 1,
        baseUrl: room.baseUrl,
        roomId: room.roomId,
        displayName: room.displayName,
        refreshCredential,
      } satisfies GuestRecovery);
    },
    async recoverGuest(payload) {
      const recovery = parseGuestRecovery(payload);
      const room: StoredRoom = {
        baseUrl: recovery.baseUrl,
        roomId: recovery.roomId,
        role: "viewer",
        identityKind: "guest",
        displayName: recovery.displayName,
      };
      const previousRoom = durableStorage.getItem(options.storageKey);
      const previousRefresh = durableStorage.getItem(refreshKey);
      const previousSession = credentialStorage.getItem(options.credentialKey);
      durableStorage.setItem(options.storageKey, JSON.stringify(room));
      durableStorage.setItem(refreshKey, recovery.refreshCredential);
      credentialStorage.removeItem(options.credentialKey);
      try {
        await resume();
      } catch (error) {
        if (previousRoom === null) durableStorage.removeItem(options.storageKey);
        else durableStorage.setItem(options.storageKey, previousRoom);
        if (previousRefresh === null) durableStorage.removeItem(refreshKey);
        else durableStorage.setItem(refreshKey, previousRefresh);
        if (previousSession === null) credentialStorage.removeItem(options.credentialKey);
        else credentialStorage.setItem(options.credentialKey, previousSession);
        throw error;
      }
    },
    async forgetGuest() {
      const raw = durableStorage.getItem(options.storageKey);
      const refreshCredential = durableStorage.getItem(refreshKey);
      if (!raw || !refreshCredential) throw new Error("collaboration_guest_recovery_unavailable");
      const room = parseStoredRoom(raw);
      await CollaborationControlClient.forgetGuest(room.baseUrl, refreshCredential);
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
