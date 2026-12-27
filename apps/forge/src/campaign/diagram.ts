import { partGeom, type PinSpec } from "../model/library";
import { planRoutes, type RouteReq } from "../model/plan";
import { roundedPath } from "../model/geometry";
import type { Wire } from "../model/types";
import { address, kits } from "./hardware";
import type { PathProject, Stage } from "./path";

export type Terminal = PinSpec & {
  key: string;
  name: string;
  x: number;
  y: number;
  selectable: boolean;
};
type Point = { x: number; y: number };
export const width = 146;
export const gap = 44;

export function layout(p: PathProject, id: Stage, compact: boolean, hint?: Wire) {
  const targets = new Set(kits[id].leads.map((lead) => address(lead.to)));
  const ports = new Map<string, Terminal>();
  const blocks = p.circuits[id]!.parts.map((part) => {
    const pins = partGeom(part, p).pins.filter(
      (pin) => pin.pull === undefined && !(part.kind === "counter" && pin.id === "c"),
    );
    const ins = pins.filter((pin) => pin.dir === "in");
    const outs = pins.filter((pin) => pin.dir === "out");
    const size = Math.max(ins.length, outs.length);
    const height = size * gap + 38;
    const x = compact && id === "not" ? 86 : Math.round(part.x * 12.8) + 32;
    const y =
      compact && id === "not"
        ? (part.x / 24) * 152 + 24
        : Math.round(part.y * 12.8 + 90 - height / 2);
    const terminals = [ins, outs].flatMap((list) =>
      list.map((pin, i) => {
        const key = part.id + "." + pin.id;
        const name =
          pin.label ??
          ({ i0: "IN1", i1: "IN2", i: "IN", o: "OUT", q: "Q" } as Record<string, string>)[pin.id] ??
          pin.id;
        const terminal = {
          ...pin,
          name,
          key,
          x: pin.dir === "in" ? x : x + width,
          y: y + 32 + ((size - list.length) / 2 + i + 0.5) * gap,
          selectable: pin.dir === "out" || targets.has(key),
        };
        ports.set(key, terminal);
        return terminal;
      }),
    );
    return { part, terminals, x, y, height };
  });
  // Center the occupied bounds, regardless of where the editor places the chips.
  const offset = Math.min(...blocks.map((b) => b.y)) - 36;
  for (const block of blocks) block.y -= offset;
  for (const terminal of ports.values()) terminal.y -= offset;
  // Match the other editors' route planner. The lesson uses bigger touch
  // targets, so translate its pixel coordinates to routing grid units.
  const scale = 10;
  const grid = (p: Point) => ({ x: p.x / scale, y: p.y / scale });
  const pixels = (p: Point) => ({ x: p.x * scale, y: p.y * scale });
  const wires = p.circuits[id]!.wires;
  const requests: RouteReq[] = [];
  for (const wire of hint ? [...wires, hint] : wires) {
    const src = address(wire.from);
    const from = ports.get(src),
      to = ports.get(address(wire.to));
    if (!from || !to) continue;
    requests.push({
      id: wire === hint ? "guide" : wire.id,
      src,
      a: grid(from),
      b: grid(to),
      da: { x: 1, y: 0 },
      db: { x: -1, y: 0 },
    });
  }
  const obstacles = blocks.map((block) => ({
    ...grid(block),
    w: width / scale,
    h: block.height / scale,
  }));
  // A lesson has a fixed, small number of cards and tracks. Complete the
  // whole route even if the tab was descheduled mid-search.
  const bounded =
    requests.length <= 32 &&
    blocks.length <= 16 &&
    blocks.every((b) => b.x >= 0 && b.x <= 1400 && b.y >= 0 && b.y <= 1000);
  const plan = planRoutes(requests, obstacles, null, {
    settle: true,
    detourBudgetMs: bounded ? Infinity : undefined,
  });
  const junctions = plan.junctions.map((node) => ({ ...pixels(node), wire: node.wire }));
  const sharp = (v: Point) => junctions.some((j) => j.x === v.x && j.y === v.y);
  const paths = new Map(
    Array.from(plan.routes, ([id, points]) => [id, roundedPath(points.map(pixels), 8, sharp)]),
  );
  return {
    paths,
    junctions,
    routes: plan.routes,
    obstacles,
    blocks,
    ports,
    width: compact && id === "not" ? 318 : Math.max(...blocks.map((b) => b.x + width + 32)),
    height: Math.max(...blocks.map((b) => b.y + b.height)) + 40,
  };
}
