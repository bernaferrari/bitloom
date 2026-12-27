# Logisim round-trip verification

The [verification command](../../apps/forge/scripts/verify-logisim.ts) reads every tracked `.circ` file by default. It imports the original into Forge, exports Logisim XML, reopens it, then runs the two projects on separate engines. The source files stay untouched.

Run from the repository root.

```sh
node scripts/check-logisim-real-corpus.mjs
pnpm --dir apps/forge exec tsx scripts/verify-logisim.ts > /tmp/forge-logisim.json
```

To test another file, supply its absolute path. Relative paths start in `apps/forge`. Use instructor-provided files only with permission. The command runs locally and does not upload the circuits.

```sh
pnpm --dir apps/forge exec tsx scripts/verify-logisim.ts /path/to/lab.circ
```

A supplied file must match to return exit code zero. In corpus mode, known unsupported and inconclusive cases remain in the denominator. A divergent waveform, changed interface or execution failure returns a nonzero exit code in both modes. A report includes the first differing circuit, pin, cycle, phase and both values. Cycle 0 is the initial reset. Vector 1 begins the sequence.

## Results on 25 December 2026

| Corpus | Files | Matched | Inconclusive | Unsupported | Divergent |
|---|---:|---:|---:|---:|---:|
| [Third-party digital logic labs](../../test-vectors/logisim/real-corpus/manifest.json) | 5 | 4 | 0 | 1 | 0 |
| [Compatibility fixtures](../../test-vectors/logisim/fixtures) | 44 | 8 | 13 | 23 | 0 |
| [Parser fixtures](../../packages/logisim-compat/src/__fixtures__) | 3 | 0 | 0 | 3 | 0 |
| [Documentation examples](../examples) | 2 | 1 | 1 | 0 | 0 |
| **All files** | **54** | **13** | **14** | **27** | **0** |

The 13 matches cover 44 circuits, 144 data pins, two clock pins, 426 input vectors and 520 sampled states. No supported comparison yielded a first divergent cycle. Inconclusive cases are excluded from the match count even when both engines agree.

| Original third-party file | Vectors | Result |
|---|---:|---|
| Half adder | 4 | Matched |
| Full adder | 8 | Matched |
| Two-bit comparator | 16 | Matched |
| Eight-to-one multiplexer | 256 | Matched sampled inputs |
| Incomplete shift register | 0 | Import rejected an unsupported shift register and a multiply driven net |

The first four are combinational. The separate [reference tests](../../apps/forge/src/interop/logisim/reference.test.ts) check both multiplexer implementations against the expected selected bit across 4,096 shared word, address and enable combinations. Those vectors are distinct from the 256 sampled inputs in the table.

### Cases that need review

- The teaching half adder intentionally leaves Carry unconnected. The unconnected-clock fixture has an unwired output. Twelve other fixtures never produced a fully known output. These include the eight-bit AND, the facing-label fixture and ten combinational fixtures. Inspect terminal geometry and source wiring before using these for grading.
- Unsupported files include custom subcircuit appearances, unknown components, ambiguous classic gate inputs, unsupported splitters, demultiplexers and tri-state devices, as well as incompatible pin widths and unverified memory or sequential layouts. Each rejected file retains the importer's full reasons in the JSON report.
- Probe and LED icons may become Logisim output pins. The check compares their electrical role, label, width, order and values. It does not assess artwork or wire routing.

## What the tests establish

[The comparator](../../apps/forge/src/interop/logisim/verify.ts) checks each circuit, including subcircuits. It drives all combinations through ten input bits. Wider inputs receive zero, all ones and 254 reproducible pseudorandom words. It samples after reset, after each simultaneous drive, after both clock edges for sequential boards and again after the final reset. A comparison includes upper lanes, unknown masks and high-impedance flags exposed by the engine. It does not establish equivalence for untested inputs, propagation times, hardware power-on states or every possible sequential history.

Both sides of the default comparison use Forge. An error shared by its importer and exporter can escape detection. An independent run with the [pinned Logisim-evolution 4.1.0 simulator](../../scripts/logisim-reference/README.md) matched the three smaller original labs, Forge truth tables and exported circuits on all 28 rows. To repeat that check, set `LOGISIM_JAR` to the absolute path of the pinned JAR and `JAVA` to a compatible Java executable. The test checks the JAR digest. Without the variable, the Java test is skipped.

```sh
pnpm --dir apps/forge exec vitest run --maxWorkers=1 src/interop/logisim/verify.test.ts
pnpm --dir apps/forge exec vitest run --maxWorkers=1 src/interop/logisim/reference.test.ts \
  -t 'matches the reference on original files|selects the right bit'
```

The five shared labs come from one licensed source. No new instructor collection or classroom evaluation was conducted.
