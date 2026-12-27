// Run from apps/forge with pnpm exec tsx scripts/rv-checks.ts
import { depths, changeDepth } from "../src/game/depth";
import { sizes, buildRV, configureRV } from "../src/game/rvHardware";
import { timings } from "../src/game/rvMemory";
import { rvChecks, runRVCheck } from "../src/game/rvChecks";
console.log("Stages,Lines,Memory,Forwarding,Program,Cycles,Passed,First issue");
for (const depth of depths)
  for (const size of sizes)
    for (const timing of timings) {
      const board = changeDepth(buildRV(undefined, size, timing), depth);
      for (const enabled of [true, false]) {
        const project = enabled ? board : configureRV(board, { forward: false });
        for (const test of rvChecks) {
          const result = runRVCheck(project, test);
          console.log(
            [
              depth,
              size,
              timing.name,
              enabled,
              test.name,
              result.cycles,
              result.passed,
              '"' + (result.issue ?? "").replaceAll('"', '""') + '"',
            ].join(","),
          );
          if ((enabled && !result.passed) || (!enabled && test === rvChecks[0] && result.passed))
            process.exitCode = 1;
        }
      }
    }
