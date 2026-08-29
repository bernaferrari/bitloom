# ULW-Research Brief

Core question: How do you incrementally extract a 5000+ line composition-root (CircuitStudioApp.tsx, 5325 LOC; CircuitStudioView.tsx ~1991 with a 352-key untyped ctx bag) into typed factory objects without cheating line-count gates?

Constraints from user:

- Goal: honestly under 3000 lines
- Task 191 must hit ≤4925 without moving the ctx literal
- Existing unused host files exist but App still has the bodies
- Need characterization-test-first extract, typed slices replacing ctx bag, wire-don't-grow-bag, failure modes, TDD extract-then-delete, verification commands

Note: product is SolidJS (not React) per README. Patterns still apply; cite Solid-specific seams where they differ.

Started: 2026-08-15 03:05:13 America/Sao_Paulo
