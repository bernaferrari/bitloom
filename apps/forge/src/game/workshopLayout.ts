import { partBounds } from "../model/geometry";
import type { Project } from "../model/types";
import type { Order } from "./hub";
import { laneCone } from "./hubsim";

export const HUB_INPUT_X = -24;
export const HUB_OUTPUT_X = 18;

export function laneHeight(order: Order) {
  return Math.max(
    Math.max(order.inputs.length, order.outputs.length) * 3 + 3,
    (order.die?.h ?? 0) + 3,
  );
}

export function laneTop(order: Order, lane: number, totalLanes: number) {
  return Math.round(lane * laneHeight(order) - (totalLanes * laneHeight(order)) / 2);
}

export function dieRect(order: Order, lane: number, totalLanes: number) {
  if (!order.die) return null;
  return {
    x: Math.round((HUB_INPUT_X + 6 + HUB_OUTPUT_X) / 2) - Math.round(order.die.w / 2),
    y: laneTop(order, lane, totalLanes) - 1,
    w: order.die.w,
    h: order.die.h,
  };
}

/** Geometry is checked against the captured project, never the live editor. */
export function workshopLaneFits(project: Project, order: Order, lane: number, totalLanes: number) {
  const rect = dieRect(order, lane, totalLanes);
  if (!rect) return true;
  const circuit = project.circuits[project.main];
  if (!circuit) return false;
  for (const id of laneCone(project, lane)) {
    const part = circuit.parts.find((candidate) => candidate.id === id);
    if (!part) continue;
    const bounds = partBounds(part, project);
    if (
      bounds.x < rect.x ||
      bounds.y < rect.y ||
      bounds.x + bounds.w > rect.x + rect.w ||
      bounds.y + bounds.h > rect.y + rect.h
    )
      return false;
  }
  return true;
}
