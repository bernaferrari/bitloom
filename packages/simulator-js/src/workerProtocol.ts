import type { Logic } from "./logic";
import type { Netlist, StepResult } from "./engine";

export type SimulationWorkerRequest =
  | Readonly<{ type: "run"; requestId: number; netlist: Netlist; inputs: Readonly<Record<string, Logic>>; timed: boolean; defaultDelayPs?: number }>
  | Readonly<{ type: "dispose"; requestId: number }>;

export type SimulationWorkerResponse =
  | Readonly<{ type: "result"; requestId: number; result: StepResult }>
  | Readonly<{ type: "error"; requestId: number; message: string }>;

export function isSimulationWorkerResponse(value: unknown): value is SimulationWorkerResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as { type?: unknown; requestId?: unknown };
  return (response.type === "result" || response.type === "error") && Number.isInteger(response.requestId);
}
