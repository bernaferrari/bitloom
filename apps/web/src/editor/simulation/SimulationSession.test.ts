import { beforeAll, describe, expect, it } from "vitest";
import { tryLoadWasm } from "@signal-foundry/simulator-wasm";
import {
  PackedSimulationSessionManager,
  SimulationSession,
  SimulationSessionManager,
} from "./SimulationSession";

beforeAll(async () => {
  expect((await tryLoadWasm()).available).toBe(true);
});

describe("SimulationSession", () => {
  it("preserves DFF state in the explanation-capable JS session", () => {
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
    expect(session.diagnostic()).toMatchObject({ backend: "js", reason: "explanation-required" });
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

  it("falls back for unsupported gates and reports the active backend", () => {
    const session = new SimulationSession({
      revision: 1,
      timed: false,
      netlist: {
        nodes: ["y"],
        gates: [{ id: "mux", kind: "MUX2", inputs: [], output: "y" }],
      },
    });
    expect(session.diagnostic()).toMatchObject({ backend: "js", limitations: [] });
    session.dispose();
  });

  it("switches a stateless WASM session to JS for an honest explanation", () => {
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
    expect(session.diagnostic()).toMatchObject({ backend: "js", reason: "explanation-requested" });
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
          nodes: [{ id: "a", width: 4 }, { id: "y", width: 4 }],
          gates: [
            { id: "input", kind: "input" as const, output: "a", value: { width: 4, bits: ["0", "0", "0", "0"] as const } },
            { id: "not", kind: "unary" as const, op: "not" as const, input: "a", output: "y" },
          ],
        },
      },
    };
    const config = { timed: false, netlist };
    const first = manager.session(config);
    expect(first.diagnostic()).toMatchObject({ backend: "wasm", limitations: ["explain"] });
    expect(first.run({ "main/input": { width: 4, bits: ["1", "0", "1", "0"] } }).values["main.y"]?.bits.join("")).toBe("0101");
    expect(manager.session(config)).toBe(first);
    expect(first.run({ "main/input": { width: 4, bits: ["0", "0", "1", "1"] } }).values["main.y"]?.bits.join("")).toBe("1100");
    expect(manager.session(config)).toBe(first);
    expect(manager.session({ ...config, defaultDelayPs: 200 })).not.toBe(first);
    manager.dispose();
  });
});
