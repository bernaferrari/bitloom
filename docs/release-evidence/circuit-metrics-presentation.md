# Circuit metrics presentation

Metrics previously opened automatically on failed checks and timed simulation, covering the circuit with a large panel. The control was an unlabeled gauge to sighted users. The expanded construction strip also forced long prose into a narrow test column.

Metrics now remain closed until opened by the user, with a visible label and textual failure indicator. Check/time updates preserve that choice. Nonempty circuits expose their construction budget before a simulation runs. The expanded panel uses a compact two-column budget layout and bounded scrolling; throughput and causal workload explanations remain accessible.

The construction delay value comes from the relative gate weights in `workspace/boardBudget.ts`. It is now labeled **Delay score**, without a physical time suffix. Actual timed simulation uses **Sim time**, converting picoseconds to ns, µs, and ms at the correct thresholds. The old formatter mislabeled 100 ps as 100 ns.

Verified: seven timestamp unit cases, three rendered tests including reactive failure/time updates, all five desktop Play browser flows, production build, and web lint/typecheck. Browser coverage explicitly opens workload explanations, closes metrics before building, and checks keyboard access to the counter metrics. Desktop open/closed screenshots were inspected; existing tablet clock access checks still pass.

Not a complete product-quality claim. The counter screenshot revealed conflicting results: metrics shows 0/16 while the Quest card shows 16/16. Issue sf-nj8.14 tracks that discrepancy alongside real clock-to-output verification and a clearer measured counter readout. Human beginner, learning-transfer, and voluntary-redesign validation remains outstanding.
