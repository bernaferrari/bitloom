import { isTransactionOrigin, Server } from "@hocuspocus/server";
import type { CollaborationSession } from "@signal-foundry/collab";
import * as Y from "yjs";
import type { DurableDocumentStore } from "./documentStore.js";
import type { RoomAccessService } from "./membership.js";
import { FixedWindowRateLimiter } from "./rateLimit.js";
import type { ControlPlaneHandler } from "./controlPlane.js";
import { sanitizeAwarenessStates } from "./awarenessPolicy.js";
import { AuthorizationChangedCloseError } from "./errors.js";
import type { CollaborationUpdateBus } from "./updateBus.js";
import { randomUUID } from "node:crypto";

export const DEFAULT_MAX_PAYLOAD_BYTES = 512 * 1024;
export const DEFAULT_MAX_MESSAGES_PER_MINUTE = 1_200;

export type CollaborationServerOptions = {
  access: RoomAccessService;
  documents: DurableDocumentStore;
  port?: number;
  maxPayloadBytes?: number;
  maxMessagesPerMinute?: number;
  now?: () => number;
  onMessageHandled?: (session: CollaborationSession, update: Uint8Array) => void;
  onAuthorizationChanged?: (session: CollaborationSession) => void;
  controlPlane?: ControlPlaneHandler;
  updateBus?: CollaborationUpdateBus;
  instanceId?: string;
  onUpdateBusError?: (error: unknown, roomId: string) => void;
};

