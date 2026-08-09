# Plan 002: Replace source contracts with behavioral quality gates

> **Executor instructions**: Do not mass-delete tests. Classify them, preserve valuable domain
> invariants, and replace UI source inspection with rendered behavior. Update the index when done.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- apps/web/src apps/web/package.json package.json .github/workflows`

## Status

- **Priority**: P0
- **Effort**: L
- **Risk**: MED
- **Depends on**: `plans/001-green-baseline.md`
- **Category**: tests, DX
- **Planned at**: commit `cea6c168`, 2026-08-09

## Why this matters

At audit time, 1,137 of 1,653 web test files read source text and zero rendered DOM interaction
tests were found. This permits thousands of green tests while the application is syntactically
broken. Tests must represent user-observable behavior and domain truth.

## Scope

**In scope**: Vitest configuration, a Solid-compatible rendering test utility, browser E2E setup,
CI, test classification, and tests for primary workflows.

**Out of scope**: changing product behavior only to make tests easier, visual redesign, remote collab.

## Steps

1. Add testing-library style Solid DOM tests and Playwright browser tests. Configure stable test IDs
   only at interaction boundaries, not on every element.
2. Add a test inventory script that reports domain unit, rendered component, browser E2E, source
   contract, and documentation contract counts. Fail CI when a new UI source contract is added.
3. Implement browser tests for: first launch, new project, place/connect/simulate, selection and
   multi-selection, copy/paste, undo/redo, save/reload, hierarchy entry/exit, import report, HDL export,
   keyboard-only path, and reduced motion.
4. Convert the highest-risk source contracts for `CircuitStudioApp`, Home, mission dock, settings,
   and accessibility into rendered or browser tests. Retain source inspection only for packaging
   policy and static documentation rules, in a clearly named `contracts/static` directory.
5. Add axe checks and screenshot baselines at 1440x900, 1024x768, 800x1280, and 1280x800.
6. Split CI into fast domain tests, rendered tests, browser smoke, Rust differential tests, and build.

## Done criteria

- [ ] `pnpm check` exits 0.
- [ ] Browser smoke passes in CI and locally.
- [ ] Every primary workflow above has at least one behavioral test.
- [ ] UI source-reading tests are reduced by at least 80%; remaining ones are classified and justified.
- [ ] CI rejects newly added unclassified source-contract tests.
- [ ] Accessibility and screenshot reports are saved as CI artifacts.

## STOP conditions

- Browser tests require production code sleeps or timing hacks.
- A workflow cannot be tested without reaching through module-private state; expose a user command
  or stable public boundary instead of exporting internals solely for tests.

