# Live counter clock verification

Two defects prevented trustworthy manual clock stepping: `runSim` returned before its asynchronous refresh/simulation completed, and the edge control changed dedicated clock components without driving the visual counter's `CLK` input pin.

Simulation preparation now returns an awaitable result. Edge sampling waits for the pre-edge simulation, changes the clock, then waits for the post-edge simulation before recording values. Repeated edge requests are serialized. The action also drives input pins labeled `CLK`. Starting a new trace waits for simulation completion and no longer invents a D=0 sample. Failed preparation does not create a fabricated edge trace.

The clock panel displays measured Q signals in order of bit significance, with a decimal readout. Unknown bits and missing bit positions produce no decimal claim. Timing analysis reports missing D/Q evidence instead of claiming setup/hold success without measured data.

## Evidence

- The real Play visual-counter browser flow assembles the circuit, saves an independent prediction, and presses Step clock through 16 rising and 16 falling edges. The measured decimal output advances 1 through 15, wraps to 0, and holds on each falling edge.
- All five Play browser flows passed. A final visual-counter rerun passed after adding the missing-timing-data guard.
- Thirty-six focused unit checks cover asynchronous ordering, failed preparation, trace restart, serialization, existing timing analysis, and simulation actions. Seven rendered checks cover measured bit order, unknown/missing values, and clock-panel interactions.
- Production build and web lint/typecheck passed. The 1024×768 screenshot was inspected; the browser checks unobstructed clock access at 1024×768 and 800×1280.

This closes the specific counter result/clock/readout investigation in sf-nj8.14. It does not establish arbitrary multi-clock circuits, full physical timing analysis, or 9/10 player experience. Broader architectural progression, practical interoperability, and human learning/enjoyment validation remain part of the active goal.
