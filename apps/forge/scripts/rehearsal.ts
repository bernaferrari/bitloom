import { evidence } from "../src/campaign/evidence";
import { completedPath } from "../src/campaign/exampleComputer";
import { kits } from "../src/campaign/hardware";

// Synthetic examples for rehearsing assignment scope and instructor feedback.
// Keep them out of the student downloads. Reuse the same cases in the browser test.
export function rehearsal() {
  const solved = completedPath();
  const partial = {
    ...solved,
    main: "and",
    circuits: { not: solved.circuits.not!, and: solved.circuits.and! },
    computerPath: { version: 1 as const, current: "and" as const, hints: {}, program: "" },
  };
  const repair = {
    ...solved,
    circuits: { ...solved.circuits, not: kits.not.circuit },
  };
  const unflashed = {
    ...solved,
    computerPath: { ...solved.computerPath, program: "XOR 2" },
  };
  return {
    complete: evidence(solved),
    missing: evidence(partial),
    repair: evidence(repair),
    draft: evidence(unflashed),
  };
}
