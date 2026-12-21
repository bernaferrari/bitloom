import { describe, expect, it } from "vitest";
import { buildJunction } from "./junction";
import { exploreStates, replayPath, stateNumber } from "../sim/stateTable";
import { Engine } from "../sim/engine";

describe("request-controlled traffic lights", () => {
  it.each([5, 10, 20] as const)(
    "replays every branch in both implementations of %i states",
    (count) => {
      const compact = buildJunction(count, false);
      const flat = buildJunction(count, true);
      const graph = exploreStates(compact)!;
      expect(graph.rows).toHaveLength(count);
      expect(exploreStates(flat)!.rows).toEqual(graph.rows);
      const sim = new Engine();
      sim.compile(flat, flat.main);
      for (const row of graph.rows) {
        for (const [bit, edge] of row.edges.entries()) {
          replayPath(sim, graph, row.path, bit);
          expect(stateNumber(sim, graph)).toBe(row.state);
          expect(edge.next).toBeGreaterThanOrEqual(0);
          expect(edge.next).toBeLessThan(count);
          expect(edge.lights).not.toContain("X");
          const [r, a, g, r2, a2, g2] = edge.lights.map(Number);
          expect(r + a + g).toBe(1);
          expect(r2 + a2 + g2).toBe(1);
          expect(r || r2).toBeTruthy();
          if (sim.ticks % 2) sim.tick();
          sim.tick();
          expect(stateNumber(sim, graph)).toBe(edge.next);
        }
      }
      expect(graph.rows.some((r) => r.edges[0]!.next !== r.edges[1]!.next)).toBe(true);
      expect(graph.noReturn).toEqual([]);
    },
  );
  it("detects a trap after a ROM edit and an unknown after a broken wire", () => {
    const project = buildJunction(20, false);
    const c = project.circuits[project.main]!;
    for (const rom of c.parts.filter((p) => p.kind === "rom" && p.props.bits === 5)) {
      const words = String(rom.props.data).split(" ");
      words[12] = "c";
      rom.props.data = words.join(" ");
    }
    expect(exploreStates(project)!.noReturn).toContain(12);
    const broken = { ...c, wires: c.wires.filter((w) => w.to.pin !== "d") };
    const result = exploreStates({ ...project, circuits: { [c.id]: broken } })!;
    expect(result.rows[0]!.edges[0]!.next).toBeNull();
    expect(result.noReturn).toEqual([]);
  });
});
