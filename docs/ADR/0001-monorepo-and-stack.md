# ADR-0001: Monorepo layout and locked stack

- **Status:** Accepted
- **Date:** 2026-07-14
- **Milestone:** M0
- **Requirements:** FR-001, FR-002, FR-020, FR-023

## Context

Circuit Studio needs a browser-first product, Electron desktop, pure domain
packages, a future Rust simulator, and strict separation from AI runtime
internals. Empty multi-app sprawl without shared types would fragment codecs.

## Decision

- **pnpm workspaces** monorepo: `apps/*`, `packages/*`
- **TypeScript strict** shared via `tsconfig.base.json`
- **SolidJS + Vite** for web
- **Electron** wraps the same web UI; preload is a capability-limited bridge
- Domain packages: `core`, `project-model` (M0); `collab`, `renderer`,
  `simulator-*`, `agent-runtime` later
- Package manager: pnpm 11

## Alternatives considered

1. Nx/Turborepo heavy orchestration — deferred; pnpm scripts suffice for M0
2. React instead of SolidJS — rejected; locked to SolidJS ecosystem alignment
3. Tauri instead of Electron — rejected; Electron locked for OpenCode-shaped desktop path

## Consequences

+ Shared types and codecs across web/desktop  
+ Browser remains fully functional without Electron  
− Must discipline package boundaries so renderer never sees Node APIs  

## Migration & test impact

Greenfield. No migration. CI runs `pnpm ci`.

## Supersedes

None.
