import { Server } from "@hocuspocus/server";
import type { CollaborationSession } from "@signal-foundry/collab";
import * as Y from "yjs";
import type { DurableDocumentStore } from "./documentStore.js";
import type { RoomAccessService } from "./membership.js";
import { FixedWindowRateLimiter } from "./rateLimit.js";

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
};

export function createCollaborationServer(options: CollaborationServerOptions): Server<CollaborationSession> {
  const maxPayloadBytes = options.maxPayloadBytes ?? DEFAULT_MAX_PAYLOAD_BYTES;
  const limiter = new FixedWindowRateLimiter(
    options.maxMessagesPerMinute ?? DEFAULT_MAX_MESSAGES_PER_MINUTE,
    60_000,
    options.now,
  );

  return new Server<CollaborationSession>({
    port: options.port ?? 1234,
    quiet: true,
    debounce: 1_000,
    maxDebounce: 5_000,
    websocketOptions: { maxPayload: maxPayloadBytes },
    maxUnauthenticatedQueueSize: maxPayloadBytes,
    maxUnauthenticatedQueueMessages: 32,
    maxPendingDocuments: 1,
    async onAuthenticate({ token, documentName, connectionConfig }) {
      const session = await options.access.authenticate(token, documentName);
      connectionConfig.readOnly = !(await options.access.canWrite(session));
      return session;
    },
    async beforeHandleMessage({ context, connection, socketId, update }) {
      limiter.consume(socketId);
      if (update.byteLength > maxPayloadBytes) throw new Error("payload_too_large");
      const membership = await options.access.reauthorize(context);
      connection.readOnly = membership.role === "viewer";
    },
    async afterHandleMessage({ context, update }) {
      options.onMessageHandled?.(context, update);
    },
    async onDisconnect({ socketId }) {
      limiter.release(socketId);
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
