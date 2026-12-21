import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { computeTruthTable } from "../ui/truthTable";
import { buildHalfAdder } from "./examples";

export type RepairGate = "or" | "and" | "xor" | "nand" | "nor" | "xnor";

/** Reuse the editor's half adder. Keep part identities across swaps and translations,
 * while each project stays independent if opened in the editor. */
export function repairProject(gate: RepairGate, locale: Locale): Project {
  const project = buildHalfAdder(locale);
  const main = project.circuits[project.main]!;
  const ids = new Map<string, string>();
  for (const part of main.parts) {
    if (part.kind === "switch") ids.set(part.id, part.label === "A" ? "repair-a" : "repair-b");
    if (part.kind === "xor" || part.kind === "and") {
      const role = part.kind === "xor" ? "repair-sum" : "repair-carry";
      ids.set(part.id, role + "-gate");
      const light = main.wires.find((w) => w.from.part === part.id)!.to.part;
      ids.set(light, role);
    }
  }
  for (const part of main.parts) {
    part.id = ids.get(part.id)!;
    if (part.kind === "xor") part.kind = gate;
  }
  for (const wire of main.wires) {
    wire.from.part = ids.get(wire.from.part)!;
    wire.to.part = ids.get(wire.to.part)!;
    wire.id = wire.to.part + "-" + wire.to.pin;
  }
  return project;
}

/** Compute all four answers from the actual wiring, independently of the live editor. */
export function repairRows(project: Project) {
  const table = computeTruthTable(project, project.main);
  if ("error" in table || table.sequential || table.rows.length !== 4) {
    throw new Error("Expected a two-input combinational adder");
  }
  // Truth tables use canvas order. Read by role even if parts were moved.
  const aIndex = table.inputs.findIndex((part) => part.id === "repair-a");
  const bIndex = table.inputs.findIndex((part) => part.id === "repair-b");
  const sumIndex = table.outputs.findIndex((part) => part.id === "repair-sum");
  const carryIndex = table.outputs.findIndex((part) => part.id === "repair-carry");
  return table.rows
    .map(({ ins, outs }) => {
      const a = ins[aIndex];
      const b = ins[bIndex];
      const low = outs[sumIndex];
      const high = outs[carryIndex];
      if (a === undefined || b === undefined || !low || !high || low.u || high.u) {
        throw new Error("Expected connected adder inputs and outputs");
      }
      const sum = low.v;
      const carry = high.v;
      const expected = a + b;
      const actual = 2 * carry + sum;
      return { a, b, sum, carry, expected, actual, pass: actual === expected };
    })
    .sort((left, right) => left.a - right.a || left.b - right.b);
}
