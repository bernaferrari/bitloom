# Plan 006: Add production-grade collaboration

> **Executor instructions**: Preserve offline-first local editing. Remote collaboration is an adapter,
> not a requirement for opening or editing a local project.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- packages/collab apps/web/src/editor apps/desktop`

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: plans 003 and 005
- **Category**: direction, security
- **Planned at**: commit `cea6c168`, 2026-08-09

## Steps

1. Define a provider interface around the existing Yjs document: local persistence, BroadcastChannel,
   authenticated WebSocket room, awareness, reconnect, and snapshot recovery.
2. Add identity, project ownership, editor/viewer roles, invitations, room authorization, and server-side
   access checks. Do not trust client role state.
3. Add remote cursor, selection, viewport-follow, comments/threads, mentions, resolved state, and presence.
4. Add durable checkpoints, reconnect/rebase tests, offline edit queues, duplicate-client handling, and
   conflict recovery without data loss.
5. Add rate limits, payload limits, schema validation, telemetry redaction, and abuse tests.
6. Keep export/import and full offline editing available without an account.

## Done criteria

- [ ] Two separate browser profiles on different devices edit one room in real time.
- [ ] Unauthorized users cannot read or mutate a room.
- [ ] Disconnect/reconnect and concurrent edits preserve all accepted operations.
- [ ] Viewer role cannot mutate through UI or protocol calls.
- [ ] Offline local projects work when the collaboration service is unavailable.
- [ ] Multi-client soak and property-based convergence tests pass.

## STOP conditions

- Authentication or authorization is enforced only in the renderer.
- Provider work requires feature panels to mutate Yjs directly rather than use editor commands.
- Remote failure can block access to an existing local project.