export function createCollaborationServer(
  options: CollaborationServerOptions,
): Server<CollaborationSession> {
  const maxPayloadBytes = options.maxPayloadBytes ?? DEFAULT_MAX_PAYLOAD_BYTES;
  const limiter = new FixedWindowRateLimiter(
    options.maxMessagesPerMinute ?? DEFAULT_MAX_MESSAGES_PER_MINUTE,
    60_000,
    options.now,
  );
  const awarenessClientIds = new Map<string, Set<number>>();
  const roomBusSubscriptions = new Map<
    string,
    {
      references: number;
      pending: Promise<() => Promise<void>> | undefined;
      unsubscribe: (() => Promise<void>) | undefined;
      closing: Promise<void> | undefined;
    }
  >();
  const roomBySocket = new Map<string, string>();
  const wrappedDocuments = new WeakSet<object>();
  const instanceId = options.instanceId ?? randomUUID();
  let server: Server<CollaborationSession>;

  const acquireRoomBusSubscription = async (roomId: string): Promise<void> => {
    if (!options.updateBus) return;
    let state = roomBusSubscriptions.get(roomId);
    if (!state) {
      state = { references: 0, pending: undefined, unsubscribe: undefined, closing: undefined };
      roomBusSubscriptions.set(roomId, state);
    }
    if (state.closing) {
      await state.closing;
      return acquireRoomBusSubscription(roomId);
    }
    state.references += 1;
    if (state.unsubscribe) return;
    if (!state.pending) {
      const subscription = options.updateBus.subscribe(roomId, instanceId, (update) => {
        const document = server.hocuspocus.documents.get(roomId);
        if (document) Y.applyUpdate(document, update, { source: "redis" });
      });
      state.pending = subscription;
      subscription.then(
        (unsubscribe) => {
          if (roomBusSubscriptions.get(roomId) !== state) return;
          state!.unsubscribe = unsubscribe;
        },
        () => {
          if (roomBusSubscriptions.get(roomId) === state) roomBusSubscriptions.delete(roomId);
        },
      );
    }
    state.unsubscribe = await state.pending;
    state.pending = undefined;
  };

  const releaseRoomBusSubscription = async (roomId: string): Promise<void> => {
    const state = roomBusSubscriptions.get(roomId);
    if (!state) return;
    state.references = Math.max(0, state.references - 1);
    if (state.references > 0) return;
    state.closing = (async () => {
      const unsubscribe = state!.unsubscribe ?? (state!.pending ? await state!.pending : undefined);
      if (roomBusSubscriptions.get(roomId) !== state || state!.references > 0) return;
      roomBusSubscriptions.delete(roomId);
      state!.pending = undefined;
      state!.unsubscribe = undefined;
      await unsubscribe?.();
    })();
    try {
      await state.closing;
    } finally {
      state.closing = undefined;
    }
  };

  server = new Server<CollaborationSession>({
    port: options.port ?? 1234,
    // The executable owns process signals. Library instances are also created
    // in tests and embedded runtimes, where global listeners would accumulate.
    stopOnSignals: false,
    quiet: true,
    debounce: 1_000,
    maxDebounce: 5_000,
    websocketOptions: { maxPayload: maxPayloadBytes },
    maxUnauthenticatedQueueSize: maxPayloadBytes,
    maxUnauthenticatedQueueMessages: 32,
    maxPendingDocuments: 1,
    async onRequest({ request, response }) {
      if (await options.controlPlane?.(request, response)) {
        return Promise.reject(null);
      }
    },
    async onAuthenticate({ token, documentName, connectionConfig, socketId }) {
      const session = await options.access.authenticate(token, documentName);
      await acquireRoomBusSubscription(session.roomId);
      roomBySocket.set(socketId, session.roomId);
      const initializationPending = await options.access.roomInitializationPending(session.roomId);
      const initializationGranted = await options.access.claimRoomInitialization(session, socketId);
      connectionConfig.readOnly =
        !(await options.access.canWrite(session)) ||
        (initializationPending && !initializationGranted);
      return { ...session, initializationGranted };
    },
    async beforeHandleMessage({ context, connection, socketId, update }) {
      limiter.consume(socketId);
      if (update.byteLength > maxPayloadBytes) throw new Error("payload_too_large");
      const membership = await options.access.reauthorize(context);
      connection.readOnly =
        membership.role === "viewer" ||
        ((await options.access.roomInitializationPending(context.roomId)) &&
          !context.initializationGranted);
      if (membership.revision !== context.membershipRevision || membership.role !== context.role) {
        options.onAuthorizationChanged?.(context);
        throw new AuthorizationChangedCloseError();
      }
    },
    async beforeHandleAwareness({ context, states, socketId }) {
      if (!context) return;
      const membership = await options.access.reauthorize(context);
      let clientIds = awarenessClientIds.get(socketId);
      if (!clientIds) {
        clientIds = new Set();
        awarenessClientIds.set(socketId, clientIds);
      }
      sanitizeAwarenessStates(states, context, membership.role, clientIds);
    },
    async afterHandleMessage({ context, update, socketId }) {
      await options.access.completeRoomInitialization(context, socketId);
      await options.onMessageHandled?.(context, update);
    },
    async afterLoadDocument({ document, documentName }) {
      if (!options.updateBus || wrappedDocuments.has(document)) return;
      wrappedDocuments.add(document);
      const updateBus = options.updateBus;
      const publish = document.callbacks.onUpdate;
      document.callbacks.onUpdate = (changedDocument, origin, update) => {
        publish(changedDocument, origin, update);
        if (!isTransactionOrigin(origin) || origin.source !== "connection") return;
        void updateBus.publish(documentName, instanceId, update).catch((error) => {
          options.onUpdateBusError?.(error, documentName);
        });
      };
    },
    async onDisconnect({ socketId }) {
      options.access.releaseInitialization(socketId);
      limiter.release(socketId);
      awarenessClientIds.delete(socketId);
      const roomId = roomBySocket.get(socketId);
      roomBySocket.delete(socketId);
      if (roomId) await releaseRoomBusSubscription(roomId);
    },
    async afterUnloadDocument({ documentName }) {
      // Hocuspocus unloads only after the last active room user disconnects.
      // The per-socket release above is the source of truth; this hook is kept
      // as a safety net for direct/document lifecycle churn.
      if (!options.updateBus) return;
      const state = roomBusSubscriptions.get(documentName);
      if (state?.references === 0) await releaseRoomBusSubscription(documentName);
    },
    async onLoadDocument({ documentName }) {
      return (await options.documents.read(documentName)) ?? undefined;
    },
    async onStoreDocument({ document, documentName }) {
      // Persist the compact Yjs binary state only. Awareness remains session-scoped.
      await options.documents.write(documentName, Y.encodeStateAsUpdate(document));
    },
  });
  const destroy = server.destroy.bind(server);
  server.destroy = async () => {
    await destroy();
    await Promise.all(
      [...roomBusSubscriptions.values()].map(async (state) => {
        const unsubscribe = state.unsubscribe ?? (state.pending ? await state.pending : undefined);
        await unsubscribe?.();
      }),
    );
    roomBusSubscriptions.clear();
    roomBySocket.clear();
    await options.updateBus?.close();
  };
  return server;
}
