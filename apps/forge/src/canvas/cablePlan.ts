import type { Circuit, Project, Vec, Wire } from "../model/types";
import type { Scene, WireInfo } from "./scene";

export type Cable = {
  kind: "bundle" | "clock";
  key: string;
  name: string;
  start: Vec;
  end: Vec;
  halfSpan: number;
  wires: Wire[];
  forward: boolean;
  reverse: boolean;
};

const names = new Map([
  ["fabric main", "CPU bus"],
  ["main timing", "CPU clock"],
  ["gpu timing", "GPU clock"],
  ["fabric sram", "Memory"],
  ["fabric gpu", "Rows"],
  ["display gpu", "Video"],
]);

function pair(w: Wire) {
  return JSON.stringify([w.from.part, w.to.part].sort());
}
function endpoints(w: Wire) {
  return JSON.stringify([w.from.part, w.from.pin, w.to.part, w.to.pin]);
}
function byPair<T>(items: T[], wire: (item: T) => Wire) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = pair(wire(item));
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return groups;
}

export function hasNamedPorts(p: Project, id: string) {
  return p.circuits[id]?.parts.some((part) => {
    if (part.kind !== "chip") return false;
    const design = p.circuits[String(part.props.circuit)]?.design;
    return design && Object.values(design.ports).some((port) => port.group?.trim());
  });
}

// An author can declare the group on either package. Both names must agree
// if both ends are grouped, and a partly connected group stays unfolded.
function groupName(scene: Scene, group: WireInfo[]) {
  const first = group[0]!;
  let label: string | undefined;
  for (const end of [first.from, first.to]) {
    if (end.part.kind !== "chip") continue;
    const ports = scene.project.circuits[String(end.part.props.circuit)]?.design?.ports;
    if (!ports) continue;
    const ids = group.map(({ wire: w }) => (w.from.part === end.part.id ? w.from.pin : w.to.pin));
    const labels = ids.map((id) => ports[id]?.group?.trim());
    const name = labels.find(Boolean);
    if (!name) continue;
    if (label && label !== name) return;
    if (labels.some((value) => value !== name)) return;
    const members = end.pins.filter((pin) => ports[pin.spec.id]?.group?.trim() === name);
    if (members.length !== ids.length || new Set(ids).size !== ids.length) return;
    label = name;
  }
  return label;
}

// Only collapse an intact, point-to-point run. Check the whole strip between
// packages so a moved part, tap, detour or crossing stays visible and editable.
export function cablePlan(scene: Scene, reference?: Circuit): Cable[] {
  const actual = byPair(scene.wires, (w) => w.wire);
  const expected = reference && byPair(reference.wires, (w) => w);
  const result: Cable[] = [];
  for (const [key, group] of actual) {
    const first = group[0]!;
    if (first.from === first.to) continue;
    const stock = expected?.get(key);
    // The overview gives both intact divider outputs the same visual treatment.
    // A clock is still one signal. Its action opens the timing trace.
    const clock = stock?.length === 1 && stock[0]!.from.part === "timing";
    if (group.length < 2 && !clock) continue;
    let name;
    if (stock) {
      const ids = new Set(stock.map(endpoints));
      if (group.length !== stock.length || group.some((w) => !ids.delete(endpoints(w.wire))))
        continue;
      name = names.get([first.from.part.id, first.to.part.id].sort().join(" "));
    } else name = groupName(scene, group);
    if (
      !name ||
      group.some(
        (w) =>
          w.mismatch ||
          w.pts.length !== 2 ||
          w.wire.via?.length ||
          scene.fanout.get(w.wire.from.part + ":" + w.wire.from.pin)! > 1,
      )
    )
      continue;
    const vertical = first.x0 === first.x1;
    if (
      group.some((w) =>
        vertical ? w.y0 !== first.y0 || w.y1 !== first.y1 : w.x0 !== first.x0 || w.x1 !== first.x1,
      )
    )
      continue;
    const x0 = Math.min(...group.map((w) => w.x0)),
      x1 = Math.max(...group.map((w) => w.x1));
    const y0 = Math.min(...group.map((w) => w.y0)),
      y1 = Math.max(...group.map((w) => w.y1));
    if ((vertical ? y1 - y0 : x1 - x0) < 8) continue;
    const overlaps = (b: { x0: number; y0: number; x1: number; y1: number }) =>
      b.x1 > x0 && b.x0 < x1 && b.y1 > y0 && b.y0 < y1;
    if (scene.parts.some(overlaps) || scene.wires.some((w) => overlaps(w) && !group.includes(w)))
      continue;
    const x = (x0 + x1) / 2,
      y = (y0 + y1) / 2;
    const ahead = group.map((w) => (vertical ? w.pts[0]!.y === y0 : w.pts[0]!.x === x0));
    result.push({
      key,
      kind: clock ? "clock" : "bundle",
      name,
      start: vertical ? { x, y: y0 } : { x: x0, y },
      end: vertical ? { x, y: y1 } : { x: x1, y },
      halfSpan: vertical ? (x1 - x0) / 2 : (y1 - y0) / 2,
      wires: group.map((w) => w.wire),
      forward: ahead.some(Boolean),
      reverse: ahead.includes(false),
    });
  }
  return result;
}
