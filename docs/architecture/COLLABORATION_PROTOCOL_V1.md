# Collaboration Protocol V1

## Boundary

`@signal-foundry/collab` owns browser-safe document, awareness, persistence, and provider contracts. Local mode composes IndexedDB with BroadcastChannel and remains fully writable without a server.

`@signal-foundry/collab-server` is the Node.js security boundary. It owns signed credentials, live room membership, Hocuspocus hooks, limits, and durable binary Yjs storage. Studio controls may explain a role, but they are not authorization controls.

## Identity and credentials

An invite is not an identity credential. Invite acceptance requires an independently authenticated user ID. V1 signs compact JSON claims with HMAC-SHA-256, validates their complete shape, and rejects expiry, tampering, room mismatch, revoked invites, and invites whose issuing owner has lost authority.

The server issues a short-lived room session credential only after a live membership lookup. Role is deliberately absent from that credential. `onAuthenticate` and every inbound document message query current membership, so role changes and revocation take effect without waiting for token expiry. A viewer connection is marked read-only by Hocuspocus; a demoted connection is changed to read-only before its next message is handled.

## Data lifecycle

- Documents are stored as Yjs binary state. Storage never converts the document to application JSON.
- Writes use a temporary file and atomic rename. A restarted store reads the identical bytes.
- Hocuspocus `onStoreDocument` encodes a compact state checkpoint on its bounded debounce.
- Awareness is session state and is never passed to the document store.
- IndexedDB remains the device-local recovery source and can operate alongside the remote provider.

## Resource limits

V1 sets WebSocket `maxPayload` to 512 KiB and repeats that check before handling authenticated messages. A per-socket fixed-window limit defaults to 1,200 messages per minute.

The published `@hocuspocus/server@4.1.0` package installed in this workspace does not expose the documented `maxUnauthenticatedQueueSize`, `maxUnauthenticatedQueueMessages`, or `maxPendingDocuments` configuration fields in its types or runtime bundle. The transport integration must enforce equivalent cumulative pre-authentication limits before production deployment. A single-message payload cap alone is not considered sufficient.

## Required next gates

1. Add durable membership/invite storage and authenticated HTTP join/invite/revoke endpoints.
2. Exercise owner, editor, and viewer behavior over raw Hocuspocus v4 WebSocket messages, including viewer mutation rejection and client rollback.
3. Prove two independent browser contexts converge, offline changes converge after reconnect, and server restart retains exact topology.
4. Add the remote provider adapter with `sessionAwareness`, explicit connection states, and deterministic local fallback.
5. Integrate accessible Studio room/share/presence UI only after the protocol gates pass.
