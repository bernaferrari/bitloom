# Counter result consistency

The visual counter's assembled circuit passes 16 test vectors, but its mission additionally requires a reusable chip. Completion handling previously replaced that successful result with a manufactured 0/16 failure in the editor signal and prediction gate. It left the session's 16/16 result intact, so metrics and Quest contradicted each other.

Construction blocks now carry a separate `completionBlocked` classification. When an actual successful check is available for the active mission, its rows, measured outputs, and counts are retained. The blocked result is published consistently to the editor signal, prediction gate, and session. Metrics says “Build requirement” and shows 16/16 without failure coloring; Quest retains the measured rows and explains the unmet construction requirement. Completion remains blocked until the requirement is satisfied.

Evidence: nine focused completion unit tests; ten rendered tests across the metrics and campaign surfaces; all five Play browser flows. The visual counter browser flow explicitly checks both 16/16 displays and the construction explanation. Production build and lint/typecheck pass. A final visual-counter rerun covers the neutral result styling.

The clock path is not yet verified end to end. Code inspection found that `applyStepClockEdge` samples immediately before/after a call to `runSim`, while `createStudioSimClockActions.runSim` starts an asynchronous library-refresh/simulation chain and returns void. Issue sf-nj8.14 remains in progress for awaiting simulation completion, checking real counter outputs, and presenting a useful live readout. These software checks do not establish beginner learning or voluntary replay quality.
