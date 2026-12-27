import { completedPath } from "../src/campaign/exampleComputer";
import { initialForwarding } from "../src/campaign/forwarding";
import { studentRVSource } from "../src/campaign/rvBridge";
import { correctChain } from "../src/campaign/wide";

// Kept out of the application entry and all student starters.
export const diagnosticBody = `addi x5, x0, 3
addi x5, x0, 9
add x7, x5, x0
addi x6, x31, 4
addi x8, x0, 2
add x10, x6, x7`;

export function forwardStarter() {
  const p = completedPath();
  p.computerPath.processor = {
    chain: [...correctChain],
    source: studentRVSource,
    explanation: "",
    forwarding: initialForwarding(),
  };
  return p;
}
export function forwardExample() {
  const p = forwardStarter();
  p.computerPath.processor!.forwarding = {
    choices: ["raw", "wb", "mem", "mem", "raw", "raw", "raw", "raw"],
    source: diagnosticBody,
    prediction:
      "The younger write to x5 should win. I expect 9 + (1 + 4) = 14 on the last pass. Reversing priority should give 8, while using the previous x6 should give 15.",
    explanation:
      "At cycle 51, PC 12, A reads x5. Giving WB priority changes 9 to 3. On the last pass x7 is 3, so the store falls from 14 to 8. At cycle 54, PC 24, A reads x6. The x8 instruction leaves one gap, so missing WB changes 6 to 7. At cycle 64 this changes 5 to 6 and the store becomes 15. Writing the same x6 on every pass would hide this fault because the old and new values would match.",
  };
  return p;
}
