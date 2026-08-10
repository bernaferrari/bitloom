# Collaboration Protocol V1

## Boundary

`@signal-foundry/collab` owns browser-safe document, awareness, persistence, and provider contracts. Local mode composes IndexedDB with BroadcastChannel and remains fully writable without a server.

Provider `remoteSynchronized` means a remote handshake completed. Local mode always reports it as false: opening a BroadcastChannel is useful readiness, but it is not a peer or durable-storage acknowledgement.

`@signal-foundry/collab-server` is the Node.js security boundary. It owns signed credentials, live room membership, Hocuspocus 4.5 hooks, limits, and durable binary Yjs storage. Studio controls may explain a role, but they are not authorization controls.

## Identity and credentials

An invite is not an identity credential. Invite acceptance requires an independently authenticated user ID. V1 signs compact JSON claims with HMAC-SHA-256, validates their complete shape, and rejects expiry, tampering, room mismatch, revoked invites, and invites whose issuing owner has lost authority.

The server issues a short-lived room session credential only after a live membership lookup. Role is deliberately absent from that credential. `onAuthenticate` and every inbound document message query current membership, so role changes and revocation take effect without waiting for token expiry. A viewer connection is marked read-only by Hocuspocus; a demoted connection is changed to read-only before its next message is handled.

## Data lifecycle

- Documents are stored as Yjs binary state. Storage never converts the document to application JSON.
- Writes use a temporary file and atomic rename. A restarted store reads the identical bytes.
- Hocuspocus `onStoreDocument` encodes a compact state checkpoint on its bounded debounce.
- Awareness is session state and is never passed to the document store.
- Membership revisions and invite revocations use a validated, mode-0600, atomic file store and survive process restart.
- IndexedDB remains the device-local recovery source and can operate alongside the remote provider.

## Resource limits

V1 sets WebSocket `maxPayload` to 512 KiB and repeats that check before handling authenticated messages. A per-socket fixed-window limit defaults to 1,200 messages per minute.

Hocuspocus 4.5 additionally limits unauthenticated buffering to 512 KiB, 32 messages, and one pending document per connection. Its absolute pre-authentication timeout prevents a client from extending that window with traffic.

## Required next gates

1. Add authenticated HTTP join/invite/revoke endpoints backed by the durable membership directory.
2. Complete owner, editor, and viewer raw WebSocket coverage, including a client-side viewer rollback strategy. The current transport test proves a live editor-to-viewer demotion rejects that same inbound update on the authoritative document.
3. Prove two independent browser contexts converge, offline changes converge after reconnect, and server restart retains exact topology.
4. Add the remote provider adapter with `sessionAwareness`, explicit connection states, and deterministic local fallback.
5. Integrate accessible Studio room/share/presence UI only after the protocol gates pass.
