# Plan 002: Consolidate editor and content ownership

> **Executor instructions**: This is a behavior-preserving architecture plan.
> Land small extractions, keep all gates green after each step, and do not add
> curriculum topics, missions or systems while executing it.

- **Priority**: P0
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: `plans/001-restore-green-baseline.md`
- **Category**: tech debt, architecture, performance
- **Status**: PARTIAL — View/content extraction landed; coordinator ceiling and Plan 001 e2e gate remain open
- **Planned at**: commit `16f42a19`, 2026-08-21

## Why this matters

The codebase has strong package boundaries but serious concentration inside the
web product. `CircuitStudioApp.tsx` is 4,150 lines,
`CircuitStudioView.tsx` is 2,006, `foundryCurriculum.ts` is 39,501, and the two
quiz banks total 45,199 lines. These files raise review risk, make product
experiments expensive and encourage tests that validate inventory rather than
behavior.

## Current state and conventions

- `apps/web/src/editor/document/`, `simulation/`, `workspace/` and recent
  `studio*Owner.ts` modules show the preferred framework-light controller/port
  pattern.
- `apps/web/src/editor/CircuitStudioApp.tsx` still coordinates many feature
  owners and owns substantial product state.
- Content is executable TypeScript in a few enormous modules. The product needs
  structured, schema-validated datasets with stable IDs, not one file per item.
- `apps/web/scripts/check-editor-command-boundary.mjs` is an exemplar of an AST
  architecture ratchet; use structured checks only for actual boundaries.

## Scope

**In scope**:

- `apps/web/src/editor/CircuitStudioApp.tsx`
- `apps/web/src/editor/CircuitStudioView.tsx`
- Editor controller/owner modules and tests
- `apps/web/src/lib/foundryCurriculum.ts`, `quiz1Bank.ts`, `quiz2Bank.ts`
- New content schemas/loaders and generated validated data files
- Architecture and bundle ratchets

**Out of scope**:

- New content or changed learning answers
- Visual redesign
- Simulator, Logisim and collaboration protocol changes
- Framework migration

## Steps

### Step 1: Produce ownership and dependency maps

Use AST/import analysis to list state owners, effects, document mutations,
render sections and content consumers. Record the target owners in
`docs/architecture/` and identify characterization tests for each extraction.

**Verify**: the map accounts for every top-level reactive state/effect and every
direct child rendered by the two studio files.

### Step 2: Finish controller ownership

Extract one coherent responsibility per PR: document/session, canvas input,
selection/tools, simulation/debug, mission/progression, and chrome/dialogs.
Components receive stable typed ports and render state; controllers own effects
and cleanup. Preserve user-visible behavior and dataset contracts.

**Verify after each extraction**: targeted unit/rendered tests, web typecheck,
web lint and the critical browser project all pass.

### Step 3: Convert content to schema-validated data

Define schemas for lessons, missions, questions, translations, prerequisites
and grading metadata. Move bulk records to deterministic data modules or JSON
validated at build time. Keep authored algorithms and selectors in small
TypeScript modules. Add duplicate-ID, dangling-reference, locale and answer-key
validation.

**Verify**: corrupt one fixture in a temporary change and confirm validation
fails with the item ID and field path; revert the probe.

### Step 4: Add maintainability budgets

Ratchet production coordinator/view modules to <=2,000 lines initially and
content implementation modules to <=1,000 lines. Ratchet dependency direction
and forbid direct document mutation outside the adapter. Budgets should prevent
regression, not force meaningless file splitting.

**Verify**: `pnpm lint`, `pnpm typecheck`, full unit, rendered and critical E2E
all pass; production bundle does not grow.

## Done criteria

- [ ] No editor coordinator/view exceeds 2,000 lines. View is 1,651. App is frozen at 4,151 pending further extraction.
- [x] No bulk content implementation module exceeds 1,000 lines.
- [x] Curriculum and quiz records pass schema and reference validation. Pre-existing dangling skills / duplicate practice bankIds are warned, not renamed.
- [x] Existing stable content IDs and saved progress remain compatible.
- [ ] All Plan 001 gates remain green and bundle size is neutral or lower. Local e2e still unverified.

## STOP conditions

- An extraction requires changing persisted project/progress semantics.
- Content conversion changes ordering, IDs, correct answers or localization.
- File-size improvement is achieved only by opaque re-export chains.

## Maintenance notes

Future content work must add records through the validated schema. Future
editor work must name a single state/effect owner and use typed ports across
Solid component boundaries.
