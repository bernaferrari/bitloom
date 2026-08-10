import { Server } from "@hocuspocus/server";
import type { CollaborationSession } from "@signal-foundry/collab";
import * as Y from "yjs";
import type { DurableDocumentStore } from "./documentStore.js";
import type { RoomAccessService } from "./membership.js";
import { FixedWindowRateLimiter } from "./rateLimit.js";
import type { ControlPlaneHandler } from "./controlPlane.js";
import { sanitizeAwarenessStates } from "./awarenessPolicy.js";
import { AuthorizationChangedCloseError } from "./errors.js";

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
};

export function createCollaborationServer(options: CollaborationServerOptions): Server<CollaborationSession> {
  const maxPayloadBytes = options.maxPayloadBytes ?? DEFAULT_MAX_PAYLOAD_BYTES;
  const limiter = new FixedWindowRateLimiter(
    options.maxMessagesPerMinute ?? DEFAULT_MAX_MESSAGES_PER_MINUTE,
    60_000,
    options.now,
  );
  const awarenessClientIds = new Map<string, Set<number>>();

  return new Server<CollaborationSession>({
    port: options.port ?? 1234,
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
      const initializationPending = await options.access.roomInitializationPending(session.roomId);
      const initializationGranted = await options.access.claimRoomInitialization(session, socketId);
      connectionConfig.readOnly = !(await options.access.canWrite(session))
        || (initializationPending && !initializationGranted);
      return { ...session, initializationGranted };
    },
    async beforeHandleMessage({ context, connection, socketId, update }) {
      limiter.consume(socketId);
      if (update.byteLength > maxPayloadBytes) throw new Error("payload_too_large");
      const membership = await options.access.reauthorize(context);
      connection.readOnly = membership.role === "viewer"
        || ((await options.access.roomInitializationPending(context.roomId))
          && !context.initializationGranted);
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
      options.onMessageHandled?.(context, update);
    },
    async onDisconnect({ socketId }) {
      options.access.releaseInitialization(socketId);
      limiter.release(socketId);
      awarenessClientIds.delete(socketId);
    },
    async onLoadDocument({ documentName }) {
      return await options.documents.read(documentName) ?? undefined;
    },
    async onStoreDocument({ document, documentName }) {
      // Persist the compact Yjs binary state only. Awareness remains session-scoped.
      await options.documents.write(documentName, Y.encodeStateAsUpdate(document));
    },
  });
}
