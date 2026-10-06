import type * as Y from "yjs";
import {
  createCircuitDoc,
  defaultAwarenessState,
  LocalAwareness,
  type CircuitBinding,
} from "@signal-foundry/collab";
import type { CircuitId } from "@signal-foundry/core";
import type { CollaborationRole } from "@signal-foundry/collab";
import {
  EditorDocumentSession,
  type CircuitSnapshot,
  type DocumentSessionState,
} from "../document/session";
import {
  createStudioCollaborationController,
  type StudioCollaborationController,
  type StudioCollaborationState,
} from "../collaboration/studioCollaborationController";

export type StudioRuntimeOptions = Readonly<{
  circuitId: CircuitId;
  circuitName: string;
  roomId: string;
  storageKey: string;
  credentialKey: string;
  getFallbackSnapshot: () => CircuitSnapshot | undefined;
  preferFallbackSnapshot?: () => boolean;
  persistProject: (binding: CircuitBinding, pendingDurableWrite?: boolean) => void;
  onRevision: (revision: number, binding: CircuitBinding) => void;
  onPersisted: (revision: number, binding: CircuitBinding) => void;
  onHydrationState: (state: DocumentSessionState) => void;
  onPersistenceError: (error: Error | null) => void;
  onBindingReplaced: (binding: CircuitBinding) => void;
  onSelectionPrune: (componentIds: ReadonlySet<string>, wireIds: ReadonlySet<string>) => void;
  onRefresh: () => void;
  onUser: (user: ReturnType<typeof defaultAwarenessState>["user"]) => void;
  onCollaborationState: (state: StudioCollaborationState) => void;
  onRole: (role: CollaborationRole) => void;
  getLocalRole?: () => CollaborationRole;
  onAwarenessChange: () => void;
  getExternalIdentityCredential?: () => string | Promise<string>;
}>;

export type StudioRuntime = Readonly<{
  binding: CircuitBinding;
  documentSession: EditorDocumentSession;
  awareness: LocalAwareness;
  collaborationController: StudioCollaborationController;
  dispose: () => void;
}>;

/** Owns construction and teardown of the editor's document-facing runtime. */
export function createStudioRuntime(options: StudioRuntimeOptions): StudioRuntime {
  const binding = createCircuitDoc(options.circuitId, options.circuitName);
  const documentSession = new EditorDocumentSession({
    roomId: options.roomId,
    binding,
    getFallbackSnapshot: options.getFallbackSnapshot,
    ...(options.preferFallbackSnapshot
      ? { preferFallbackSnapshot: options.preferFallbackSnapshot }
      : {}),
    persistProject: options.persistProject,
    onRevision: options.onRevision,
    onPersisted: options.onPersisted,
    onState: options.onHydrationState,
    onPersistenceError: options.onPersistenceError,
    onBindingReplaced: options.onBindingReplaced,
    onSelectionPrune: options.onSelectionPrune,
    refresh: options.onRefresh,
  });
  documentSession.attach();

  const awareness = new LocalAwareness();
  const me = defaultAwarenessState();
  awareness.setLocalStateField("user", me.user);
  awareness.setLocalStateField("tool", "select");
  options.onUser(me.user);

  const injectedIdentity = options.getExternalIdentityCredential;
  const collaborationController = createStudioCollaborationController({
    localRoomId: options.roomId,
    storageKey: options.storageKey,
    credentialKey: options.credentialKey,
    awareness,
    getDocument: () => binding.doc,
    replaceDocument: (nextDocument: Y.Doc) => documentSession.replaceDocument(nextDocument),
    onState: options.onCollaborationState,
    onRole: options.onRole,
    ...(options.getLocalRole ? { getLocalRole: options.getLocalRole } : {}),
    onAwarenessChange: options.onAwarenessChange,
    ...(injectedIdentity ? { getExternalIdentityCredential: injectedIdentity } : {}),
  });

  return {
    binding,
    documentSession,
    awareness,
    collaborationController,
    dispose: () => {
      documentSession.dispose();
      collaborationController.destroy();
    },
  };
}
