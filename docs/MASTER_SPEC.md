# Circuit Studio — legacy architecture specification

**Status:** Historical architecture reference; not authoritative for product identity or release claims. ADR 0004 is the accepted authority for the One core / Play / Studio / Classroom experience boundary. ADR 0003 remains evidence for the retained fantasy, loop, pillars, and non-goals, subject to ADR 0004's supersession notes. Where this document conflicts with either accepted ADR, the ADR wins.
**Product:** Browser-first collaborative circuit platform (better Logisim for 2026).  
**License:** MIT. Clean-room relative to GPLv3 Logisim-evolution.

## 1. Product vision

A Figma-inspired circuit studio that is:

- **Easy** — direct manipulation, multiplayer cursors, instant undo, beautiful defaults.
- **Correct** — four-state simulation, deterministic codecs, hierarchical truth.
- **Collaborative** — Yjs CRDT project documents, offline-first, soft locks.
- **Compatible** — formal Logisim / Logisim-evolution import program with classification.
- **Safe with AI** — typed tools on proposal documents only; never raw JSON/XML edits.

Primary surfaces: browser SPA (canonical) and Electron desktop (same app + native bridges).

## 2. Locked architecture decisions

### 2.1 Platform

- Browser product is fully functional without Electron.
- Electron wraps the shared app for local files, Git, keychains, toolchains, local models, native simulator bindings.
- Renderer never receives generic filesystem, shell, Git, or process APIs.

### 2.2 Frontend

- TypeScript strict mode, SolidJS, Vite.
- Shared packages for domain logic; UI stays thin.
- Accessibility is core behavior (keyboard, focus, axe, themes).

### 2.3 Collaboration (Yjs)

Canonical durable state lives in Yjs:

- Root project document.
- One Yjs subdocument per circuit.
- `Y.Text` for VHDL, Verilog, Starlark, tests, docs.
- `Y.Map` collections for normalized circuit objects.
- Awareness: cursors, selections, viewports, drag previews, soft locks.
- IndexedDB offline persistence.
- Per-user undo via transaction origins.
- WebSocket provider abstraction; snapshot compaction.

**Excluded from Yjs:** transient simulator values, rendering caches, presence-only ephemera in durable snapshots.

### 2.4 Simulator

Clean-room Rust engine compiled to:

- WASM (browser)
- Native Node bindings (Electron)
- Native CLI
- Hosted runners

Capabilities: four-state `0|1|X|Z`, drive resolution & contention provenance, arbitrary-width bit vectors, event-driven incremental sim, deterministic delta cycles, sequential reset semantics, oscillation localization, hierarchical source maps, waveforms, breakpoints, snapshots, time-travel, causal explanations, browser/native/CLI trace equivalence.

### 2.5 Rendering

- Custom retained scene graph on Canvas 2D first.
- Spatial index, viewport culling, orthogonal wires, shared symbol primitives.
- SVG export.
- DOM overlays only for text editing and accessible controls.
- Replaceable backend (WebGL2 later).
- Circuit model is not coupled to SVG DOM nodes.

### 2.6 Languages (order)

1. Visual circuit model
2. Starlark generators
3. VHDL entities & structural export
4. Isolated VHDL simulation
5. Verilog
6. Synthesizable SystemVerilog
7. Optional MyHDL bridge
8. BLIF & interchange

Starlark is the native generator language (deterministic, hermetic, safe).  
MyHDL is optional isolated Python — not a core browser dependency.

### 2.7 History triad

1. **Per-user undo** — local editing transactions.
2. **Figma-style versions** — auto checkpoints, named versions, restore, product branches.
3. **Git** — deterministic folder export, commits, PRs, semantic merges.

Native Git layout:

```text
project/
  circuit-project.json
  circuits/
  sources/
  generators/
  tests/
  assets/
  docs/
  compatibility/
```

### 2.8 Safe AI circuit generation

Agents never edit raw project JSON or `.circ` under normal operation.

