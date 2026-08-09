# Plan 005: Rebuild the editor experience to a Figma-level interaction bar

> **Executor instructions**: Use the behavioral suite and visual review on every slice. Prioritize
> manipulation quality over decorative surfaces and curriculum volume.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- apps/web/src packages/ui packages/renderer`

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: plans 003 and 004
- **Category**: direction, accessibility, UI
- **Planned at**: commit `cea6c168`, 2026-08-09

## Product model

Use progressive disclosure, not separate toy and expert editors. The canvas and commands remain the
same; Student mode emphasizes guided tasks and safe defaults, while Engineer mode exposes properties,
timing, hierarchy, HDL, and diagnostics. Files remain interchangeable.

## Steps

1. Establish design tokens for typography, spacing, color, elevation, motion, hit targets, and density.
   Remove 8-10px instructional text and bring interactive targets to at least 44x44 CSS pixels on touch.
2. Build a quiet application shell: compact top toolbar, searchable component library, full-bleed canvas,
   properties inspector, layers/hierarchy panel, bottom simulation timeline, and contextual selection bar.
3. Implement Figma-class mechanics: precise zoom/pan, marquee and additive selection, alignment guides,
   distribution, duplicate drag, nested selection, context menus, command search, consistent shortcuts,
   paste-at-cursor, zoom-to-selection, and non-destructive inspector edits.
4. Redesign wiring: visible ports, magnetic connection targets, orthogonal route editing, junction rules,
   bus widths, named nets, invalid-connection preview, reroute handles, and keyboard wire creation.
5. Add object tree/table views so keyboard and screen-reader users can inspect components, pins, nets,
   values, errors, and hierarchy without relying on canvas pixels.
6. Add empty, loading, error, offline, conflict, read-only, and large-document states. Honor reduced motion.
7. Validate every viewport with Playwright screenshots and canvas pixel checks; fix overlap and truncation.

## Done criteria

- [ ] First-time users can build and simulate an inverter without opening documentation.
- [ ] Expert users can build a hierarchical sequential circuit using only keyboard plus property fields.
- [ ] All primary controls meet touch and contrast requirements.
- [ ] No normal application copy is below 12px; inputs are at least 16px on touch breakpoints.
- [ ] Desktop, laptop, tablet, and Deck screenshots pass visual review with no overlap.
- [ ] Lighthouse/axe report has no serious or critical violations in primary workflows.
- [ ] Usability benchmarks in plan 008 meet their target times and error rates.

## STOP conditions

- The redesign forks project formats or simulator behavior between modes.
- A visual change reduces discoverability or interaction performance to gain screenshot polish.
- Canvas content is treated as inherently inaccessible without an equivalent structured surface.

