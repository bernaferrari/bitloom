# Plan 003: Extract a maintainable editor kernel

> **Executor instructions**: Use incremental extraction. Keep the app runnable after each slice.
> Do not rewrite the document schema and UI simultaneously.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- apps/web/src/editor packages/collab packages/renderer`

## Status

- **Priority**: P0
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: plans 001 and 002
- **Category**: tech debt, architecture
- **Planned at**: commit `cea6c168`, 2026-08-09

## Why this matters

`CircuitStudioApp.tsx` is about 19,000 lines and owns unrelated state machines. Figma-level editor
quality requires independently testable commands, gestures, document state, simulation state, and
panels. This plan creates those boundaries without discarding the working project and renderer core.

## Target architecture

- `editor/document/`: Yjs-backed document adapter and schema migrations.
- `editor/commands/`: typed commands for insert, connect, transform, group, hierarchy, and history.
- `editor/selection/`: selection model, hit testing, marquee, keyboard traversal.
- `editor/gestures/`: pointer state machine for pan, drag, wire, resize, and comments.
- `editor/simulation/`: simulation session and signal presentation adapter.
- `editor/workspace/`: layout state, panels, menus, and command palette.
- `editor/features/`: missions, HDL, import, collaboration, and teaching as plug-in feature surfaces.

## Steps

1. Write characterization tests for document commands and pointer gesture transitions.
2. Introduce a typed `EditorCommand` dispatcher. Route undoable mutations through it while keeping
   Yjs as the storage and transaction layer.
3. Extract selection/hit testing, viewport/camera, and gesture state machines with no Solid imports.
4. Extract simulation session and presentation state; the UI consumes snapshots and commands.
5. Extract panels one at a time. No extracted TSX component may exceed 600 lines without a written
   exception; non-generated domain modules should stay below 1,000 lines.
6. Move large static curriculum/quiz data into validated data files or generated modules with source
   schemas. Keep authoring sources reviewable and generated output clearly marked.
7. Reduce `CircuitStudioApp.tsx` to workspace composition, route bindings, and error boundaries.

## Done criteria

- [ ] Existing browser workflows pass after every extraction slice.
- [ ] `CircuitStudioApp.tsx` is under 1,500 lines.
- [ ] Pointer, selection, document, and simulation kernels have no UI-framework dependencies.
- [ ] Every document mutation is represented by a typed command and covered by undo/redo tests.
- [ ] No circular package dependencies are introduced.
- [ ] `pnpm check` and browser smoke pass.

## STOP conditions

- Extraction changes persisted project semantics without a migration and compatibility fixture.
- A feature requires direct Yjs mutation from a panel after the command boundary is introduced.
- The executor proposes a second editor state store that can diverge from the document adapter.

