import type { RoutePlan } from "../../model/plan";

/**
 * Level of detail for very large boards in 3D. A flat 4,000-gate CPU has hundreds of thousands of wire
 * crossings; lifting a bridge over each one built millions of cable pieces and ran the tab out of memory.
 * Above this many wires the cables cross flat, as on the 2D board (crossings are still never joined:
 * only a junction dot connects).
 */
export const MAX_BRIDGED_WIRES_3D = 2500;

/** The crossings to lift in 3D, or none for a board too big to lift them all. */
export function bridgedHops(plan: RoutePlan | null, wireCount: number): RoutePlan["hops"] {
  if (!plan || wireCount > MAX_BRIDGED_WIRES_3D) return [];
  return plan.hops;
}
