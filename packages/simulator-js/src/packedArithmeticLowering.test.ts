import { describe, expect, it } from "vitest";
import { createPackedLogicValue, type PackedLogicValue } from "@signal-foundry/core";
import { PackedEngineV2 } from "./packedEngineV2";
import { elaboratePackedNetlistV2, type PackedGateSpecV2 } from "./packedNetlistV2";
import { lowerPackedArithmeticPart } from "./packedArithmeticLowering";

const value = (bits: string) => createPackedLogicValue([...bits] as PackedLogicValue["bits"]);
const bits = (number: number) => (number & 255).toString(2).padStart(8, "0");

function arithmetic(op: string) {
  const lowered = lowerPackedArithmeticPart(`C-BUS8-${op}`, "arithmetic", (pin) => pin);
  if (!lowered) throw new Error(`missing arithmetic ${op}`);
  const inputs: PackedGateSpecV2[] = ["a", "b"].map((pin) => ({
    id: pin,
    kind: "input",
    ports: { output: pin },
    config: { value: value("00000000") },
  }));
  const flat = elaboratePackedNetlistV2({
    version: "packed-netlist-v2",
    top: "main",
    modules: {
      main: {
        nodes: [...["a", "b", "y"].map((id) => ({ id, width: 8 })), ...lowered.nodes],
        gates: [...inputs, ...lowered.gates],
      },
    },
  });
  const engine = new PackedEngineV2(flat);
  return (a: string, b = "00000000") => {
    engine.setInput("main/a", value(a));
    engine.setInput("main/b", value(b));
    const result = engine.settle();
    expect(result.oscillation).toBe(false);
    return result.values["main.y"]!.bits.join("");
  };
}

describe("eight-bit arithmetic primitive lowering", () => {
  it("multiplies and divides unsigned operands across boundaries and deterministic varied operands", () => {
    const multiply = arithmetic("MUL");
    const divide = arithmetic("DIV");
    const boundaries = [0, 1, 2, 3, 7, 8, 15, 16, 31, 63, 64, 127, 128, 129, 254, 255];
    const pairs = boundaries.flatMap((a) => boundaries.map((b) => [a, b] as const));
    for (let a = 0; a < 256; a++) pairs.push([a, (a * 73 + 19) & 255]);
    for (const [a, b] of pairs) {
      expect(multiply(bits(a), bits(b)), `${a} × ${b}`).toBe(bits(a * b));
      expect(divide(bits(a), bits(b)), `${a} ÷ ${b}`).toBe(
        b === 0 ? "XXXXXXXX" : bits(Math.floor(a / b)),
      );
    }
  });

  it("negates and counts every possible eight-bit input", () => {
    const negate = arithmetic("NEG");
    const count = arithmetic("POPCOUNT");
    for (let a = 0; a < 256; a++) {
      expect(negate(bits(a)), `−${a}`).toBe(bits(-a));
      expect(count(bits(a)), `ones in ${a}`).toBe(
        bits([...bits(a)].filter((bit) => bit === "1").length),
      );
    }
  });

  it("shifts every input with zero, boundary and oversized amounts", () => {
    const left = arithmetic("SHL");
    const right = arithmetic("SHR");
    const signed = arithmetic("SAR");
    for (let a = 0; a < 256; a++) {
      for (const b of [0, 1, 7, 8, 9, 255]) {
        expect(left(bits(a), bits(b))).toBe(bits(b >= 8 ? 0 : a << b));
        expect(right(bits(a), bits(b))).toBe(bits(b >= 8 ? 0 : a >>> b));
        expect(signed(bits(a), bits(b))).toBe(bits((a < 128 ? a : a - 256) >> Math.min(b, 8)));
      }
    }
  });

  it("propagates unknown and floating inputs without inventing a known result", () => {
    expect(arithmetic("MUL")("00000000", "XZXZXZXZ")).toBe("00000000");
    expect(arithmetic("MUL")("ZZZZZZZZ", "00000000")).toBe("00000000");
    expect(arithmetic("DIV")("11111111", "0000000X")).toBe("XXXXXXXX");
    expect(arithmetic("DIV")("11111111", "00000000")).toBe("XXXXXXXX");
    expect(arithmetic("NEG")("0000000Z")).toBe("XXXXXXXX");
    expect(arithmetic("POPCOUNT")("0000000X")).toBe("0000000X");
    expect(arithmetic("SHL")("11111111", "0000000Z")).toBe("XXXXXXXX");
    expect(arithmetic("SHR")("Z0000001", "00000001")).toBe("0X000000");
    expect(arithmetic("SAR")("Z0000001", "00000001")).toBe("XX000000");
  });

  it("keeps every reported known arithmetic bit valid across all concrete unknown assignments", () => {
    const patterns = [
      ["00001X0Z", "00000011"],
      ["1000X001", "00000Z01"],
      ["ZZ000000", "00000010"],
      ["00000000", "111X11Z1"],
    ] as const;
    const concrete = (pattern: string): number[] => {
      const index = pattern.search(/[XZ]/);
      return index < 0
        ? [parseInt(pattern, 2)]
        : ["0", "1"].flatMap((bit) =>
            concrete(pattern.slice(0, index) + bit + pattern.slice(index + 1)),
          );
    };
    for (const [op, calculate] of [
      ["MUL", (a: number, b: number) => a * b],
      ["DIV", (a: number, b: number) => (b === 0 ? null : Math.floor(a / b))],
    ] as const) {
      const run = arithmetic(op);
      for (const [a, b] of patterns) {
        const observed = run(a, b);
        const possible = concrete(a).flatMap((left) =>
          concrete(b).map((right) => calculate(left, right)),
        );
        [...observed].forEach((bit, index) => {
          if (bit === "X") return;
          expect(
            possible.every((result) => result !== null && bits(result)[index] === bit),
            `${op} ${a} ${b} bit ${index}`,
          ).toBe(true);
        });
      }
    }
  });
});
