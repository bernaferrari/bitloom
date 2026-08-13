import type { HierarchicalPackedNetlistV2, PackedStepResultV2 } from "@signal-foundry/simulator-js";
import type { PackedLogicValue } from "@signal-foundry/core";

type PackedWorkerRequest =
  | Readonly<{
      type: "run";
      requestId: number;
      revision: number;
      sessionKey: string;
      netlist: HierarchicalPackedNetlistV2;
      inputs: Readonly<Record<string, PackedLogicValue>>;
    }>
  | Readonly<{ type: "cancel"; requestId: number; revision: number; sessionKey: string }>
  | Readonly<{ type: "dispose"; requestId: number; sessionKey: string }>;

type PackedWorkerResponse =
  | Readonly<{
      type: "result";
      requestId: number;
      revision: number;
      result: PackedStepResultV2;
    }>
  | Readonly<{ type: "error"; requestId: number; revision: number; message: string }>;

type Pending = {
  sessionKey: string;
  revision: number;
  resolve: (result: PackedStepResultV2) => void;
  reject: (error: Error) => void;
};

function isPackedWorkerResponse(value: unknown): value is PackedWorkerResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as { type?: unknown; requestId?: unknown; revision?: unknown };
  return (
    (response.type === "result" || response.type === "error") &&
    Number.isSafeInteger(response.requestId) &&
    Number.isSafeInteger(response.revision) &&
    (response.revision as number) >= 0
  );
}

/** Revision-tagged bridge for large, stateless packed combinational graphs. */
export class PackedSimulationWorkerClient {
  private nextRequestId = 1;
  private readonly pending = new Map<number, Pending>();
  private disposed = false;

  public constructor(private readonly worker: Worker) {
    this.worker.onmessage = (event: MessageEvent<unknown>) => this.handleMessage(event.data);
    this.worker.onerror = (event) => {
      const error = new Error(event.message || "Packed simulation worker failed");
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    };
  }

  public run(
    netlist: HierarchicalPackedNetlistV2,
    sessionKey: string,
    inputs: Readonly<Record<string, PackedLogicValue>>,
    revision: number,
  ): Promise<PackedStepResultV2> {
    if (this.disposed) return Promise.reject(new Error("Packed simulation worker disposed"));
    const requestId = this.nextRequestId++;
    return new Promise<PackedStepResultV2>((resolve, reject) => {
      this.pending.set(requestId, { sessionKey, revision, resolve, reject });
      const request: PackedWorkerRequest = {
        type: "run",
        requestId,
        revision,
        sessionKey,
        netlist,
        inputs,
      };
      this.worker.postMessage(request);
    });
  }

  public cancelPending(sessionKey: string, revision: number): void {
    if (this.disposed) return;
    const requestId = this.nextRequestId++;
    for (const [pendingId, pending] of this.pending) {
      if (pending.sessionKey !== sessionKey) continue;
      if (pending.revision > revision) continue;
      pending.reject(new Error("Packed simulation worker request superseded"));
      this.pending.delete(pendingId);
    }
    this.worker.postMessage({
      type: "cancel",
      requestId,
      revision,
      sessionKey,
    } satisfies PackedWorkerRequest);
  }

  public dispose(sessionKey: string): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const pending of this.pending.values())
      pending.reject(new Error("Packed simulation worker disposed"));
    this.pending.clear();
    this.worker.postMessage({
      type: "dispose",
      requestId: this.nextRequestId++,
      sessionKey,
    } satisfies PackedWorkerRequest);
    this.worker.terminate();
  }

  private handleMessage(value: unknown): void {
    if (!isPackedWorkerResponse(value)) return;
    const pending = this.pending.get(value.requestId);
    if (!pending) return;
    this.pending.delete(value.requestId);
    if (pending.revision !== value.revision) {
      pending.reject(new Error("Packed simulation worker returned a stale revision"));
      return;
    }
    if (value.type === "error") pending.reject(new Error(value.message));
    else pending.resolve(value.result);
  }
}

export function createPackedSimulationWorkerClient(): PackedSimulationWorkerClient | null {
  if (typeof Worker === "undefined") return null;
  return new PackedSimulationWorkerClient(
    new Worker(new URL("./packedSimulation.worker.ts", import.meta.url), { type: "module" }),
  );
}
