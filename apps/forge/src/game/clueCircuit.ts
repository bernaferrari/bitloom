import { chipIdFor } from "./runner";
import type { Project } from "../model/types";

export type ClueLevel = "and" | "or" | "anotb" | "xor";
export function hasGateClue(id: string): id is ClueLevel {
  return id === "and" || id === "or" || id === "anotb" || id === "xor";
}

export type Gate = "nand" | "not" | "and" | "or";
type Signal = { x: number; y: number; value: number; name: string };
type Stage = Signal & { gate: Gate; inputs: Signal[] };

/** An independent example, never copied into the player's circuit. If a chip is
 * missing, expand the example using only gates already on the parts shelf. */
export function clueCircuit(id: ClueLevel, project: Project, a: number, b: number) {
  const available = (gate: Gate) => !!project.circuits[chipIdFor(gate)]?.isChip;
  const A: Signal = { x: 24, y: 18, value: a, name: "A" };
  const B: Signal = { x: 24, y: 78, value: b, name: "B" };
  const stages: Stage[] = [];
  const gate = (kind: Gate, x: number, y: number, left: Signal, right?: Signal) => {
    const inputs = right ? [left, right] : [left];
    const both = inputs.every((input) => input.value === 1);
    const value =
      kind === "or"
        ? Number(inputs.some((input) => input.value))
        : kind === "and"
          ? Number(both)
          : Number(!both);
    const stage = { gate: kind, inputs, value, name: kind.toUpperCase(), x, y };
    stages.push(stage);
    return stage;
  };
  const invert = (x: number, y: number, input: Signal) =>
    available("not") ? gate("not", x, y, input) : gate("nand", x, y, input, input);

  if (id === "and") {
    invert(215, 48, gate("nand", 114, 48, A, B));
  } else if (id === "or") {
    gate("nand", 215, 48, invert(114, 18, A), invert(114, 78, B));
  } else if (id === "anotb") {
    if (available("and")) gate("and", 215, 48, A, invert(114, 78, B));
    else invert(246, 48, gate("nand", 166, 48, A, invert(86, 78, B)));
  } else if (available("or") && available("and")) {
    gate("and", 215, 48, gate("or", 114, 18, A, B), gate("nand", 114, 78, A, B));
  } else {
    const shared = gate("nand", 86, 48, A, B);
    gate("nand", 246, 48, gate("nand", 166, 18, A, shared), gate("nand", 166, 78, shared, B));
  }
  return { A, B, stages, output: stages[stages.length - 1]! };
}
