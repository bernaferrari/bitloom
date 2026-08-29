import type { Logic } from "./logic";
import type { Netlist, StepResult } from "./engine";

export type SimulationWorkerRequest =
  | Readonly<{
      type: "run";
      requestId: number;
      revision: number;
      netlist: Netlist;
      inputs: Readonly<Record<string, Logic>>;
      timed: boolean;
      defaultDelayPs?: number;
    }>
  | Readonly<{ type: "cancel"; requestId: number; revision: number }>
  | Readonly<{ type: "dispose"; requestId: number }>;

export type SimulationWorkerResponse =
  | Readonly<{ type: "result"; requestId: number; revision: number; result: StepResult }>
  | Readonly<{ type: "error"; requestId: number; revision: number; message: string }>;

export function isSimulationWorkerResponse(value: unknown): value is SimulationWorkerResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as { type?: unknown; requestId?: unknown; revision?: unknown };
  return (
    (response.type === "result" || response.type === "error") &&
    Number.isInteger(response.requestId) &&
    typeof response.revision === "number" &&
    Number.isSafeInteger(response.revision) &&
    response.revision >= 0
  );
}
