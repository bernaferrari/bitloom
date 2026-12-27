# Classroom performance measurements

This local test measures the first successful switch change, feedback while dragging a real wire and frame intervals on a running five-stage processor. It exercises the production app in a browser. A school laptop still needs its own run before setting a classroom target.

## Reproduce the measurements

Run these commands at the repository root with Playwright Chromium installed.

```sh
pnpm build:forge
pnpm --dir apps/forge exec node scripts/benchmark-classroom.mjs 20 > /tmp/forge-performance.json
```

The [benchmark](../../apps/forge/scripts/benchmark-classroom.mjs) copies one production build to a temporary folder and serves it on a free loopback port. The optional number controls paired navigations and defaults to 20. Progress goes to standard error. Standard output contains one JSON object with environment, timestamps, the SHA-256 digest of the production index, summary statistics and raw observations. A missing input, failed switch change, absent wire preview, stalled processor or page error fails the run. Timing results remain informational.

## Local results

On 25 December 2026, the first successful toggle took **954.2 ms at p95 on a cold visit** and **879.7 ms after reload**. The test ran on an Apple M2 Max with 12 logical CPUs and 32 GiB of RAM, macOS 27.3 arm64, Node 24.22.3 and headless Chromium 151.0.7922.34. The viewport was 1280 × 800, motion was reduced and external Google fonts were blocked. The machine was busy with other work. Its one-minute load average was 303.2 at the start and 346.6 at the end. Treat these numbers as a local observation.

| Action | Cache | Samples | Median | p95 | Maximum |
|---|---|---:|---:|---:|---:|
| Navigation through toggle | Cold | 20 | 875.1 ms | 954.2 ms | 1,291.6 ms |
| Navigation through toggle | Warm | 20 | 855.0 ms | 879.7 ms | 881.7 ms |
| Pointer through wire preview | Cold | 109 | 22.8 ms | 24.7 ms | 25.4 ms |
| Pointer through wire preview | Warm | 109 | 22.9 ms | 25.2 ms | 25.5 ms |
| Pipeline frame interval | Cold | 180 | 8.3 ms | 10.1 ms | 10.3 ms |
| Pipeline frame interval | Warm | 180 | 8.3 ms | 10.1 ms | 10.3 ms |

| Cache | Pointer events | Preview changes | Pipeline cycles | Idle period | Estimated missed frames | Estimated misses at 60 Hz |
|---|---:|---:|---:|---:|---:|---:|
| Cold | 120 | 109 | 52 → 67 | 8.4 ms | 0 (0%) | 0 |
| Warm | 120 | 109 | 52 → 67 | 8.2 ms | 0 (0%) | 0 |

The run started at 21:41 UTC. The production index SHA-256 was `507ff88cbc3bcf6dfb6ed1807d6cd6e0fd9f533e71ea92c73cfa6788d9c616d4`.

An earlier build, measured at 21:40 UTC before splitting the level editor from the initial route, recorded a navigation p95 of 1,152.7 ms cold and 891.7 ms warm across another 20 paired visits. Its index digest began `512574fe`. The machine's background workload varied between runs, so the difference cannot be attributed to bundle size alone.

## How to read the measurements

- **Cold and warm runs.** Each pair starts in an empty browser context. After measuring the first visit, the script waits for the service worker to control the page and for network idle. It then reloads the same URL and repeats the action. The browser process stays alive between pairs. The server runs on the same machine, so these times exclude school network latency.
- **Navigation.** From the document's navigation start on `#/path/not`, Playwright waits for the high A switch, clicks it and checks that A becomes 0 and Y becomes 1. Elapsed time includes browser automation, actionability checks and two animation callbacks to allow a rendering opportunity. The measurement ends before a student completes the missing NAND connection. With 20 samples, the nearest-rank 95th percentile is the second-slowest visit.
- **Wire feedback.** On the six-component half adder at `#/starter`, the script holds the switch output and makes four passes of 30 mouse movements before cancelling. A mutation observer watches the actual SVG wire preview. Each changed path is paired with the latest delivered pointer timestamp, then measured at the second animation callback. This allows an intervening paint opportunity. It includes scheduling delay and cannot identify the exact time a pixel reached the display. Grid snapping and coalescing can reduce the sample count. These observations come from one continuous drag per cache state.
- **Processor.** On `#/pipeline`, the script measures 30 idle animation intervals, starts the processor at 10 Hz, then records 180 intervals and verifies that the visible cycle counter advanced. For each interval, the estimated missed frames equal the rounded number of idle periods minus one, floored at zero. The percentage divides those estimates by observed plus missed intervals. A second calculation uses a fixed 60 Hz period. These are browser scheduling estimates. GPU presentation and simulator accuracy require separate checks.
- **Variation.** Timing samples within one drag or processor run are correlated. Repeat the entire command on the slowest intended device under typical classroom load. Compare results on the same browser version, power mode and refresh rate. Keep the raw JSON with the corresponding build for diagnosis.
