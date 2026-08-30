# Plan 001: Restore one reproducible green baseline

> **Executor instructions**: Follow each step in order. Do not weaken a check,
> raise a debt ceiling, skip a failing package, or delete a meaningful test to
> obtain green output. Update this plan's row in `plans/README.md` when done.

- **Priority**: P0
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: correctness, tests, DX
- **Status**: PARTIAL — typed command boundary and automated gates pass; critical local e2e remains unverified
- **Planned at**: commit `16f42a19`, 2026-08-21; the worktree also contained
  extensive uncommitted user changes when this plan was written

## Why this matters

Comparative product ratings are meaningless while the candidate does not pass
its own architecture gate. On 2026-08-21, `pnpm typecheck` and the production
dependency audit passed, and Rust passed 27 tests, but `pnpm lint` failed because
new canvas modules called collaboration mutation functions outside the single
command adapter. A full web unit run was also too slow to treat casually as the
only feedback loop.

## Current state

- `apps/web/scripts/check-editor-command-boundary.mjs:5-25` names the mutation
  API and permits it only in `document/collabCommandPorts.ts` plus documented
  legacy ceilings.
- `apps/web/src/editor/circuitCanvasActions.ts:1-12,116-133` imports and calls
  `placeComponent` and `addWire` directly.
- `apps/web/src/editor/circuitCanvasMount.ts:1-15,41-47` directly seeds a Yjs
  document through the same functions.
- The repository convention is typed document commands through
  `apps/web/src/editor/document/collabCommandPorts.ts`; match that adapter.
- Root package scripts install/reconcile dependencies before commands in this
  environment. Do not launch multiple root `pnpm` commands concurrently.

## Commands

| Purpose          | Command                        | Expected result                                |
| ---------------- | ------------------------------ | ---------------------------------------------- |
| Typecheck        | `pnpm typecheck`               | exit 0                                         |
| Structural lint  | `pnpm lint`                    | exit 0; command boundary reports no regression |
| Unit tests       | `pnpm test`                    | exit 0; no failed project                      |
| Rust             | `cargo test -p simulator-core` | exit 0                                         |
| Rendered UI      | `pnpm test:rendered`           | exit 0                                         |
| Critical browser | `pnpm test:e2e:critical`       | exit 0                                         |
| Build            | `pnpm build`                   | exit 0 and bundle budget passes                |

## Scope

**In scope**:

- `apps/web/src/editor/circuitCanvasActions.ts`
- `apps/web/src/editor/circuitCanvasMount.ts`
- `apps/web/src/editor/document/`
- Focused tests for the two canvas modules and command adapter
- Root/web test scripts only if needed to create a fast deterministic PR tier

**Out of scope**:

- Raising mutation debt ceilings
- Feature, copy, visual or curriculum changes
- Rewriting the Yjs document model
- Broad formatting or dependency upgrades

## Steps

### Step 1: Route canvas mutations through typed commands

Inject the existing typed command port into the canvas action and mount
boundaries. Add explicit commands for seed batches only if the adapter lacks a
transactional equivalent. The canvas modules may plan interaction and request
commands; they must not import raw collaboration mutation functions.

**Verify**: `pnpm --filter @signal-foundry/web lint` exits 0.

### Step 2: Characterize creation, wiring, seeding and undo

Add behavior tests proving component placement, wire creation, initial seed
creation, one-step undo, persistence reload and viewer rejection. Model test
shape on existing `studioPlaceOps.test.ts` and document command tests.

**Verify**: targeted Vitest files pass, then `pnpm --filter @signal-foundry/web test` passes.

### Step 3: Establish fast and full gates

Measure package durations. Keep `pnpm check` as the release gate, but add or
document a deterministic fast PR command that covers typecheck, structural
ratchets and high-risk unit tests without duplicating dependency installation.
Do not reduce full-suite coverage.

**Verify**: run the fast gate twice and the full command table once from the
same clean dependency state; all runs exit 0.

- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` (after Icarus `-V` detection),
      `pnpm test:rendered`, `pnpm build`, and Rust all exit 0.
- [ ] `pnpm test:e2e:critical` — blocked in this environment by Playwright
      `spawn Unknown system error -88` after Chromium install; CI still runs it.
- [x] `rg -n 'placeComponent|addWire' apps/web/src/editor/circuitCanvas{Actions,Mount}.ts`
      finds no raw mutation imports or calls.
- [x] No architecture ceiling was increased.
- [x] CI runs the same commands from a frozen install. Fast PR gate: `pnpm check:pr`.

## STOP conditions

- An in-scope file has been removed or replaced since this plan was written.
- The typed adapter cannot express seeding atomically without a schema change.
- Green output would require weakening a gate or touching curriculum/game code.

## Maintenance notes

Every new editor surface must receive typed command ports at construction time.
Run root pnpm verification sequentially in local automation to avoid workspace
symlink races.
