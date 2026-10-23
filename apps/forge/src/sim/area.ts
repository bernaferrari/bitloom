import { LIBRARY, circuitTransistors, propsOf } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";

/*
 * Silicon area, the third cost next to gates and time. In a 28 nm-class process a two-input NAND
 * standard cell is about 0.6 µm² for its 4 transistors, so a transistor costs about 0.15 µm² of logic
 * area (wiring and placement density included). Like the timing model, this is for comparing designs.
 */
export const UM2_PER_TRANSISTOR = 0.15;

export function partTransistors(part: Part, project: Project): number {
  if (part.kind === "chip") {
    const inner = project.circuits[String(part.props.circuit)];
    return inner ? circuitTransistors(inner, project.circuits) : 0;
  }
  return LIBRARY[part.kind]?.transistors(propsOf(part)) ?? 0;
}

/** Area of a circuit, chips included, in µm². */
export function circuitArea(circuit: Circuit, project: Project): number {
  return circuitTransistors(circuit, project.circuits) * UM2_PER_TRANSISTOR;
}

export function partArea(part: Part, project: Project): number {
  return partTransistors(part, project) * UM2_PER_TRANSISTOR;
}

/** "86 µm²", "0.012 mm²": the unit that keeps the number short. */
export function formatArea(um2: number): string {
  if (um2 <= 0) return "0 µm²";
  if (um2 < 10_000) return `${um2 < 10 ? um2.toFixed(1) : Math.round(um2).toLocaleString("en")} µm²`;
  const mm2 = um2 / 1e6;
  return `${mm2 < 0.1 ? mm2.toFixed(3) : mm2 < 10 ? mm2.toFixed(2) : mm2.toFixed(1)} mm²`;
}
