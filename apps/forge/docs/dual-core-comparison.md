# Dual-core RV32I comparison

All six circuits produced identical top-level values in Logigood and Logisim Evolution 4.1.0. Three independent processes per simulator ran each workload on an Apple M2 Max. Each process ran three warmups followed by seven timed simulations. These timings cover simulation on this computer. They exclude the interface, data import, reset and validation. They tell us nothing about how quickly a student can fix a circuit.

| Circuit | Edges | Values per trial | Logigood ms | Evolution ms | Median speed ratio | Range |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Lost update | 68 | 1,518 | 2.57 | 34.57 | 16.17× | 13.34–23.55× |
| Take turns | 140 | 3,102 | 5.10 | 81.10 | 16.15× | 15.84–17.21× |
| Stale copy | 124 | 2,750 | 4.86 | 82.27 | 16.92× | 16.26–21.14× |
| Peterson’s lock | 276 | 6,094 | 11.01 | 192.97 | 17.53× | 17.50–17.71× |
| Shared bytes | 42 | 946 | 1.45 | 23.83 | 16.43× | 15.17–17.33× |
| Stale copy with invalidation disabled | 116 | 2,574 | 4.85 | 76.71 | 15.91× | 15.55–19.75× |

Each trial compared 16,984 values at 22 outputs, including reset. The same circuits were repeated in each trial. A separate untimed pass compared every sample and rejected unknown values. Timed runs also checked the last sample. Input and trace hashes matched across the three trials. Logigood redrew the wires for Logisim’s component geometry during export. Both engines then loaded the same instrumented .circ file for each workload.

The time columns give medians of the three process medians. The speed ratio is the median of the three within-trial ratios of Evolution time to Logigood time. Short workloads are sensitive to runtime warmup, machine load and scheduling. The full timing samples, environment and hashes are in [the raw trial data](dual-core-results.json).

## Reproduce

Set LOGISIM_JAR to the pinned Evolution 4.1.0 binary and JAVA to the Java 25 executable. From the repository root run the following with workspace dependencies installed.

```sh
for trial in 1 2 3
do
  pnpm --dir apps/forge exec tsx scripts/compare-logisim.ts "/tmp/dual-core-$trial" --duo || exit 1
done
```

## Student comparison

The two human study tracks cover a six-stage pipeline and shared memory. Each compares constructing, explaining and repairing circuits in both editors. The preparation checks compare starting circuit behavior and reference solutions. Browser checks use synthetic inputs. No student sessions were collected. There is no measured usability or enjoyment advantage yet.
