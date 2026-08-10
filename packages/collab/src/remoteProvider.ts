import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import type { LocalAwareness } from "./awareness";
import type {
  CollaborationProvider,
  CollaborationProviderSnapshot,
} from "./provider";
import { createReadOnlyDocumentMirror, type ReadOnlyDocumentMirror } from "./readOnlyMirror";

export type RemoteCollaborationProviderOptions = {
  roomId: string;
  url: string;
  token: string | (() => string) | (() => Promise<string>);
  document: Y.Doc;
  awareness: LocalAwareness;
  writable: boolean;
  onDocumentReplaced?: (document: Y.Doc) => void;
  WebSocketPolyfill?: unknown;
};

export function createRemoteCollaborationProvider(
  options: RemoteCollaborationProviderOptions,
): CollaborationProvider {
  const networkDocument = options.writable ? options.document : new Y.Doc();
  let mirror: ReadOnlyDocumentMirror | null = null;
  let currentDocument = options.document;
  const listeners = new Set<(snapshot: CollaborationProviderSnapshot) => void>();
  let snapshot: CollaborationProviderSnapshot = {
    kind: "remote",
    status: "connecting",
    remoteSynchronized: false,
    writable: options.writable,
    limitation: null,
  };
  const publish = (patch: Partial<CollaborationProviderSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((listener) => listener(snapshot));
  };

  const provider = new HocuspocusProvider({
    name: options.roomId,
    url: options.url,
    document: networkDocument,
    token: options.token,
    sessionAwareness: true,
    ...(options.WebSocketPolyfill ? { WebSocketPolyfill: options.WebSocketPolyfill } : {}),
    onStatus: ({ status }) => publish({
      status: status === "connected" ? "connected" : status === "connecting" ? "connecting" : "disconnected",
    }),
    onAuthenticated: ({ scope }) => publish({ writable: scope === "read-write" }),
    onAuthenticationFailed: () => publish({
      status: "authentication-failed",
      remoteSynchronized: false,
      writable: false,
    }),
    onSynced: ({ state }) => publish({ remoteSynchronized: state }),
    onDisconnect: () => publish({ status: "disconnected", remoteSynchronized: false }),
    onAwarenessChange: ({ states }) => {
      const seen = new Set<number>();
      for (const state of states) {
        seen.add(state.clientId);
        options.awareness.applyRemote(state.clientId, state);
      }
      for (const clientId of options.awareness.getStates().keys()) {
        if (clientId !== options.awareness.clientID && !seen.has(clientId)) {
          options.awareness.applyRemote(clientId, null);
        }
      }
    },
  });

  const publishLocalAwareness = () => {
    const local = options.awareness.getLocalState();
    for (const [field, value] of Object.entries(local ?? {})) {
      provider.setAwarenessField(field, value);
    }
  };
  options.awareness.on("change", publishLocalAwareness);
  publishLocalAwareness();

  if (!options.writable) {
    mirror = createReadOnlyDocumentMirror(networkDocument, (document) => {
      currentDocument = document;
      options.onDocumentReplaced?.(document);
    });
  }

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
      void provider.configuration.websocketProvider.connect();
    },
    disconnect() {
      provider.configuration.websocketProvider.disconnect();
    },
    destroy() {
      options.awareness.off("change", publishLocalAwareness);
      mirror?.destroy();
      provider.destroy();
      listeners.clear();
    },
  };
}