1. Pin base project version.
2. Isolated proposal Yjs document.
3. Bounded circuit summary.
4. Typed inspection/editing tools only.
5. Compile.
6. Run relevant tests.
7. Semantic circuit diff.
8. Ghost components / rewired paths.
9. Accept all / selected / revise / reject.
10. Apply as labeled undoable transaction.

Agent roles (least privilege): Builder, Debugger, Teacher, Verifier, Refactorer, Layout, HDL, Compatibility, Reviewer.

OpenCode is used only behind a narrow `AgentRuntime` adapter (providers, sessions, streaming, tools, permissions, MCP). Circuit editor, simulator, project model, Yjs, and history do **not** depend on OpenCode internals.

### 2.9 Logisim compatibility program

Formal program (not a side hack):

- Classic Logisim + Logisim-evolution profiles.
- Secure XML/archive parsing.
- Circuit/component/wire/hierarchy/property import.
- Memory, custom appearances, embedded VHDL, board maps.
- Unknown attribute/XML preservation; external JAR black boxes.
- Navigable import reports; strict + best-effort export.
- Round-trip preservation; independent behavioral fixtures; weighted parity dashboard.

Classification per object: **Exact | Equivalent | Approximated | Opaque-preserved | Unsupported**.  
Nothing may disappear silently.

**Provenance:** Logisim-evolution is GPLv3. This project is MIT. Never copy, translate, or adapt upstream source, tests, artwork, or icons. TTL and standardized hardware use independent datasheet pinout/truth fixtures — not copyrighted datasheet reproduction.

## 3. Domain model (core)

### 3.1 Identity

- All durable objects use ULID-like stable string IDs (`cs_` prefix for product objects).
- Schema version integers on every serialized root.
- Zero-diff no-op export: serialize(parse(x)) === x for canonical form.

### 3.2 Project

```ts
Project {
  schemaVersion: number
  id: ProjectId
  name: string
  createdAt: string // ISO-8601
  updatedAt: string
  circuits: CircuitSummary[]
  activeCircuitId?: CircuitId
  metadata: Record<string, unknown>
}
```

### 3.3 Circuit

Normalized objects:

- `components: Map<ComponentId, ComponentInstance>`
- `wires: Map<WireId, Wire>`
- `nets: Map<NetId, Net>` (derived or stored — M1 decides with ADR)
- `ports`, `labels`, `documentation` objects as needed

Component instance: type id, position, rotation, properties, pin bindings.

### 3.4 Logic values

Four-state: `0 | 1 | X | Z` with drive strengths in the simulator (M2).

## 4. Security & privacy

- CSP on web shell.
- No eval of untrusted project scripts in the renderer.
- Starlark sandbox (later).
- Logisim XML parsed with hardened limits (entity expansion denied, size caps).
- Secrets only in OS keychain / user provider config — never in project docs.
- Permission model: viewer / editor / owner enforced client + server.

## 5. Quality gates (global)

Release blocked without evidence for:

- Security (parser, CSP, permission enforcement)
- Accessibility (keyboard, focus, axe on primary flows)
- Compatibility (no silent loss; classification coverage)
- Performance (editor FPS, sim step budgets — thresholds in manifest)
- Parity (weighted component/sim score)
- Determinism (codec + sim traces)

## 6. Milestone M0 exit criteria

See `docs/milestones/M0.md`. Summary:

- [ ] Manifest validates against schema
- [ ] Traceability + ADR + dependency graph generated
- [ ] Monorepo builds (packages + web)
- [ ] Core project model: create, validate, canonicalize, round-trip
- [ ] Web smoke app loads and shows project shell
- [ ] Electron smoke shell loads shared app
- [ ] CI script: validate + typecheck + test + build
- [ ] No GPL contamination

## 7. Non-goals (M0)

- Full editor tools, multiplayer, simulator, Logisim import, AI agents.
- Implementing all 82 screens or 416 components.

## 8. UX principles (Figma-inspired)

- Infinite canvas feel with crisp grid and zoom.
- Multiplayer presence as first-class.
- Non-destructive history (versions) alongside undo.
- Properties in context; library is searchable and visual.
- Empty/loading/error/offline/permission states on every surface.
- Delight through motion restraint, clarity, and fast feedback — not chrome noise.
