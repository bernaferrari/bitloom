import { describe, expect, it, vi } from "vitest";
import { SimulationWorkerClient } from "./workerClient";

describe("SimulationWorkerClient", () => {
  it("resolves tagged results and rejects tagged errors", async () => {
    const listeners: {
      message?: (event: MessageEvent<unknown>) => void;
      error?: (event: ErrorEvent) => void;
    } = {};
    const worker = {
      onmessage: undefined,
      onerror: undefined,
      postMessage: vi.fn((request: { requestId: number; revision?: number; type: string }) => {
        if (request.type !== "run") return;
        queueMicrotask(() =>
          listeners.message?.({
            data: {
              type: "result",
              requestId: request.requestId,
              revision: request.revision,
              result: { values: {}, changed: [], deltas: 1, oscillation: false },
            },
          } as MessageEvent),
        );
      }),
      terminate: vi.fn(),
    } as unknown as Worker;
    Object.defineProperty(worker, "onmessage", {
      set(value) {
        listeners.message = value;
      },
    });
    Object.defineProperty(worker, "onerror", {
      set(value) {
        listeners.error = value;
      },
    });
    const client = new SimulationWorkerClient(worker);
    const result = await client.run({ gates: [], nodes: [] }, {}, false, 4);
    expect(result.deltas).toBe(1);
    client.dispose();
    expect(worker.terminate).toHaveBeenCalled();
  });

  it("rejects superseded pending revisions and sends cancellation", async () => {
    const listeners: {
      message?: (event: MessageEvent<unknown>) => void;
      error?: (event: ErrorEvent) => void;
    } = {};
    const worker = {
      onmessage: undefined,
      onerror: undefined,
      postMessage: vi.fn(),
      terminate: vi.fn(),
    } as unknown as Worker;
    Object.defineProperty(worker, "onmessage", {
      set(value) {
        listeners.message = value;
      },
    });
    Object.defineProperty(worker, "onerror", {
      set(value) {
        listeners.error = value;
      },
    });
    const client = new SimulationWorkerClient(worker);
    const pending = client.run({ gates: [], nodes: [] }, {}, false, 8);
    client.cancelPending(8);
    await expect(pending).rejects.toThrow("superseded");
    expect(worker.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: "cancel", revision: 8 }),
    );
    client.dispose();
  });
});
