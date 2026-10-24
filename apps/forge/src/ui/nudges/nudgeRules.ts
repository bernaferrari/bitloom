import { LIBRARY } from "../../model/library";
import type { Circuit } from "../../model/types";

/*
 * When a quiet hint is worth showing. Pure rules over the board, so they are easy to test and
 * never depend on timing: the component decides when the moment has settled.
 */

/** Selected gates (or chips) wired to at least one other selected one: something that already works together. */
export function connectedSelection(circuit: Circuit, selection: readonly string[]): number {
  const chosen = new Set(
    circuit.parts.filter((part) => selection.includes(part.id) && !part.locked && (part.kind === "chip" || LIBRARY[part.kind]?.isGate)).map((part) => part.id),
  );
  const linked = new Set<string>();
  for (const wire of circuit.wires)
    if (chosen.has(wire.from.part) && chosen.has(wire.to.part) && wire.from.part !== wire.to.part) {
      linked.add(wire.from.part);
      linked.add(wire.to.part);
    }
  return linked.size;
}

/** Copies of each chip on one board. */
export function chipCounts(circuit: Circuit): Map<string, number> {
  const counts = new Map<string, number>();
  for (const part of circuit.parts) if (part.kind === "chip") counts.set(String(part.props.circuit), (counts.get(String(part.props.circuit)) ?? 0) + 1);
  return counts;
}

/**
 * The chip just placed by hand for the third time (or more): its count grew by exactly one and
 * reached three. Repeat, paste and undo change counts by other amounts and never trigger it.
 */
export function placedThird(before: Map<string, number>, after: Map<string, number>): string | null {
  for (const [id, n] of after) if (n >= 3 && n - (before.get(id) ?? 0) === 1) return id;
  return null;
}
