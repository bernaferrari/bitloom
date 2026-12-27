import type { Project } from "../model/types";
import { checkRVProgram } from "./rvExperiment";
import { programRV, rvLessons } from "./rvProgram";

// Four instructions fit even the smallest instruction cache. The second
// pass then tests a back-to-back dependency without fetch stalls.
export const rvChecks = [
  {
    name: "Back-to-back adds",
    source: `addi x7, x0, 3
again:
addi x1, x1, 1
addi x2, x1, 5
addi x7, x7, -1
bne x7, x0, again
sw x2, 0(x0)
halt`,
  },
  ...rvLessons,
];
export function runRVCheck(p: Project, test: (typeof rvChecks)[number]) {
  try {
    return checkRVProgram(programRV(p, test.source));
  } catch (e) {
    return {
      passed: false,
      cycles: 0,
      issue: e instanceof Error ? e.message : "Cannot run this board.",
    };
  }
}
