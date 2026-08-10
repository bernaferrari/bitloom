import type * as Y from "yjs";
import type { LocalAwareness } from "./awareness";
import { bindBroadcastSync } from "./broadcast";

export type CollaborationProviderStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "authentication-failed"
  | "error";

export type CollaborationProviderSnapshot = {
  kind: "local" | "remote";
  status: CollaborationProviderStatus;
  remoteSynchronized: boolean;
  writable: boolean;
  limitation: string | null;
};

export interface CollaborationProvider {
  readonly document: Y.Doc;
  readonly awareness: LocalAwareness;
  getSnapshot(): CollaborationProviderSnapshot;
  subscribe(listener: (snapshot: CollaborationProviderSnapshot) => void): () => void;
  connect(): void;
  disconnect(): void;
  destroy(): void;
}

export type LocalCollaborationProviderOptions = {
  roomId: string;
  document: Y.Doc;
  awareness: LocalAwareness;
};

export function createLocalCollaborationProvider(
  options: LocalCollaborationProviderOptions,
): CollaborationProvider {
  const listeners = new Set<(snapshot: CollaborationProviderSnapshot) => void>();
  let stopBroadcast: (() => void) | null = null;
  let snapshot: CollaborationProviderSnapshot = {
    kind: "local",
    status: "disconnected",
    remoteSynchronized: false,
    writable: true,
    limitation: "device-only",
  };
  const publish = () => listeners.forEach((listener) => listener(snapshot));
  const setConnected = (connected: boolean) => {
    snapshot = {
      ...snapshot,
      status: connected ? "connected" : "disconnected",
    };
    publish();
  };

  return {
    document: options.document,
    awareness: options.awareness,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    connect() {
      if (stopBroadcast) return;
      stopBroadcast = bindBroadcastSync(options.roomId, options.document, options.awareness);
      setConnected(true);
    },
    disconnect() {
      stopBroadcast?.();
      stopBroadcast = null;
      setConnected(false);
    },
    destroy() {
      stopBroadcast?.();
      stopBroadcast = null;
      listeners.clear();
      snapshot = { ...snapshot, status: "disconnected", remoteSynchronized: false };
    },
  };
}
