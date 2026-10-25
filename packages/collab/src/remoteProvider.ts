import { batchPresence } from "./presenceBatch";
import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import type { LocalAwareness } from "./awareness";
import type { CollaborationProvider, CollaborationProviderSnapshot } from "./provider";

export type RemoteCollaborationProviderOptions = {
  roomId: string;
  url: string;
  token: string | (() => string) | (() => Promise<string>);
  document: Y.Doc;
  awareness: LocalAwareness;
  /** Optimistic UI hint only. The authenticated server scope remains authoritative. */
  writable: boolean;
  hydrationIntent:
    { kind: "create-room" } | { kind: "join-room" } | { kind: "resume-room"; cacheRoomId: string };
  onDocumentReplaced?: (document: Y.Doc) => void;
  WebSocketPolyfill?: unknown;
  /**
   * Coalesce local document updates for this many milliseconds before they go on the wire. A drag
   * writes every frame; batching keeps a room of many editors under the server's message budget.
   * 0 (the default) sends every update at once.
   */
  batchMs?: number;
  /** Bounds cursor + camera traffic independently from circuit edits. Defaults to 10 messages/s. */
  awarenessBatchMs?: number;
};

const ROOM_MARKER_MAP = "signal-foundry:collaboration";

export function collaborationRoomMarker(document: Y.Doc): string | null {
  const value = document.getMap(ROOM_MARKER_MAP).get("roomId");
  return typeof value === "string" ? value : null;
}

export function markCollaborationRoom(document: Y.Doc, roomId: string): void {
  document.getMap(ROOM_MARKER_MAP).set("roomId", roomId);
}

export function clearCollaborationRoomMarker(document: Y.Doc): void {
  document.getMap(ROOM_MARKER_MAP).delete("roomId");
}

export function seedCollaborationRoom(source: Y.Doc, target: Y.Doc, roomId: string): void {
  Y.applyUpdate(target, Y.encodeStateAsUpdate(source), "ui-bridge");
  markCollaborationRoom(target, roomId);
  Y.applyUpdate(source, Y.encodeStateAsUpdate(target), "network-bridge");
}

