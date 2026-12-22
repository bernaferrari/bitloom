# Clocked simulation comparison

On an Apple M2 Max, both simulators read the same seven .circ files and agreed on 131,205 public output values per trial. The comparison uses Logisim-evolution 4.1.0, OpenJDK 25 and Node 24.22.3. Each time is the median of three process medians in milliseconds. Speedup divides the Evolution time by the Logigood time. The last column shows the minimum and maximum within-trial ratios.

| Circuit | Edges | Pins | Logigood ms | Evolution ms | Speedup | Trial range |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Clock to output | 16,384 | 1 | 3.65 | 4.15 | 1.14× | 1.11–1.44× |
| 32 inverters | 4,096 | 1 | 14.48 | 16.01 | 1.11× | 1.01–2.52× |
| Pipelined MIPS | 232 | 22 | 4.22 | 94.18 | 22.33× | 20.79–52.72× |
| GPU · 16 lanes | 1,362 | 15 | 26.83 | 355.53 | 13.25× | 13.25–30.70× |
| GPU · 64 lanes | 1,170 | 15 | 35.88 | 665.80 | 18.56× | 15.95–18.56× |
| GPU · 256 lanes | 1,122 | 15 | 140.49 | 2019.87 | 14.38× | 14.38–21.68× |
| Star Catch · 2 frames | 2,818 | 18 | 31.02 | 441.07 | 14.22× | 13.24–15.07× |

## Repeat the comparison

Set `JAVA` to your Java executable and `LOGISIM_JAR` to the [pinned binary](../../../scripts/logisim-reference/README.md). From the repository root run the following command with installed workspace dependencies.

```sh
for i in 1 2 3
do
  pnpm --dir apps/forge exec tsx scripts/compare-logisim.ts "/tmp/edge-$i" || exit 1
done
```

Each run saves its circuit files, input and trace hashes, timings and environment in the specified directory. See [the three recorded trials](edge-results.json).

## What the measurement covers

- Two flat controls use ordinary wires. The other five are exported Logigood circuits. Named tunnels preserve their connections. Both simulators open identical files and see all top-level signals through output pins. The five display pins replace the graphical screen in both engines.
- A separate untimed pass checks every pin at reset and after each clock edge. Unknown values, oscillation, mismatches or missing display writes fail the run. The GPU tests capture one frame each. Star Catch runs two frames without key input and checks that the images differ.
- After the trace pass each engine warms up three times, then runs seven timed repetitions. Each repetition starts from reset. Java times clock toggles and propagation on the caller thread. Node times the normal engine tick including its pin samples. Both check the final state outside the timer.
- File loading, compilation, reset, GUI rendering and interactive rewind are excluded. The reference runs before Logigood. This is a single-host test with ordinary OS scheduling and no CPU pinning. JIT compilation and garbage collection can affect short trials. The host was busy, especially in the last 256-lane run. The ranges show the variation.
- These results describe the tested simulations. They cannot establish editor usability, classroom outcomes, or compatibility with arbitrary projects. The five generated circuits share many components. They are related workloads.

## Eight-stage MIPS with an A32 adapter

Three additional trials used the same machine, timing procedure and reference jar. Both files include three new instruction buffers and a register-operation adapter built out of editable components. The short program uses MIPS loop control and an A32 ADD. The longer program loads words from memory, adds them using A32 ADD and stores the running totals. Both simulators matched all 31 output pins at reset and on every edge, for 12,834 comparisons in each trial.

| Circuit | Edges | Values | Logigood ms | Evolution ms | Median paired speedup | Trial range |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Countdown | 90 | 2,821 | 1.43 | 26.67 | 19.15× | 17.29–29.58× |
| Prefix sums | 322 | 10,013 | 5.39 | 107.17 | 19.89× | 18.09–20.70× |

Each time is the median of the three process medians. The speedup column takes the median of the three within-trial ratios. The two statistics can differ when the fastest trials occur in different runs. [View raw measurements and input hashes](hybrid-results.json).

```sh
for i in 1 2 3
do
  pnpm --dir apps/forge exec tsx scripts/compare-logisim.ts "/tmp/hybrid-$i" --hybrid || exit 1
done
```

To try the CPU, open `#/hybrid` or choose **Pipelined MIPS → Design → MIPS + Arm** and assemble the program. Select a calculation to follow one pass through the pipeline. Try changing the initial count to 6 and predict the last store. The editable adapter accepts five unconditional unshifted A32 register operations on R1–R12, mapped to the same numbered MIPS registers. The stage selector inserts fetch buffers ahead of Decode. Deeper pipelines pay an extra cycle per buffer for filling and again on each taken branch in these examples. No physical clock speed is modeled.

The [paired usability pilot](../scripts/pilot/README.md) measures separate questions about constructing, reading and repairing circuits. It contains no participant data.
