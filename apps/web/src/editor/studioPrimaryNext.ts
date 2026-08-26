export type PrimaryNextPlan = "open-rail" | "run-check" | "advance" | "noop";

export function planPrimaryNext(verb: string): PrimaryNextPlan {
  if (verb === "open_quest" || verb === "focus_predict" || verb === "arm_build") return "open-rail";
  if (verb === "run_check") return "run-check";
  if (verb === "advance") return "advance";
  return "noop";
}