export function createRemoteCollaborationProvider(
  options: RemoteCollaborationProviderOptions,
): CollaborationProvider {
  if (
    options.hydrationIntent.kind === "resume-room" &&
    (options.hydrationIntent.cacheRoomId !== options.roomId ||
      collaborationRoomMarker(options.document) !== options.roomId)
  ) {
    throw new Error("collaboration_room_cache_mismatch");
  }
  let currentDocument = options.document;
  let networkDocument = new Y.Doc();
  let hocus: HocuspocusProvider;
  let generation = 0;
  let destroyed = false;
  let actualWritable = false;
  let hydrationReady = false;
  let forceAuthoritativeHydration = false;
  const listeners = new Set<(snapshot: CollaborationProviderSnapshot) => void>();
  let snapshot: CollaborationProviderSnapshot = {
    kind: "remote",
    status: "connecting",
    remoteSynchronized: false,
    writable: false,
    limitation: options.writable ? "authorization-pending" : null,
  };

  const publish = (patch: Partial<CollaborationProviderSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((listener) => listener(snapshot));
  };

  const replaceVisibleFromNetwork = () => {
    const next = new Y.Doc();
    Y.applyUpdate(next, Y.encodeStateAsUpdate(networkDocument), "network-authoritative");
    currentDocument.off("update", onVisibleUpdate);
    currentDocument = next;
    currentDocument.on("update", onVisibleUpdate);
    options.onDocumentReplaced?.(currentDocument);
  };

  const batchMs = Math.max(0, options.batchMs ?? 0);
  let pendingUpdates: Uint8Array[] = [];
  let flushTimer: ReturnType<typeof setTimeout> | null = null;

  const flushPending = () => {
    if (flushTimer !== null) clearTimeout(flushTimer);
    flushTimer = null;
    if (!pendingUpdates.length) return;
    const merged = pendingUpdates.length === 1 ? pendingUpdates[0]! : Y.mergeUpdates(pendingUpdates);
    pendingUpdates = [];
    Y.applyUpdate(networkDocument, merged, "ui-bridge");
  };

  const dropPending = () => {
    if (flushTimer !== null) clearTimeout(flushTimer);
    flushTimer = null;
    pendingUpdates = [];
  };

  function onVisibleUpdate(update: Uint8Array, origin: unknown) {
    if (origin === "network-bridge") return;
    if (!actualWritable || !hydrationReady) {
      dropPending();
      replaceVisibleFromNetwork();
      return;
    }
    if (batchMs === 0) {
      Y.applyUpdate(networkDocument, update, "ui-bridge");
      return;
    }
    pendingUpdates.push(update);
    flushTimer ??= setTimeout(flushPending, batchMs);
  }

  const onNetworkUpdate = (update: Uint8Array, origin: unknown) => {
    if (origin === "ui-bridge") return;
    Y.applyUpdate(currentDocument, update, "network-bridge");
  };

  const completeHydration = () => {
    if (hydrationReady) return;
    if (
      !actualWritable ||
      forceAuthoritativeHydration ||
      options.hydrationIntent.kind === "join-room"
    ) {
      replaceVisibleFromNetwork();
    } else if (options.hydrationIntent.kind === "resume-room") {
      Y.applyUpdate(networkDocument, Y.encodeStateAsUpdate(currentDocument), "ui-bridge");
    } else if (collaborationRoomMarker(networkDocument) === null) {
      // The room marker is written after the seed so an old cached marker cannot win a Y.Map clock race.
      seedCollaborationRoom(currentDocument, networkDocument, options.roomId);
    } else {
      replaceVisibleFromNetwork();
    }
    hydrationReady = true;
    publish({ writable: actualWritable, limitation: actualWritable ? null : "server-read-only" });
  };

  // One awareness message per local change: setting fields one by one would send one message each.
  // Remote peers also raise "change" on the shared LocalAwareness: only a real local change is sent.
  let publishedAwareness = "";
  const flushLocalAwareness = () => {
    const local = options.awareness.getLocalState();
    const awareness = hocus?.awareness;
    if (!awareness || !local) return;
    const encoded = JSON.stringify(local);
    if (encoded === publishedAwareness) return;
    publishedAwareness = encoded;
    awareness.setLocalState({ ...(awareness.getLocalState() ?? {}), ...local });
  };

  const presenceBatch = batchPresence(flushLocalAwareness, options.awarenessBatchMs ?? 100);
  const publishLocalAwareness = () => {
    if (JSON.stringify(options.awareness.getLocalState()) !== publishedAwareness) presenceBatch.schedule();
  };

  const startNetworkProvider = () => {
    const myGeneration = ++generation;
    const provider = new HocuspocusProvider({
      name: options.roomId,
      url: options.url,
      document: networkDocument,
      token: options.token,
      sessionAwareness: true,
      ...(options.WebSocketPolyfill ? { WebSocketPolyfill: options.WebSocketPolyfill } : {}),
      onStatus: ({ status }) => {
        if (myGeneration !== generation) return;
        publish({
          status:
            status === "connected"
              ? "connected"
              : status === "connecting"
                ? "connecting"
                : "disconnected",
        });
      },
      onAuthenticated: ({ scope }) => {
        if (myGeneration !== generation) return;
        const wasWritable = actualWritable;
        actualWritable = scope === "read-write";
        publish({
          writable: hydrationReady && actualWritable,
          limitation: actualWritable ? "hydrating-room" : "server-read-only",
        });
        if (!actualWritable && wasWritable) {
          resetNetworkForReadOnly();
        }
      },
      onAuthenticationFailed: () => {
        if (myGeneration !== generation) return;
        actualWritable = false;
        publish({
          status: "authentication-failed",
          remoteSynchronized: false,
          writable: false,
          limitation: "authentication-failed",
        });
      },
      onSynced: ({ state }) => {
        if (myGeneration !== generation) return;
        if (state) completeHydration();
        publish({ remoteSynchronized: state });
      },
      onDisconnect: () => {
        if (myGeneration !== generation) return;
        publish({ status: "disconnected", remoteSynchronized: false });
      },
      onClose: ({ event }) => {
        if (myGeneration !== generation || event.reason !== "authorization_changed") return;
        actualWritable = false;
        resetNetworkForReadOnly();
      },
      onAwarenessChange: ({ states }) => {
        if (myGeneration !== generation) return;
        const ownClientId = provider.awareness?.clientID;
        const remote = new Map<number, Record<string, unknown>>();
        for (const state of states) {
          if (state.clientId === ownClientId) continue;
          remote.set(state.clientId, state);
        }
        options.awareness.replaceRemoteStates(remote);
      },
    });
    hocus = provider;
    publishedAwareness = "";
    presenceBatch.flush();
  };

  function resetNetworkForReadOnly() {
    if (destroyed) return;
    dropPending();
    const previous = hocus;
    networkDocument.off("update", onNetworkUpdate);
    networkDocument = new Y.Doc();
    networkDocument.on("update", onNetworkUpdate);
    actualWritable = false;
    hydrationReady = false;
    forceAuthoritativeHydration = true;
    publish({
      status: "connecting",
      remoteSynchronized: false,
      writable: false,
      limitation: "server-read-only",
    });
    startNetworkProvider();
    previous.destroy();
  }

  currentDocument.on("update", onVisibleUpdate);
  networkDocument.on("update", onNetworkUpdate);
  options.awareness.on("change", publishLocalAwareness);
  startNetworkProvider();

  return {
    get document() {
      return currentDocument;
    },
    awareness: options.awareness,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    connect() {
      void hocus.configuration.websocketProvider.connect();
    },
    disconnect() {
      hocus.configuration.websocketProvider.disconnect();
      options.awareness.clearRemoteStates();
    },
    destroy() {
      if (actualWritable && hydrationReady) flushPending();
      else dropPending();
      presenceBatch.cancel();
      destroyed = true;
      generation += 1;
      options.awareness.off("change", publishLocalAwareness);
      currentDocument.off("update", onVisibleUpdate);
      networkDocument.off("update", onNetworkUpdate);
      hocus.destroy();
      options.awareness.clearRemoteStates();
      listeners.clear();
    },
  };
}
