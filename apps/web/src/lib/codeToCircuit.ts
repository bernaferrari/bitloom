/**
 * Code → placeable circuit (teaching subset).
 * Prefer structure when we can elaborate; else keep C-CODE as honest black box.
 */
import { elaborateCodeBlock, elaborateCodeLine, type BooleanNetwork } from "./implementationDepth";
import { placementFromNetwork, type ElaboratePlacement } from "./elaboratePlace";

export type CodeToCircuitResult =
  | {
      kind: "structure";
      net: BooleanNetwork;
      place: ElaboratePlacement;
      source: string;
    }
  | {
      kind: "blackbox";
      reason: string;
      source: string;
      /** Still place a C-CODE block so the board stays runnable. */
      codeBlock: { typeId: "C-CODE"; x: number; y: number; label: string; code: string };
    };

const DEFAULT_CODE = `def block(a, b) -> (y):
  y = a and b
`;

export function codeToCircuit(
  src: string,
  origin = { x: 220, y: 200 },
): CodeToCircuitResult {
  const source = (src || DEFAULT_CODE).trim();
  const net =
    elaborateCodeBlock(source) ||
    elaborateCodeLine(
      source
        .split("\n")
        .map((l) => l.trim())
        .find((l) => /=/.test(l) || l.startsWith("return")) ?? "",
    );
  if (net && net.gates.length > 0) {
    return {
      kind: "structure",
      net,
      place: placementFromNetwork(net, origin),
      source,
    };
  }
  return {
    kind: "blackbox",
    reason: "Could not elaborate structure — placed honest C-CODE black box",
    source,
    codeBlock: {
      typeId: "C-CODE",
      x: origin.x,
      y: origin.y,
      label: "block",
      code: source,
    },
  };
}

/** Half-adder nestable block (Block rung). */
export function aluBitBlockNet(): BooleanNetwork {
  return {
    id: "block.alu1",
    title: "1-bit ALU slice",
    inputs: ["A", "B"],
    outputs: ["Sum", "Carry"],
    gates: [
      { id: "xor", typeId: "C-XOR", inputs: ["A", "B"], output: "Sum" },
      { id: "and", typeId: "C-AND", inputs: ["A", "B"], output: "Carry" },
    ],
    expr: "Sum=A⊕B · Carry=A∧B",
  };
}

export function placeAluBitBlock(origin = { x: 200, y: 200 }): ElaboratePlacement {
  return placementFromNetwork(aluBitBlockNet(), origin);
}
