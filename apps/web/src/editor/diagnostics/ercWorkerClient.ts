import {
  analyzeErc,
  type ErcComponent,
  type ErcIssue,
  type ErcJunction,
  type ErcNet,
  type ErcWire,
} from "./erc";

export type ErcWorkerRequest = Readonly<{
  type: "analyze";
  requestId: number;
  revision: number;
  components: readonly ErcComponent[];
  wires: readonly ErcWire[];
  legacyAmbiguousWireIds: readonly string[];
  junctions?: readonly ErcJunction[];
  nets?: readonly ErcNet[];
}>;

export type ErcWorkerResponse =
  | Readonly<{ type: "result"; requestId: number; revision: number; issues: readonly ErcIssue[] }>
  | Readonly<{ type: "error"; requestId: number; revision: number; message: string }>;

export function isErcWorkerResponse(value: unknown): value is ErcWorkerResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ErcWorkerResponse>;
  if (!Number.isSafeInteger(candidate.requestId) || !Number.isSafeInteger(candidate.revision)) return false;
  if (candidate.type === "result") return Array.isArray(candidate.issues);
  if (candidate.type === "error") return typeof candidate.message === "string" && candidate.message.length > 0;
  return false;
}

type Pending = { resolve: (issues: readonly ErcIssue[]) => void; reject: (error: Error) => void };

/** Revision-tagged ERC worker bridge for large documents. */
export class ErcWorkerClient {
  private nextRequestId = 1;
  private readonly pending = new Map<number, Pending>();
  private disposed = false;

  constructor(private readonly worker: Worker) {
    this.worker.onmessage = (event: MessageEvent<unknown>) => this.handleMessage(event.data);
    this.worker.onerror = (event) => {
      const error = new Error(event.message || "ERC worker failed");
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    };
  }

  run(
    revision: number,
    components: readonly ErcComponent[],
    wires: readonly ErcWire[],
    legacyAmbiguousWireIds: readonly string[],
    junctions: readonly ErcJunction[] = [],
    nets?: readonly ErcNet[],
  ): Promise<readonly ErcIssue[]> {
    if (this.disposed) return Promise.reject(new Error("ERC worker disposed"));
    const requestId = this.nextRequestId++;
    const request: ErcWorkerRequest = {
      type: "analyze",
      requestId,
      revision,
      components,
      wires,
      legacyAmbiguousWireIds,
      junctions,
      ...(nets ? { nets } : {}),
    };
    return new Promise((resolve, reject) => {
      this.pending.set(requestId, { resolve, reject });
      this.worker.postMessage(request);
    });
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const pending of this.pending.values()) pending.reject(new Error("ERC worker disposed"));
    this.pending.clear();
    this.worker.terminate();
  }

  private handleMessage(value: unknown): void {
    if (!isErcWorkerResponse(value)) return;
    const pending = this.pending.get(value.requestId);
    if (!pending) return;
    this.pending.delete(value.requestId);
    if (value.type === "error") pending.reject(new Error(value.message));
    else pending.resolve(value.issues);
  }
}

export function createErcWorkerClient(): ErcWorkerClient | null {
  if (typeof Worker === "undefined") return null;
  return new ErcWorkerClient(new Worker(new URL("./erc.worker.ts", import.meta.url), { type: "module" }));
}

export function analyzeErcSynchronously(
  components: readonly ErcComponent[],
  wires: readonly ErcWire[],
  legacyAmbiguousWireIds: readonly string[],
  junctions: readonly ErcJunction[] = [],
  nets?: readonly ErcNet[],
): ErcIssue[] {
  return analyzeErc(components, wires, legacyAmbiguousWireIds, {
    junctions,
    ...(nets ? { nets } : {}),
  });
}
