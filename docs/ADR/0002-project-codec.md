# ADR-0002: Deterministic project JSON codec

- **Status:** Accepted
- **Date:** 2026-07-14
- **Milestone:** M0
- **Requirements:** FR-010, FR-011, FR-012, FR-013, FR-014

## Context

Git history, collaborative snapshots, and AI proposals all require a stable
serialization of project structure. Non-deterministic key order or floating
timestamps would create noisy diffs and break zero-diff round-trips.

## Decision

- Schema version integer on every project root (`schemaVersion: 1` at M0)
- Branded string IDs (`cs_…` ULID-style)
- Canonical JSON: sorted object keys, stable array order by id, LF newlines,
  no insignificant whitespace variance in `serializeCanonical`
- `createEmptyProject`, `validateProject`, `parseProject`, `serializeCanonical`
- Transient fields (sim, selection, viewport) never appear in the codec

## Alternatives considered

1. Binary CRDT blobs only — rejected for Git readability
2. Unsorted `JSON.stringify` — rejected for zero-diff guarantee

## Consequences

+ Zero-diff no-op exports  
+ Clear migration path via schema version  
− Must update fixtures on every schema bump  

## Migration & test impact

M0 fixtures under `packages/project-model/src/__fixtures__`.  
Property: `parse(serialize(p))` deep-equals canonical form of `p`.

## Supersedes

None.
