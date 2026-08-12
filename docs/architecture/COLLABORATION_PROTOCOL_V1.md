# Collaboration Protocol V1

## Boundary

`@signal-foundry/collab` owns browser-safe document, awareness, persistence, and provider contracts. Local mode composes IndexedDB with BroadcastChannel and remains fully writable without a server.

Provider `remoteSynchronized` means a remote handshake completed. Local mode always reports it as false: opening a BroadcastChannel is useful readiness, but it is not a peer or durable-storage acknowledgement.

`@signal-foundry/collab-server` is the Node.js security boundary. It owns signed credentials, live room membership, Hocuspocus 4.5 hooks, limits, and durable binary Yjs storage. Studio controls may explain a role, but they are not authorization controls.

## Identity and credentials

An invite is not an identity credential. Invite acceptance requires an independently authenticated user ID. V1 signs compact JSON claims with HMAC-SHA-256, validates their complete shape, and rejects expiry, tampering, room mismatch, revoked invites, and invites whose issuing owner has lost authority.

The HTTP control plane is Bearer-only and uses a distinct identity-session secret and claim type. It never accepts a user ID from a request body. Identity IDs and display names are NFC-normalized and reject control characters. Browser origins use an explicit allowlist; wildcard or credentialed CORS is not enabled. JSON routes require exact `Content-Type` and `Content-Length`, enforce a 16 KiB body limit, and return the same generic body for authentication and authorization failures. Invite acceptance writes consumption and membership in one atomic commit. Issued invites retain their room and inviter, so an owner cannot revoke an invite from another room.

Deployments may explicitly enable the origin-checked `/v1/identity/guest` bootstrap with `COLLAB_ALLOW_GUEST_IDENTITY=true`. It creates a server-generated UUID and short-lived signed identity from a bounded display name, with a separate per-address rate limit. The bootstrap also returns an opaque rotating recovery credential. Only its SHA-256 hash is stored in the durable guest directory; refresh atomically replaces the presented hash and rejects replay, cross-origin use, expiry, and revocation without accumulating terminal records. Studio stores the short-lived identity in session storage and the deliberate recovery credential in local storage, refreshes before expiry, and provides explicit export, recover, and leave-and-forget controls. Leave-and-forget first revokes room membership, refuses the final owner, then revokes the active recovery record before local credentials are removed.

Guest bootstrap is disabled by default and does not replace the injected `IdentityVerifier` boundary used by OIDC or another production identity system. Studio never exposes the administrative credential issuer. External identity integrations provide an asynchronous credential source rather than a captured token; Studio calls it for each control request and reconnect so the host application can refresh OIDC or equivalent sessions.

The server issues a short-lived room session credential only after a live membership lookup. Role is deliberately absent from that credential. The browser provider obtains tokens from a callback that reopens the authenticated session on reconnect and updates its visible role. `onAuthenticate` and every inbound document message query current membership, so role changes and revocation take effect without waiting for token expiry. A viewer connection is marked read-only by Hocuspocus; a demoted connection is changed to read-only before its next message is handled.

Working offline retains the room profile, membership credential, room marker, and current document so authorized owner/editor edits can reconnect. Leaving is a distinct authenticated operation: the server revokes the membership, refuses to remove the final owner, and only then does Studio clear the remote profile, awareness, and room marker.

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

## Presence policy

The server sanitizes presence payloads, bounds their size and client IDs, and replaces claimed user identity/name/role/color with values derived from the authenticated session and current membership. The color uses a deterministic accessible peer palette. Awareness remains nonpersistent and remote states are cleared when a provider disconnects or rebinds.

## Verified transport behavior

- A live editor-to-viewer demotion rejects that same inbound raw update on the authoritative Y.Doc.
- Viewer UI uses an isolated network document and a replaceable read-only mirror; a local mutation synchronously replaces the contaminated view from authoritative state. A live role revision closes the old connection, re-authenticates, and replaces a demoted editor's contaminated document from a fresh authoritative sync.
- Two independent providers converge, including concurrent offline/online edits after reconnect.
- A compact binary checkpoint reloads after server restart.
- Signed awareness identity reaches another provider without forwarding arbitrary client fields.

## Deployment scope

The signed verifier and atomic file stores are the single-node deployment
profile. Setting `COLLAB_REDIS_URL` switches the runtime to shared optimistic
membership transactions, merged Yjs checkpoints, and instance-tagged room
update propagation; the deployment contract and restore requirements are in
`docs/architecture/COLLABORATION_DEPLOYMENT.md`. Multi-instance production
still requires the host's external identity verifier, encrypted Redis
provisioning, backup/restore drills, and load evidence. Redis configuration
never silently falls back to local files.
