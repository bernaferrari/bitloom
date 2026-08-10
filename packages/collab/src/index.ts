export {
  addWire,
  bringForward,
  bringToFront,
  createCircuitDoc,
  deleteComponent,
  deleteWire,
  listComponents,
  listWires,
  mergeDocs,
  moveComponent,
  placeComponent,
  restoreSnapshot,
  rebindCircuitDoc,
  sendBackward,
  sendToBack,
  setComponentFields,
  setWireFields,
  addLayer,
  ensureDefaultLayers,
  setActiveLayerId,
  getActiveLayerId,
  setLayers,
  listLayers,
  DEFAULT_LAYERS,
  LAYER_Z_SPACING,
  worldPoint3,
  snapshotCircuit,
  type CircuitBinding,
  type CircuitLayer,
  type YComponent,
  type YWire,
} from "./circuitDoc";
export {
  LocalAwareness,
  defaultAwarenessState,
  listRemoteCursors,
  type AwarenessState,
  type AwarenessLike,
} from "./awareness";
export {
  bindIdbPersistence,
  bindDebouncedDocPersistenceResult,
  loadDocFromIdb,
  loadDocFromIdbResult,
  loadDocFromStore,
  saveDocToIdb,
  saveDocToIdbResult,
  saveDocToStore,
  withPersistenceDatabase,
  type BinaryPersistenceStore,
  type LoadDocResult,
  type SaveDocResult,
} from "./persist";
export { bindBroadcastSync } from "./broadcast";
export {
  createLocalCollaborationProvider,
  type CollaborationProvider,
  type CollaborationProviderSnapshot,
  type CollaborationProviderStatus,
  type LocalCollaborationProviderOptions,
} from "./provider";
export {
  clearCollaborationRoomMarker,
  collaborationRoomMarker,
  createRemoteCollaborationProvider,
  markCollaborationRoom,
  seedCollaborationRoom,
  type RemoteCollaborationProviderOptions,
} from "./remoteProvider";
export {
  createReadOnlyDocumentMirror,
  type ReadOnlyDocumentMirror,
} from "./readOnlyMirror";
export {
  CollaborationControlClient,
  CollaborationControlError,
  type CollaborationControlClientOptions,
  type GuestIdentity,
} from "./controlClient";
export {
  COLLABORATION_PROTOCOL_VERSION,
  capabilitiesForRole,
  canMutateDocument,
  type CollaborationCapability,
  type CollaborationRole,
  type CollaborationSession,
  type InviteClaims,
  type RoomMembership,
} from "./protocol";
export { createUndoStack, type UndoStack } from "./undo";
export { SYSTEM_TRANSACTION_ORIGIN, USER_TRANSACTION_ORIGIN } from "./transactionOrigins";
export { captureVersion, applyVersionUpdate, type NamedVersion } from "./versions";
export {
  bindYjsProvider,
  createThread,
  deleteThread,
  diffCircuits,
  diffProposalDraft,
  groupComponents,
  listGroups,
  listPeers,
  listThreads,
  moveGroup,
  replyToThread,
  resolveThread,
  ungroup,
  type CircuitDiff,
  type YGroup,
  type YThread,
} from "./studioOps";
