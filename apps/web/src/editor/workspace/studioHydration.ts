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
  isActive?: () => boolean;
}>;

/** Hydrate durable document state before installing realtime collaboration. */
export async function hydrateStudioDocument(ports: StudioHydrationPorts): Promise<boolean> {
  const isCurrent = () => ports.isActive?.() ?? true;
  const loaded = await ports.documentSession.hydrate();
  if (!isCurrent()) return loaded;
  ports.documentSession.installPersistence();
  ports.installLocalCollaboration();
  if (ports.hasStoredCollaborationSession()) {
    try {
      await ports.reconnectCollaboration();
      if (!isCurrent()) return loaded;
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
