# Plan 001: Upgrade dependencies and restore a trustworthy green baseline

> **Executor instructions**: Follow every step and verification in order. Do not add features.
> Update this plan's row in `plans/README.md` when all done criteria pass.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- package.json pnpm-lock.yaml packages/starlark-wasm apps/web/src/pages/HomePage.tsx apps/web/src/editor/CircuitStudioApp.tsx apps/web/src/editor/LabCoachDock.tsx packages/hdl/src/exportFormats.ts`

## Status

- **Priority**: P0
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: correctness, DX
- **Planned at**: commit `cea6c168`, 2026-08-09

## Why this matters

The app cannot compile or launch, root typechecking stops on a missing configuration, and 55
web test files fail. No redesign or dependency migration is credible until a clean checkout has
one reliable green command.

## Current state

- `packages/starlark-wasm/package.json:23` invokes a missing `tsconfig.json`.
- `apps/web/src/pages/HomePage.tsx:68` and `:154` declare `localeId` twice.
- `apps/web/src/editor/CircuitStudioApp.tsx:17858` has malformed JSX nesting.
- `apps/web/src/editor/LabCoachDock.tsx:826` has unmatched JSX.
- `packages/hdl/src/exportFormats.ts:98-103` has malformed braces in BLIF export.
- `pnpm typecheck`, `pnpm --filter @signal-foundry/web typecheck`, web tests, and Vite launch fail.

## Scope

**In scope**: the files above, directly failing tests, package/TypeScript configuration, and CI
commands required to make the root gate deterministic.

**Out of scope**: visual redesign, curriculum expansion, simulator behavior changes, and generated
marketing copy. A wholesale dependency upgrade is explicitly in scope by owner instruction.

## Steps

1. Record current `pnpm outdated -r`, typecheck, test, and build failures. Then run
   `pnpm update --latest -r` as explicitly required by the owner. Review every manifest and lockfile
   change; remove accidental or duplicate dependencies and document major-version migrations.
2. Add or correct the Starlark package TypeScript configuration using another workspace package
   as the pattern. Verify `pnpm --filter @signal-foundry/starlark-wasm typecheck` exits 0.
3. Repair all parser/type errors and upgrade-related API changes without deleting features. Verify
   web typecheck exits 0.
4. Fix the 55 current test failures by reconciling stale expectations with intended behavior;
   do not satisfy store-copy tests by stuffing keyword lists into marketing text. Delete or rewrite
   tests whose assertion has no behavioral product value. Verify web tests exit 0.
5. Run `pnpm check`. Fix root command ordering so it reaches every package and fails on any package.
6. Launch Vite and perform a manual smoke of Home, new project, place, wire, simulate, undo, save,
   reload, export. Record the commands and expected routes in `docs/BASELINE_SMOKE.md`.
7. Commit the complete green dependency baseline as one reviewed checkpoint. The commit message must
   state that it includes dependency upgrades plus baseline repairs and must not claim redesign work.

## Test plan

- Preserve meaningful domain tests.
- Add a regression test for BLIF XNOR output.
- Add a CI-contract test that enumerates workspace packages and confirms every declared typecheck
  command references an existing config.

## Done criteria

- [ ] `pnpm install --frozen-lockfile` exits 0 on a clean checkout.
- [ ] `pnpm check` exits 0.
- [ ] `pnpm --filter @signal-foundry/web test` reports zero failures.
- [ ] `pnpm --filter @signal-foundry/web build` exits 0.
- [ ] Vite loads Home and a project without console errors.
- [ ] `git diff --check` exits 0.

## STOP conditions

- A fix requires silently removing curriculum, project data, or simulator features.
- The intended behavior behind a failing assertion cannot be determined from code or ADRs.
- A dependency major upgrade requires an application redesign; defer it to its owning plan.
