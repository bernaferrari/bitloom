export type JunctionRule = "both" | "all" | "any" | "different" | "flip" | "pass";
export interface GateJunction { rule: JunctionRule; symbol: string; inverted: boolean }

/** A presentation of the rule, never a second evaluation of the circuit. */
export function gateJunction(kind: string, inputCount: number): GateJunction | null {
  if (inputCount < 1) return null;
  if (kind === "not") return { rule: "flip", symbol: "¬", inverted: false };
  if (kind === "buf") return { rule: "pass", symbol: "=", inverted: false };
  if (inputCount < 2) return null;
  if (kind === "and" || kind === "nand") return { rule: inputCount === 2 ? "both" : "all", symbol: "∧", inverted: kind === "nand" };
  if (kind === "or" || kind === "nor") return { rule: "any", symbol: "∨", inverted: kind === "nor" };
  // With more than two inputs, XOR tests odd parity rather than pairwise difference.
  if ((kind === "xor" || kind === "xnor") && inputCount === 2)
    return { rule: "different", symbol: "≠", inverted: kind === "xnor" };
  return null;
}
