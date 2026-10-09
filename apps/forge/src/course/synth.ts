import type { Implicant } from "../logic/boolean";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { uid } from "../state/store";

/** Turn a minimised sum-of-products into a real, wired, two-level circuit. */
export function synthesize(name: string, vars: string[], outputs: { label: string; imps: Implicant[] }[]): Project {
  const n = vars.length;
  const parts: Part[] = [];
  const wires: Wire[] = [];
  const add = (kind: string, x: number, y: number, props: Part["props"] = {}, label?: string) => {
    const id = uid("n_");
    parts.push({ id, kind, x, y, rot: 0, props, label });
    return id;
  };
  const wire = (a: string, ap: string, b: string, bp: string) => wires.push({ id: uid("w_"), from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  const sw = vars.map((v, i) => add("switch", 0, i * 6, {}, v));
  const inv = vars.map((_, i) => {
    const used = outputs.some((o) => o.imps.some((p) => !(p.mask & (1 << (n - 1 - i))) && !(p.value & (1 << (n - 1 - i)))));
    if (!used) return null;
    const id = add("not", 8, i * 6 + 2);
    wire(sw[i]!, "o", id, "i0");
    return id;
  });
  let row = 0;
  outputs.forEach((out, oi) => {
    const terms: { id: string; pin: string }[] = [];
    out.imps.forEach((p) => {
      const lits: { id: string; pin: string }[] = [];
      for (let i = 0; i < n; i++) {
        const bit = 1 << (n - 1 - i);
        if (p.mask & bit) continue;
        lits.push(p.value & bit ? { id: sw[i]!, pin: "o" } : { id: inv[i]!, pin: "o" });
      }
      if (lits.length === 0) {
        const c = add("const", 18, row * 6, { bits: 1, value: 1 });
        terms.push({ id: c, pin: "o" });
      } else if (lits.length === 1) terms.push(lits[0]!);
      else {
        const g = add("and", 18, row * 6, { inputs: lits.length });
        lits.forEach((l, k) => wire(l.id, l.pin, g, `i${k}`));
        terms.push({ id: g, pin: "o" });
      }
      row++;
    });
    const led = add("led", 38, oi * 8 + 2, {}, out.label);
    if (terms.length === 0) {
      const c = add("const", 30, oi * 8 + 2, { bits: 1, value: 0 });
      wire(c, "o", led, "i");
    } else if (terms.length === 1) wire(terms[0]!.id, terms[0]!.pin, led, "i");
    else {
      const g = add("or", 28, oi * 8 + 1, { inputs: Math.min(8, terms.length) });
      terms.slice(0, 8).forEach((tm, k) => wire(tm.id, tm.pin, g, `i${k}`));
      wire(g, "o", led, "i");
    }
  });
  const main: Circuit = { id: uid("c_"), name: "Main", parts, wires, notes: [] };
  return { id: uid("p_"), name, main: main.id, circuits: { [main.id]: main }, updatedAt: Date.now() };
}
