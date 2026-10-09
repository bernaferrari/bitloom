import { describe, expect, it } from "vitest";
import { minimize, toExpression } from "./boolean";

const expr = (n: number, ones: number[], names = ["A", "B", "C", "D"]) => toExpression(n, minimize(n, ones), names);

describe("Quine–McCluskey", () => {
  it("handles constants", () => {
    expect(expr(2, [])).toBe("0");
    expect(expr(2, [0, 1, 2, 3])).toBe("1");
  });
  it("finds AND, OR, XOR", () => {
    expect(expr(2, [3])).toBe("A·B");
    expect(expr(2, [1, 2, 3]).split(" + ").sort()).toEqual(["A", "B"]);
    expect(expr(2, [1, 2]).split(" + ").sort()).toEqual(["A'·B", "A·B'"]);
  });
  it("minimises the full-adder carry to majority", () => {
    // Cout = 1 for 011, 101, 110, 111
    expect(expr(3, [3, 5, 6, 7]).split(" + ").sort()).toEqual(["A·B", "A·C", "B·C"]);
  });
  it("collapses a 4-variable group", () => {
    // B'·D' corners
    expect(expr(4, [0, 2, 8, 10])).toBe("B'·D'");
  });
});
