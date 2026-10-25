import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { exportVerilog } from "../export/verilog";
import { LIBRARY, gateWidth } from "./library";
import type { Circuit, Part, Project, Wire } from "./types";

let n = 0;
const part = (kind: string, props: Part["props"] = {}): Part => ({ id: `p${n++}`, kind, x: 0, y: n * 6, rot: 0, props });
const wire = (a: Part, ap: string, b: Part, bp: string): Wire => ({ id: `w${n++}`, from: { part: a.id, pin: ap }, to: { part: b.id, pin: bp } });
const project = (parts: Part[], wires: Wire[]): Project => {
  const c: Circuit = { id: "m", name: "m", parts, wires, notes: [] };
  return { id: "t", name: "t", main: "m", circuits: { m: c }, updatedAt: 0 };
};

describe("gate negate and size (Logisim attributes)", () => {
  it("a negated input inverts before the gate", () => {
    const a = part("switch");
    const b = part("switch");
    const g = part("and", { negate: 0b10 });
    const l = part("led");
    const e = new Engine();
    e.compile(project([a, b, g, l], [wire(a, "o", g, "i0"), wire(b, "o", g, "i1"), wire(g, "o", l, "i")]), "m");
    const out = () => e.value(e.netAt(l.id, "i", "in"), 1);
    expect(out().v).toBe(0); // 0 AND ¬0
    e.setInput(a.id, 1);
    expect(out().v).toBe(1); // 1 AND ¬0
    e.setInput(b.id, 1);
    expect(out().v).toBe(0); // 1 AND ¬1
  });

  it("an unknown input stays unknown when negated", () => {
    const a = part("switch");
    const g = part("or", { negate: 0b10 });
    const l = part("led");
    const e = new Engine();
    e.compile(project([a, g, l], [wire(a, "o", g, "i0"), wire(g, "o", l, "i")]), "m");
    expect(e.value(e.netAt(l.id, "i", "in"), 1).u).toBe(1);
    e.setInput(a.id, 1);
    expect(e.value(e.netAt(l.id, "i", "in"), 1)).toEqual({ v: 1, u: 0 });
  });

  it("gate size changes only the body width", () => {
    const def = LIBRARY.and!;
    const medium = def.geom({ ...def.defaults });
    const wide = def.geom({ ...def.defaults, size: "wide" });
    expect(medium.w).toBe(gateWidth("medium"));
    expect(wide.w).toBe(gateWidth("wide"));
    expect(wide.pins.map((p) => [p.id, p.at])).toEqual(medium.pins.map((p) => [p.id, p.at]));
    expect(gateWidth("bogus")).toBe(gateWidth("medium"));
  });

  it("Verilog writes ~ on negated inputs", () => {
    const a = part("switch");
    const b = part("switch");
    const g = part("nand", { negate: 0b01 });
    const l = part("led");
    const src = exportVerilog(project([a, b, g, l], [wire(a, "o", g, "i0"), wire(b, "o", g, "i1"), wire(g, "o", l, "i")]), "m").source ?? "";
    expect(src).toMatch(/= ~\(~\w+ & \w+\);/);
  });
});
