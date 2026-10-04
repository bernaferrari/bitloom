import { beforeAll, describe, expect, it, vi } from "vitest";
import { tryLoadWasm } from "@signal-foundry/simulator-wasm";
import {
  PackedSimulationSessionManager,
  SimulationSession,
  SimulationSessionManager,
  isPackedWorkerEligible,
  isWorkerEligible,
} from "./SimulationSession";

beforeAll(async () => {
  expect((await tryLoadWasm()).available).toBe(true);
});

describe("SimulationSession", () => {
  it("honors an explicit scalar backend instead of applying the automatic fallback policy", () => {
    const netlist = {
      nodes: ["a"],
      gates: [{ id: "a", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const }],
    };
    const js = new SimulationSession({ netlist, revision: 1, timed: false, backend: "js" });
    const wasm = new SimulationSession({ netlist, revision: 1, timed: false, backend: "wasm" });

    expect(js.diagnostic()).toMatchObject({ backend: "js", reason: "backend-requested" });
    expect(wasm.diagnostic()).toMatchObject({ backend: "wasm" });

    js.dispose();
    wasm.dispose();
  });

  it("only marks large stateless scalar graphs as worker eligible", () => {
    const gates = Array.from({ length: 500 }, (_, index) => ({
      id: `buf-${index}`,
      kind: "BUF" as const,
      inputs: [index === 0 ? "input" : `n-${index - 1}`],
      output: `n-${index}`,
    }));
    const base = {
      revision: 1,
      timed: false,
      netlist: { nodes: ["input", ...gates.map((gate) => gate.output)], gates },
    };
    expect(isWorkerEligible(base)).toBe(true);
    expect(isWorkerEligible({ ...base, timed: true })).toBe(false);
    expect(isWorkerEligible({ ...base, requireExplanation: true })).toBe(false);
    expect(
      isWorkerEligible({
        ...base,
        netlist: {
          ...base.netlist,
          gates: [
            ...gates,
            { id: "ff", kind: "DFF" as const, inputs: ["input", "input"], output: "q" },
          ],
        },
      }),
    ).toBe(false);
  });

  it("applies revision-tagged worker results without constructing a second main-thread engine", async () => {
    class FakeWorker {
      onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      postMessage(message: { requestId: number; revision?: number; type?: string }): void {
        if (message.type === "cancel") return;
        queueMicrotask(() =>
          this.onmessage?.({
            data: {
              type: "result",
              requestId: message.requestId,
              revision: message.revision,
              result: { values: { out: "1" }, changed: ["out"], deltas: 1, oscillation: false },
            },
          } as MessageEvent),
        );
      }
      terminate(): void {}
    }
    vi.stubGlobal("Worker", FakeWorker);
    const gates = Array.from({ length: 500 }, (_, index) => ({
      id: `buf-${index}`,
      kind: "BUF" as const,
      inputs: [index === 0 ? "input" : `n-${index - 1}`],
      output: index === 499 ? "out" : `n-${index}`,
    }));
    const session = new SimulationSession({
      revision: 4,
      timed: false,
      netlist: { nodes: ["input", "out", ...gates.map((gate) => gate.output)], gates },
    });
    expect(session.diagnostic()).toMatchObject({
      backend: "js",
      execution: "worker",
      reason: "large-combinational-graph",
    });
    expect((await session.runAsync({ input: "1" })).values.out).toBe("1");
    expect(session.get("out")).toBe("1");
    session.dispose();
    vi.unstubAllGlobals();
  });

  it("preserves DFF state in the explanation-capable WASM session", () => {
    const session = new SimulationSession({
      revision: 1,
      timed: false,
      requireExplanation: true,
      netlist: {
        nodes: ["d", "clk", "q"],
        gates: [
          { id: "d", kind: "INPUT", inputs: [], output: "d", drive: "1" },
          { id: "clk", kind: "INPUT", inputs: [], output: "clk", drive: "0" },
          { id: "ff", kind: "DFF", inputs: ["d", "clk"], output: "q" },
        ],
      },
    });
    expect(session.diagnostic()).toMatchObject({ backend: "wasm", limitations: [] });
    expect(session.run({ d: "1", clk: "0" }).values.q).toBe("0");
    expect(session.run({ d: "1", clk: "1" }).values.q).toBe("1");
    expect(session.run({ d: "0", clk: "1" }).values.q).toBe("1");
    session.dispose();
  });

  it("preserves RAM and recreates only when the revision changes", () => {
    const manager = new SimulationSessionManager();
    const config = {
      revision: 3,
      timed: false,
      requireExplanation: true,
      netlist: {
        nodes: ["a2", "a1", "a0", "we", "d", "q"],
        gates: [
          { id: "a2", kind: "INPUT" as const, inputs: [], output: "a2", drive: "0" as const },
          { id: "a1", kind: "INPUT" as const, inputs: [], output: "a1", drive: "0" as const },
          { id: "a0", kind: "INPUT" as const, inputs: [], output: "a0", drive: "0" as const },
          { id: "we", kind: "INPUT" as const, inputs: [], output: "we", drive: "1" as const },
          { id: "d", kind: "INPUT" as const, inputs: [], output: "d", drive: "1" as const },
          { id: "ram", kind: "RAM8" as const, inputs: ["a2", "a1", "a0", "we", "d"], output: "q" },
        ],
      },
    };
    const first = manager.session(config);
    expect(first.run({ we: "1", d: "1" }).values.q).toBe("1");
    expect(manager.session(config)).toBe(first);
    expect(first.run({ we: "0", d: "0" }).values.q).toBe("1");
    const recreated = manager.session({ ...config, revision: 4 });
    expect(recreated).not.toBe(first);
    expect(recreated.run({ we: "0", d: "0" }).values.q).toBe("0");
    manager.dispose();
  });

  it.each([false, true])("applies edited ROM contents in the automatic production backend (timed=%s) and preserves them after reload", (timed) => {
    const manager = new SimulationSessionManager();
    const config = {
      revision: 1, timed,
      netlist: {
        nodes: ["a1", "a0", "y"],
        gates: [
          { id: "a1", kind: "INPUT" as const, inputs: [], output: "a1", drive: "0" as const },
          { id: "a0", kind: "INPUT" as const, inputs: [], output: "a0", drive: "0" as const },
          { id: "rom", kind: "ROM4" as const, inputs: ["a1", "a0"], output: "y", code: "1010" },
        ],
      },
    };
    const original = manager.session(config);
    expect(original.diagnostic().backend).toBe("wasm");
    expect(original.run({ a1: "0", a0: "0" }).values.y).toBe("1");
    const saved = {
      ...config, revision: 2,
      netlist: { ...config.netlist, gates: config.netlist.gates.map((gate) => gate.kind === "ROM4" ? { ...gate, code: "0101" } : gate) },
    };
    const edited = manager.session(saved);
    expect(edited).not.toBe(original);
    expect(edited.run({ a1: "0", a0: "0" }).values.y).toBe("0");
    manager.dispose();
    expect(manager.session(saved).run({ a1: "0", a0: "1" }).values.y).toBe("1");
    manager.dispose();
  });

  it("uses wasm for combinational mux with explain available", () => {
    const session = new SimulationSession({
      revision: 1,
      timed: false,
      netlist: {
        nodes: ["y"],
        gates: [{ id: "mux", kind: "MUX2", inputs: [], output: "y" }],
      },
    });
    expect(session.diagnostic()).toMatchObject({ backend: "wasm", limitations: [] });
    expect(session.explain("y")).not.toBeNull();
    session.dispose();
  });

  it("serves an honest explanation from the stateless WASM session", () => {
    const session = new SimulationSession({
      revision: 1,
      timed: false,
      netlist: {
        nodes: ["a", "y"],
        gates: [
          { id: "a", kind: "INPUT", inputs: [], output: "a", drive: "0" },
          { id: "not", kind: "NOT", inputs: ["a"], output: "y" },
        ],
      },
    });
    expect(session.diagnostic().backend).toBe("wasm");
    expect(session.run({ a: "1" }).values.y).toBe("0");
    expect(session.enableExplanation()).toBe(true);
    // WASM explains natively now — no JS switch required.
    expect(session.diagnostic().backend).toBe("wasm");
    expect(session.get("y")).toBe("0");
    expect(session.explain("y")?.value).toBe("0");
    session.dispose();
  });

  it("keeps a packed WASM session alive across topology-stable input changes", () => {
    const manager = new PackedSimulationSessionManager();
    const netlist = {
      version: "packed-netlist-v2" as const,
      top: "main",
      modules: {
        main: {
          nodes: [
            { id: "a", width: 4 },
            { id: "y", width: 4 },
          ],
          gates: [
            {
              id: "input",
              kind: "input" as const,
              ports: { output: "a" },
              config: { value: { width: 4, bits: ["0", "0", "0", "0"] as const } },
            },
            {
              id: "not",
              kind: "unary" as const,
              op: "not" as const,
              ports: { input: "a", output: "y" },
            },
          ],
        },
      },
    };
    const config = { timed: false, netlist };
    const first = manager.session(config);
    expect(first.diagnostic()).toMatchObject({ backend: "wasm", limitations: ["explain"] });
    expect(
      first
        .run({ "main/input": { width: 4, bits: ["1", "0", "1", "0"] } })
        .values["main.y"]?.bits.join(""),
    ).toBe("0101");
    expect(manager.session(config)).toBe(first);
    expect(
      first
        .run({ "main/input": { width: 4, bits: ["0", "0", "1", "1"] } })
        .values["main.y"]?.bits.join(""),
    ).toBe("1100");
    expect(manager.session(config)).toBe(first);
    expect(manager.session({ ...config, defaultDelayPs: 200 })).not.toBe(first);
    manager.dispose();
  });

  it("only opts large stateless packed graphs into the worker lane", () => {
    const gates = Array.from({ length: 500 }, (_, index) => ({
      id: `not-${index}`,
      kind: "unary" as const,
      op: "not" as const,
      ports: { input: `n-${index}`, output: `n-${index + 1}` },
    }));
    const netlist = {
      version: "packed-netlist-v2" as const,
      top: "main",
      modules: {
        main: {
          nodes: Array.from({ length: 501 }, (_, index) => ({ id: `n-${index}`, width: 1 })),
          gates,
        },
      },
    };
    expect(isPackedWorkerEligible({ netlist, timed: false }, true)).toBe(true);
    expect(isPackedWorkerEligible({ netlist, timed: true }, true)).toBe(false);
    expect(
      isPackedWorkerEligible(
        {
          netlist: {
            ...netlist,
            modules: {
              main: {
                ...netlist.modules.main,
                gates: [
                  ...gates.slice(0, -1),
                  {
                    id: "register",
                    kind: "register" as const,
                    ports: { data: "n-0", clock: "n-1", reset: "n-2", output: "n-500" },
                  },
                ],
              },
            },
          },
          timed: false,
        },
        true,
      ),
    ).toBe(false);
  });

  it("executes an eligible packed session through its revision-tagged worker", async () => {
    class FakePackedWorker {
      onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      postMessage(message: { type: string; requestId: number; revision?: number }): void {
        if (message.type !== "run") return;
        queueMicrotask(() =>
          this.onmessage?.({
            data: {
              type: "result",
              requestId: message.requestId,
              revision: message.revision,
              result: { deltas: 1, oscillation: false, changed: [], values: {}, resolution: {} },
            },
          } as MessageEvent),
        );
      }
      terminate(): void {}
    }
    vi.stubGlobal("Worker", FakePackedWorker);
    const gates = Array.from({ length: 500 }, (_, index) => ({
      id: `not-${index}`,
      kind: "unary" as const,
      op: "not" as const,
      ports: { input: `n-${index}`, output: `n-${index + 1}` },
    }));
    const session = new PackedSimulationSessionManager().session({
      timed: false,
      netlist: {
        version: "packed-netlist-v2",
        top: "main",
        modules: {
          main: {
            nodes: Array.from({ length: 501 }, (_, index) => ({ id: `n-${index}`, width: 1 })),
            gates,
          },
        },
      },
    });
    expect(session.diagnostic()).toMatchObject({
      backend: "js",
      execution: "worker",
      reason: "large-packed-combinational-graph",
    });
    expect((await session.runAsync({}, 12)).deltas).toBe(1);
    session.dispose();
    vi.unstubAllGlobals();
  });
});
