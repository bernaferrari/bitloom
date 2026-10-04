import { createPackedLogicValue } from "@signal-foundry/core";
import type { PackedGateSpecV2, PackedNodeV2 } from "./packedNetlistV2";

type BinaryOp = Extract<PackedGateSpecV2, { kind: "binary" }>["op"];
type ShiftDirection = Extract<PackedGateSpecV2, { kind: "shift" }>["direction"];

/** Lower editor arithmetic into primitives supported by both production engines. */
export function lowerPackedArithmeticPart(
  typeId: string,
  id: string,
  pin: (pinId: string) => string,
): Readonly<{ nodes: readonly PackedNodeV2[]; gates: readonly PackedGateSpecV2[] }> | null {
  if (!/^C-BUS8-(MUL|DIV|NEG|SHL|SHR|SAR|POPCOUNT)$/.test(typeId)) return null;
  const nodes: PackedNodeV2[] = [];
  const gates: PackedGateSpecV2[] = [];
  const node = (width: number) => {
    const next = `${id}_n_${nodes.length}`;
    nodes.push({ id: next, width });
    return next;
  };
  const gateId = () => `${id}_step_${gates.length}`;
  const constants = new Map<string, string>();
  const constant = (bits: string) => {
    const cached = constants.get(bits);
    if (cached) return cached;
    const output = node(bits.length);
    gates.push({
      id: gateId(),
      kind: "input",
      ports: { output },
      config: { value: createPackedLogicValue([...bits] as ("0" | "1" | "X")[]) },
    });
    constants.set(bits, output);
    return output;
  };
  const binary = (
    op: BinaryOp,
    left: string,
    right: string,
    output = node(op === "equal" || op === "unsigned-less-than" ? 1 : 8),
  ) => {
    gates.push({ id: gateId(), kind: "binary", op, ports: { left, right, output } });
    return output;
  };
  const slice = (input: string, msb: number, lsb = msb) => {
    const output = node(msb - lsb + 1);
    gates.push({ id: gateId(), kind: "slice", ports: { input, output }, config: { msb, lsb } });
    return output;
  };
  const concat = (inputs: readonly string[], width = 8) => {
    const output = node(width);
    gates.push({ id: gateId(), kind: "concat", ports: { inputs, output } });
    return output;
  };
  const mux = (whenZero: string, whenOne: string, select: string, output = node(8)) => {
    gates.push({ id: gateId(), kind: "mux", ports: { whenZero, whenOne, select, output } });
    return output;
  };
  const shift = (value: string, amount: string, direction: ShiftDirection, output = node(8)) => {
    gates.push({ id: gateId(), kind: "shift", direction, ports: { value, amount, output } });
    return output;
  };
  const a = pin("a");
  const y = pin("y");
  const zero = () => constant("00000000");
  if (typeId === "C-BUS8-NEG") {
    binary("sub", zero(), a, y);
  } else if (typeId === "C-BUS8-SHL" || typeId === "C-BUS8-SHR" || typeId === "C-BUS8-SAR") {
    shift(
      a,
      pin("b"),
      typeId === "C-BUS8-SHL" ? "left" : typeId === "C-BUS8-SHR" ? "right" : "arithmetic-right",
      y,
    );
  } else if (typeId === "C-BUS8-MUL" || typeId === "C-BUS8-POPCOUNT") {
    let sum = zero();
    for (let bit = 0; bit < 8; bit++) {
      const term =
        typeId === "C-BUS8-MUL"
          ? mux(
              zero(),
              shift(a, constant(bit.toString(2).padStart(8, "0")), "left"),
              slice(pin("b"), bit),
            )
          : concat([constant("0000000"), slice(a, bit)]);
      sum = binary("add", sum, term, bit === 7 ? y : node(8));
    }
  } else {
    // Restoring division consumes one dividend bit per stage. Each tentative
    // remainder fits eight bits because the consumed dividend prefix does too.
    const b = pin("b");
    let remainder = zero();
    let quotient = zero();
    for (let bit = 7; bit >= 0; bit--) {
      const tentative = concat([slice(remainder, 6, 0), slice(a, bit)]);
      const less = binary("unsigned-less-than", tentative, b);
      remainder = mux(binary("sub", tentative, b), tentative, less);
      const digit = node(1);
      gates.push({ id: gateId(), kind: "unary", op: "not", ports: { input: less, output: digit } });
      quotient = concat([slice(quotient, 6, 0), digit]);
    }
    mux(quotient, constant("XXXXXXXX"), binary("equal", b, zero()), y);
  }
  return { nodes, gates };
}
