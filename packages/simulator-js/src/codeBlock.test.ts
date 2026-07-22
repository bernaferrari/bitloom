import { describe, expect, it } from "vitest";
import {
  defaultCodeBlockSource,
  evalBitExpr,
  evalCodeBlock,
  layoutCodeBlock,
  parseCodeBlock,
} from "./codeBlock";
import { JsEngine, netlistFromCircuit } from "./engine";

describe("code blocks", () => {
  it("parses def ports and evaluates AND", () => {
    const m = parseCodeBlock(defaultCodeBlockSource());
    expect(m.inputs.map((p) => p.name)).toEqual(["a", "b"]);
    expect(m.outputs.map((p) => p.name)).toEqual(["y"]);
    expect(evalCodeBlock(m, { a: "1", b: "1" }).y).toBe("1");
    expect(evalCodeBlock(m, { a: "1", b: "0" }).y).toBe("0");
  });

  it("updates layout pin count when ports change", () => {
    const one = layoutCodeBlock(parseCodeBlock("def f(a) -> (y):\n  y = not a\n"));
    const two = layoutCodeBlock(
      parseCodeBlock("def f(a, b, c) -> (y, z):\n  y = a\n  z = b\n"),
    );
    expect(one.pins.filter((p) => p.direction === "in")).toHaveLength(1);
    expect(two.pins.filter((p) => p.direction === "in")).toHaveLength(3);
    expect(two.pins.filter((p) => p.direction === "out")).toHaveLength(2);
    expect(two.height).toBeGreaterThan(one.height);
  });

  it("simulates a wired code block end-to-end", () => {
    const src = defaultCodeBlockSource();
    const box = layoutCodeBlock(parseCodeBlock(src));
    const comps = [
      { id: "blk", typeId: "C-CODE", x: 100, y: 100, code: src },
      { id: "ia", typeId: "C-INPUT", x: 20, y: 100 },
      { id: "ib", typeId: "C-INPUT", x: 20, y: 140 },
      { id: "oy", typeId: "C-OUTPUT", x: 280, y: 120 },
    ];
    const pin = (name: string) => {
      const p = box.pins.find((x) => x.id === name)!;
      return { x: 100 + p.offset.x, y: 100 + p.offset.y };
    };
    const wires = [
      { id: "w1", points: [48, 114, pin("a").x, pin("a").y] },
      { id: "w2", points: [48, 154, pin("b").x, pin("b").y] },
      { id: "w3", points: [pin("y").x, pin("y").y, 280, 134] },
    ];
    const nl = netlistFromCircuit(comps, wires);
    const eng = new JsEngine(nl);
    eng.setInput("ia", "1");
    eng.setInput("ib", "1");
    expect(eng.settle().values["oy.a"]).toBe("1");
  });

  it("tokenizes and evaluates xor keyword", () => {
    expect(evalBitExpr("a xor b", { a: "1", b: "1" })).toBe("0");
    expect(evalBitExpr("a xor b", { a: "1", b: "0" })).toBe("1");
  });
});
