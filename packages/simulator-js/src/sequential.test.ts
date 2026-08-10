
import { describe, expect, it } from "vitest";
import { JsEngine, type Netlist } from "./engine";

describe("register posedge FF", () => {
  it("captures D on 0→1 clock and holds otherwise", () => {
    const nl: Netlist = {
      nodes: ["d", "clk", "q"],
      gates: [
        { id: "in_d", kind: "INPUT", inputs: [], output: "d", drive: "1" },
        { id: "in_clk", kind: "INPUT", inputs: [], output: "clk", drive: "0" },
        { id: "reg", kind: "REGISTER", inputs: ["d", "clk"], output: "q" },
      ],
    };
    const eng = new JsEngine(nl);
    // idle low
    eng.settle();
    expect(eng.get("q")).toBe("0");

    // rising edge with D=1
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("1");

    // D changes while CLK high — FF holds (not latch)
    eng.setInput("in_d", "0");
    eng.settle();
    expect(eng.get("q")).toBe("1");

    // falling edge — still hold
    eng.setInput("in_clk", "0");
    eng.settle();
    expect(eng.get("q")).toBe("1");

    // D=0 already; rising edge captures 0
    eng.setInput("in_clk", "1");
    eng.settle();
    expect(eng.get("q")).toBe("0");
  });

  it("applies synchronous reset only on a rising edge", () => {
    const engine = new JsEngine({
      nodes: ["d", "clk", "rst", "q"],
      gates: [
        { id: "d", kind: "INPUT", inputs: [], output: "d", drive: "1" },
        { id: "clk", kind: "INPUT", inputs: [], output: "clk", drive: "0" },
        { id: "rst", kind: "INPUT", inputs: [], output: "rst", drive: "0" },
        { id: "ff", kind: "DFF", inputs: ["d", "clk", "rst"], output: "q" },
      ],
    });
    engine.settle();
    engine.setInput("clk", "1");
    engine.settle();
    expect(engine.get("q")).toBe("1");
    engine.setInput("clk", "0");
    engine.setInput("rst", "1");
    engine.settle();
    expect(engine.get("q")).toBe("1");
    engine.setInput("clk", "1");
    engine.settle();
    expect(engine.get("q")).toBe("0");
  });
});
