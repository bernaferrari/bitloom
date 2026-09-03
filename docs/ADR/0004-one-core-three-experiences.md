# ADR 0004 — One core, three experiences

## Status

Accepted (2026-09-03)

## Context

The product accumulated a game, a professional editor, and a learning system in one increasingly dense interface. The underlying circuit artifact, simulator, renderer, collaboration model, and Make Chip mechanic are valuable; the problem is how the product exposes them.

The reviewed product thesis is stronger when it does not ask one screen to explain every audience at once.

## Decision

> One circuit artifact, one simulator truth, and three deliberately different experiences: Play, Studio, and Classroom.

### Shared core

Every experience opens the same versioned `ProjectDocument` and circuit semantics. Presentation may change; logic truth does not. A project can be simulated, inspected, packaged with Make Chip, and moved between experiences without conversion.

The simulator, project model, collaboration foundation, renderer, and Make Chip system remain protected deep modules. Experience work composes around their public seams rather than forking or rewriting them.

### Play

Promise: **Make this machine work, then make it scale.**

Play foregrounds a concrete goal, visible signal consequences, a finite workload, and the next architectural decision. HDL, grading, collaboration administration, and curriculum terminology stay out of the first-hour path.

The authored opening is:

**Connect → invert → predict → repeat → Make Chip → run display work → raise demand → choose what to build next.**

The final ownership choice is visual, sound, or programmable. Each direction opens a real machine path over the same project and simulator.

### Studio

Promise: **Design, inspect, simulate, and share real digital systems.**

Studio foregrounds the unrestricted editor, hierarchy, timing/debug tools, HDL, import/export, collaboration, and reusable chips. It does not show campaign progress or grades by default.

### Classroom

Promise: **Assign one circuit, test the same artifact, and submit honest evidence.**

Classroom foregrounds assignment constraints, visible tests, attempt state, evidence, and submission. The local v1 assignment package contains the starter project, simulator profile, allowed components, visible vectors, hidden-test references, workload, rubric, and submission rules. Hosted rosters, SSO, and LMS integration are later distribution work—not implied by the local artifact.

### Demand economy

The Demand Dial is a finite order for the current run, not XP, a timer, or an accumulating currency. Work is fulfilled only by accepted, causally identifiable transactions. Raising demand reveals shortfall or backpressure; causal explanations must lead back to the relevant channel, event, or circuit node.

Compatibility adapters may translate older sink traces, but UI and documentation must identify those measurements honestly. New workload slices should emit native transaction evidence.

### Product positioning

The product is neither “Logisim with achievements” nor a course wrapped around a circuit editor. Its differentiator is continuity:

- play a circuit as a machine under workload;
- inspect the same circuit as an engineering project;
- test and submit the same circuit as coursework;
- package the same working structure as a reusable chip.

## Brand gate

The **Signal Foundry** name is no longer locked because an unrelated adjacent Steam game uses the exact title. ADR 0003 remains historical evidence for the core fantasy and Make Chip vocabulary, but its name lock is superseded.

The working-name screen recommends **Relay Garden — Build machines. Grow reliable systems.** No public rename occurs until the name is accepted and its legal/domain gate is handled. See [`../product-name-availability-research.md`](../product-name-availability-research.md).

## Consequences

- Experience is an explicit typed presentation boundary, not inferred from whichever panel happens to be open.
- Missing or malformed experience metadata resolves to Studio, the least surprising unrestricted workspace.
- Classroom policy comes from assignment context; “Classroom” itself must not permanently mean one inverter allowlist.
- New first-hour work is judged by real browser actions and visible consequences, not merely by state-machine coverage.
- Breaking changes to obsolete onboarding, UI state, and internal product flows are acceptable when they simplify this model.

## Supersedes

This ADR supersedes ADR 0003’s product-name lock, single-interface presentation assumptions, and certification-first opening. It retains ADR 0003’s one-workbench, Living Device, Demand Dial, Make Chip, RISC-V, and one-simulator principles where they do not conflict with this decision.
