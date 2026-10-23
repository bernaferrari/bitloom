import { expect, it } from "vitest";
import { routeCircuit } from "./geometry";
import type { Circuit, Part, Project, Wire } from "./types";

const part = (id: string, kind: string, x: number, y: number, label?: string): Part => ({ id, kind, x, y, rot: 0, props: {}, ...(label ? { label } : {}) });
const wire = (id: string, from: string, to: string, toPin = "i0"): Wire => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin: toPin } });

it("never lets two different signals share a run, even with a single free column", () => {
  // Switches end at x = 4 and the tags start at x = 6: there is exactly one column in between.
  const circuit: Circuit = {
    id: "m", name: "m", notes: [],
    parts: [part("a", "switch", 0, 0, "A"), part("b", "switch", 0, 6, "B"), part("g", "and", 12, -1), part("s1", "tag-send", 6, 12, "bus"), part("s2", "tag-send", 6, 16, "bus")],
    wires: [wire("w1", "a", "g"), wire("w2", "a", "s1", "i"), wire("w3", "b", "s2", "i")],
  };
  const project: Project = { id: "p", name: "p", main: "m", circuits: { m: circuit }, updatedAt: 0 };
  const routes = routeCircuit(circuit, project);
  const source = new Map(circuit.wires.map((w) => [w.id, w.from.part]));
  const segments = [...routes].flatMap(([id, points]) => points.slice(1).map((b, i) => ({ id, a: points[i]!, b })));
  for (const s of segments) for (const t of segments) {
    if (source.get(s.id) === source.get(t.id)) continue;
    const horizontal = s.a.y === s.b.y && t.a.y === t.b.y && s.a.y === t.a.y;
    const vertical = s.a.x === s.b.x && t.a.x === t.b.x && s.a.x === t.a.x;
    if (!horizontal && !vertical) continue;
    const axis = horizontal ? "x" : "y";
    const overlap = Math.min(Math.max(s.a[axis], s.b[axis]), Math.max(t.a[axis], t.b[axis])) - Math.max(Math.min(s.a[axis], s.b[axis]), Math.min(t.a[axis], t.b[axis]));
    expect(overlap, `${s.id} and ${t.id} share a run`).toBeLessThanOrEqual(0);
  }
});
