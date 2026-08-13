import { describe, expect, it, vi } from "vitest";
import type { HierarchicalPackedNetlistV2 } from "@signal-foundry/simulator-js";
import { PackedSimulationWorkerClient } from "./packedWorkerClient";

const netlist = {
  version: "packed-netlist-v2",
  top: "main",
  modules: { main: { nodes: [], gates: [] } },
} satisfies HierarchicalPackedNetlistV2;

describe("PackedSimulationWorkerClient", () => {
  it("resolves revision-tagged packed results and disposes the worker", async () => {
    const listeners: {
      message?: (event: MessageEvent<unknown>) => void;
      error?: (event: ErrorEvent) => void;
    } = {};
    const worker = {
      onmessage: undefined,
      onerror: undefined,
      postMessage: vi.fn((request: { type: string; requestId: number; revision?: number }) => {
        if (request.type !== "run") return;
        queueMicrotask(() =>
          listeners.message?.({
            data: {
              type: "result",
              requestId: request.requestId,
              revision: request.revision,
              result: { deltas: 1, oscillation: false, changed: [], values: {}, resolution: {} },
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
    const client = new PackedSimulationWorkerClient(worker);
    const result = await client.run(netlist, "session", {}, 7);
    expect(result.deltas).toBe(1);
    client.dispose("session");
    expect(worker.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: "dispose", sessionKey: "session" }),
    );
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it("rejects superseded packed revisions and sends cancellation", async () => {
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
    const client = new PackedSimulationWorkerClient(worker);
    const pending = client.run(netlist, "session", {}, 8);
    client.cancelPending("session", 8);
    await expect(pending).rejects.toThrow("superseded");
    expect(worker.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: "cancel", revision: 8, sessionKey: "session" }),
    );
    client.dispose("session");
  });

  it("cancels one session without suppressing another session's revision", async () => {
    const listeners: { message?: (event: MessageEvent<unknown>) => void } = {};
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
    Object.defineProperty(worker, "onerror", { set() {} });
    const client = new PackedSimulationWorkerClient(worker);
    const first = client.run(netlist, "first", {}, 4);
    const second = client.run(netlist, "second", {}, 2);
    client.cancelPending("first", 4);
    await expect(first).rejects.toThrow("superseded");

    const runRequest = (worker.postMessage as ReturnType<typeof vi.fn>).mock.calls
      .map(
        ([request]) =>
          request as { type: string; requestId: number; revision?: number; sessionKey?: string },
      )
      .find((request) => request.type === "run" && request.sessionKey === "second");
    expect(runRequest).toBeDefined();
    listeners.message?.({
      data: {
        type: "result",
        requestId: runRequest!.requestId,
        revision: 2,
        result: { deltas: 2, oscillation: false, changed: [], values: {}, resolution: {} },
      },
    } as MessageEvent);
    await expect(second).resolves.toMatchObject({ deltas: 2 });
    client.dispose("first");
  });
});
