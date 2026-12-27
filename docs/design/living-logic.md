# Living logic: implementation plan

The visual target is a coherent computational instrument: recognizable symbols,
layered ceramic and graphite housings, integrated signal paths, and explicit states.
Aesthetic quality must be assessed in a working circuit, at overview and inspection
scales, rather than through isolated renders.

## This implementation

- Shared AND, OR, and XOR instrument construction for small single-bit circuits.
- AND: two input paths entering one central operator, with a continuous output path.
  OR: converging input paths.
  XOR: input comparison with an explicit equal/different/unknown indicator.
- All three show their actual simulator inputs and output, including X.
- Fine-edged standard gates and graphite chassis for the rest of the gate family.
- Restrained selection corners. Preserve established sockets and wiring gestures.
- Detail drops away at overview zoom; dense circuits retain instanced symbols.
- Verify a working half-adder plus OR, all four input states, both themes, touch,
  reduced-motion behavior, typecheck, build, and repository lint.

## Boundaries

The mechanisms illustrate Boolean rules; they are not transistor schematics.
The simulator remains authoritative. State diagrams update immediately and do not
imply mechanical travel time. Timing playback needs a separately designed event
model before any animation can honestly teach latency or throughput.

## Subsequent milestones

1. Extend the validated instrument family to inversion, registers, and buses.
2. Replace the fixed small-circuit detail budget with viewport-based budgeting.
3. Add causal timing playback with old/new states and clock boundaries.
4. Observe beginners building and repairing a half-adder without explanation.

An award-winning quality claim requires usability and performance evidence; this
pass establishes a visual implementation to evaluate, not such a claim.

## Dense-circuit and invention pass

- Replaced the circuit-size cutoff with a viewport budget: at most twelve readable
  instruments, selection priority, hysteresis, instanced symbols at overview.
- First Pixel now continues into an optional working code lock. Operate it, package
  its logic, place another instance, inspect it, or use the existing share control.
  The original lesson is saved before continuing; packaging supports Undo.
- Mini ALU now contains four instances of a full-adder cell built from real gates.
  Its existing Examples card opens the same hierarchy used by normal editing.
- Selected manual wire routes can return to automatic routing in one Undo step.
- Captured logical explanations now have a keyboard-accessible step scrubber;
  scrubbing does not change the live simulation or claim physical timing.

Still unproven: novice completion time, large-CPU frame rate on target hardware,
physical propagation playback, and whether the new loop is compelling to players.
