import { describe, expect, it } from "vitest";
import { sameElectrics } from "./electrics";
import type { Project } from "../model/types";

const base: Project = {
  id: "p",
  name: "p",
  main: "m",
  updatedAt: 0,
  circuits: {
    m: {
      id: "m",
      name: "m",
      notes: [],
      parts: [
        { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
        { id: "g", kind: "not", x: 5, y: 0, rot: 0, props: {} },
      ],
      wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" } }],
    },
  },
};
const edit = (f: (c: Project["circuits"]["m"]) => Project["circuits"]["m"]): Project => ({ ...base, circuits: { m: f(base.circuits.m!) } });

describe("skip recompiles when nothing electrical changed", () => {
  it("moving, rotating or re-routing keeps the compile", () => {
    expect(sameElectrics(base, edit((c) => ({ ...c, parts: c.parts.map((p) => ({ ...p, x: p.x + 3, rot: 1 as const })) })))).toBe(true);
    expect(sameElectrics(base, edit((c) => ({ ...c, wires: c.wires.map((w) => ({ ...w, via: [{ x: 2, y: 0 }] })) })))).toBe(true);
    expect(sameElectrics(base, edit((c) => ({ ...c, notes: [{ id: "n", x: 0, y: 0, text: "hi", color: "#ffd166" }] })))).toBe(true);
  });
  it("rewiring, changing a kind, a setting or a label recompiles", () => {
    expect(sameElectrics(base, edit((c) => ({ ...c, wires: [] })))).toBe(false);
    expect(sameElectrics(base, edit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === "g" ? { ...p, kind: "buf" } : p)) })))).toBe(false);
    expect(sameElectrics(base, edit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === "a" ? { ...p, props: { bits: 4 } } : p)) })))).toBe(false);
    expect(sameElectrics(base, edit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === "a" ? { ...p, label: "A" } : p)) })))).toBe(false);
    expect(sameElectrics(null, base)).toBe(false);
  });
});
