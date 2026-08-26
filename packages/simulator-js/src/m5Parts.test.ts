import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "./engine";

function settleIO(
  comps: { id: string; typeId: string; x: number; y: number; label?: string; code?: string }[],
  wires: { id: string; points: number[] }[],
  drives: Record<string, "0" | "1">,
) {
  const nl = netlistFromCircuit(comps, wires);
  const eng = new JsEngine(nl);
  for (const [id, v] of Object.entries(drives)) eng.setInput(id, v);
  eng.settle();
  return eng;
}

describe("M5 parts", () => {
  it("BUF passes value", () => {
    const eng = settleIO(
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "g", typeId: "C-BUF", x: 40, y: 0 },
        { id: "y", typeId: "C-OUTPUT", x: 100, y: 0 },
      ],
      [
        { id: "w1", points: [28, 14, 40, 14] },
        { id: "w2", points: [80, 14, 100, 14] },
      ],
      { a: "1" },
    );
    const out = eng.valuesObject();
    expect(Object.values(out).some((v) => v === "1")).toBe(true);
  });

  it("HALFADD computes sum and carry", () => {
    const nl = netlistFromCircuit(
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40 },
        { id: "h", typeId: "C-HALFADD", x: 80, y: 10 },
        { id: "s", typeId: "C-OUTPUT", x: 200, y: 0, label: "S" },
        { id: "c", typeId: "C-OUTPUT", x: 200, y: 40, label: "C" },
      ],
      [
        { id: "w1", points: [28, 14, 80, 22] },
        { id: "w2", points: [28, 54, 80, 42] },
        { id: "w3", points: [136, 22, 200, 14] },
        { id: "w4", points: [136, 42, 200, 54] },
      ],
    );
    const eng = new JsEngine(nl);
    eng.setInput("a", "1");
    eng.setInput("b", "1");
    eng.settle();
    const g = nl.gates.find((x) => x.kind === "HALFADD");
    expect(g?.outputs?.length).toBe(2);
    expect(eng.get(g!.outputs![0]!)).toBe("0"); // sum
    expect(eng.get(g!.outputs![1]!)).toBe("1"); // carry
  });

  it("TFF toggles on rising clock when T=1", () => {
    const nl = {
      nodes: ["t", "clk", "q"],
      gates: [
        {
          id: "in_t",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "t",
          drive: "1" as const,
        },
        {
          id: "in_clk",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "clk",
          drive: "0" as const,
        },
        { id: "ff", kind: "TFF" as const, inputs: ["t", "clk"], output: "q" },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("q")).toBe("0");
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("1");
    eng.setInput("in_clk", "0");
    eng.settle();
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("0");
  });

  it("JKFF sets, holds, and resets on rising clock", () => {
    const nl = {
      nodes: ["j", "k", "clk", "q"],
      gates: [
        {
          id: "in_j",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "j",
          drive: "0" as const,
        },
        {
          id: "in_k",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "k",
          drive: "0" as const,
        },
        {
          id: "in_clk",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "clk",
          drive: "0" as const,
        },
        { id: "ff", kind: "JKFF" as const, inputs: ["j", "k", "clk"], output: "q" },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("q")).toBe("0");
    eng.setInput("in_j", "1");
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("1");
    eng.setInput("in_clk", "0");
    eng.settle();
    eng.setInput("in_j", "0");
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("1");
    eng.setInput("in_clk", "0");
    eng.settle();
    eng.setInput("in_k", "1");
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("0");
  });

  it("LATCH is transparent while enabled and holds when disabled", () => {
    const nl = {
      nodes: ["d", "en", "q"],
      gates: [
        {
          id: "in_d",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "d",
          drive: "1" as const,
        },
        {
          id: "in_en",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "en",
          drive: "0" as const,
        },
        { id: "lt", kind: "LATCH" as const, inputs: ["d", "en"], output: "q" },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("q")).toBe("0");
    eng.setInput("in_en", "1");
    eng.settle();
    expect(eng.get("q")).toBe("1");
    eng.setInput("in_en", "0");
    eng.settle();
    eng.setInput("in_d", "0");
    eng.settle();
    expect(eng.get("q")).toBe("1");
  });

  it("ROM4 reads the default 1010 table", () => {
    const nl = {
      nodes: ["a1", "a0", "y"],
      gates: [
        {
          id: "in_a1",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a1",
          drive: "0" as const,
        },
        {
          id: "in_a0",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a0",
          drive: "0" as const,
        },
        { id: "rom", kind: "ROM4" as const, inputs: ["a1", "a0"], output: "y" },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("y")).toBe("1");
    eng.setInput("in_a0", "1");
    eng.settle();
    expect(eng.get("y")).toBe("0");
  });

  it("TRI floats when EN=0", () => {
    const nl = {
      nodes: ["a", "en", "y"],
      gates: [
        {
          id: "in_a",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a",
          drive: "1" as const,
        },
        {
          id: "in_en",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "en",
          drive: "0" as const,
        },
        { id: "t", kind: "TRI" as const, inputs: ["a", "en"], output: "y" },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("y")).toBe("Z");
    eng.setInput("in_en", "1");
    eng.settle();
    expect(eng.get("y")).toBe("1");
  });

  it("DEMUX12 routes data", () => {
    const nl = {
      nodes: ["d", "s", "y0", "y1"],
      gates: [
        {
          id: "in_d",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "d",
          drive: "1" as const,
        },
        {
          id: "in_s",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "s",
          drive: "0" as const,
        },
        {
          id: "dx",
          kind: "DEMUX12" as const,
          inputs: ["d", "s"],
          output: "y0",
          outputs: ["y0", "y1"],
        },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("y0")).toBe("1");
    expect(eng.get("y1")).toBe("0");
    eng.setInput("in_s", "1");
    eng.settle();
    expect(eng.get("y0")).toBe("0");
    expect(eng.get("y1")).toBe("1");
  });

  it("RAM8 writes and reads a cell", () => {
    const nl = {
      nodes: ["a2", "a1", "a0", "we", "d", "q"],
      gates: [
        {
          id: "i2",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a2",
          drive: "0" as const,
        },
        {
          id: "i1",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a1",
          drive: "0" as const,
        },
        {
          id: "i0",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a0",
          drive: "1" as const,
        },
        {
          id: "we",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "we",
          drive: "1" as const,
        },
        {
          id: "d",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "d",
          drive: "1" as const,
        },
        {
          id: "ram",
          kind: "RAM8" as const,
          inputs: ["a2", "a1", "a0", "we", "d"],
          output: "q",
          code: "00000000",
        },
      ],
    };
    const eng = new JsEngine(nl);
    eng.settle();
    expect(eng.get("q")).toBe("1");
    eng.setInput("we", "0");
    eng.setInput("d", "0");
    eng.settle();
    expect(eng.get("q")).toBe("1");
  });
});
