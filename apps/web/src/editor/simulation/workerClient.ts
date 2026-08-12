import type { Logic, Netlist, SimulationWorkerResponse, StepResult } from "@signal-foundry/simulator-js";
import { isSimulationWorkerResponse } from "@signal-foundry/simulator-js";

type Pending = { resolve: (result: StepResult) => void; reject: (error: Error) => void };

/** Revision-tagged worker bridge. A stale result can never resolve a newer run. */
export class SimulationWorkerClient {
  private readonly worker: Worker;
  private nextRequestId = 1;
  private readonly pending = new Map<number, Pending>();
  private disposed = false;

  public constructor(worker: Worker) {
    this.worker = worker;
    this.worker.onmessage = (event: MessageEvent<unknown>) => this.handleMessage(event.data);
    this.worker.onerror = (event) => {
      const error = new Error(event.message || "Simulation worker failed");
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    };
  }

  public run(netlist: Netlist, inputs: Readonly<Record<string, Logic>>, timed: boolean, defaultDelayPs = 100): Promise<StepResult> {
    if (this.disposed) return Promise.reject(new Error("Simulation worker disposed"));
    const requestId = this.nextRequestId++;
    return new Promise<StepResult>((resolve, reject) => {
      this.pending.set(requestId, { resolve, reject });
      this.worker.postMessage({ type: "run", requestId, netlist, inputs, timed, defaultDelayPs });
    });
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const pending of this.pending.values()) pending.reject(new Error("Simulation worker disposed"));
    this.pending.clear();
    this.worker.terminate();
  }

  private handleMessage(value: unknown): void {
    if (!isSimulationWorkerResponse(value)) return;
    const pending = this.pending.get(value.requestId);
    if (!pending) return;
    this.pending.delete(value.requestId);
    if (value.type === "error") pending.reject(new Error(value.message));
    else pending.resolve(value.result);
  }
}

export function createSimulationWorkerClient(): SimulationWorkerClient | null {
  if (typeof Worker === "undefined") return null;
  return new SimulationWorkerClient(new Worker(new URL("./simulation.worker.ts", import.meta.url), { type: "module" }));
}
