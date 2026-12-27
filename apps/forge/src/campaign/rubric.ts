import type { Check } from "./checks";
import type { Stage } from "./path";

export const HARDWARE_RUBRIC = "bitloom-hardware-v1";
export type StageStatus = "passed" | "failed" | "missing";

// Browser review and the course grader award each stage independently.
// The loaded program must correspond to the submitted source.
export function stageStatus(id: Stage, check: Check | undefined, draft: boolean): StageStatus {
  if (!check) return "missing";
  return check.pass && !(id === "computer" && draft) ? "passed" : "failed";
}
