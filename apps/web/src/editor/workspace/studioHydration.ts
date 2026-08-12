import type { EditorDocumentSession, DocumentSessionState } from "../document/session";

export type StudioHydrationPorts = Readonly<{
  documentSession: EditorDocumentSession;
  installLocalCollaboration: () => void;
  reconnectCollaboration: () => Promise<unknown>;
  hasStoredCollaborationSession: () => boolean;
  currentRevision: () => number;
  hydrationState: () => DocumentSessionState;
  onPersistedRevision: (revision: number) => void;
  onReconnectFailure: () => void;
  retryPersistence: () => Promise<boolean>;
}>;

/** Hydrate durable document state before installing realtime collaboration. */
export async function hydrateStudioDocument(ports: StudioHydrationPorts): Promise<boolean> {
  const loaded = await ports.documentSession.hydrate();
  ports.documentSession.installPersistence();
  ports.installLocalCollaboration();
  if (ports.hasStoredCollaborationSession()) {
    try {
      await ports.reconnectCollaboration();
    } catch {
      ports.onReconnectFailure();
    }
  }
  if (loaded) {
    ports.onPersistedRevision(ports.currentRevision());
  } else if (ports.hydrationState() === "ready") {
    await ports.retryPersistence();
  }
  return loaded;
}
