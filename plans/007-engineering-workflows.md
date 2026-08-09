# Plan 007: Add professional engineering workflows and scale gates

> **Executor instructions**: Add only workflows backed by correctness fixtures and measured scale.
> Do not label pedagogical approximations as signoff analysis.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- packages apps/web/src crates docs`

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: plans 004 and 005
- **Category**: direction, performance
- **Planned at**: commit `cea6c168`, 2026-08-09

## Steps

1. Define supported professional scope: synthesizable digital logic education/prototyping, not analog,
   PCB layout, or timing signoff. Put limitations in import/export diagnostics and documentation.
2. Add first-class buses, parameters, reusable modules, structured ports, clock/reset domains, assertions,
   testbenches, truth tables, waveforms, breakpoints, and searchable signal hierarchy.
3. Add Verilog/SystemVerilog import for a documented synthesizable subset using a real parser. Preserve
   unsupported constructs in a structured report; never silently drop them.
4. Expand Logisim compatibility using a weighted fixture corpus and round-trip reports.
5. Add ERC/lint diagnostics: unconnected pins, multiple drivers, width mismatch, combinational loops,
   floating nets, clock misuse, unreachable outputs, and unsupported export semantics.
6. Establish performance fixtures at 1k, 10k, and 100k components. Add worker-based simulation,
   spatial indexing, incremental scene updates, virtualization, and cancellation where measurements justify.
7. Validate desktop project recovery, atomic saves, backups, crash restoration, and external git-friendly export.
8. Allowlist `http:` and `https:` before Electron `shell.openExternal`; reject other protocols.

## Done criteria

- [ ] Supported HDL import/export fixtures round-trip with documented equivalence.
- [ ] Logisim corpus reports exact/equivalent/approximated/unsupported without silent loss.
- [ ] ERC diagnostics link to and select offending objects.
- [ ] 10k-component editing stays interactive and simulation meets a recorded latency budget.
- [ ] 100k-component projects open without crashing; degraded operations are explicit.
- [ ] Crash recovery restores the last durable checkpoint in desktop and web.
- [ ] Electron external navigation rejects non-web protocols.

## STOP conditions

- A parser is proposed as regex/string manipulation for HDL or XML semantics.
- Performance work lacks a reproducible benchmark before and after.
- A professional claim depends on a teaching-only approximation.

