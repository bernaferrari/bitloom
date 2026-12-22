import type { Project } from "../model/types";
import { buildUnit } from "./processor";
import type { Lanes } from "../model/vectorLanes";
// A tile broadcasts four instructions once. Registers retain the results
// while the shared port serializes one masked pixel per display clock.
export function tileUnits(p: Project, width: Lanes) {
  if (width === 16) return;
  const common = { IR: 7, ROW: 4, EN: 1, CLK: 1, MASK: 16, X: 4 };
  const blue = "#8052ae";
  for (const plane of width === 256 ? [false, true] : [false]) {
    const sheet = plane ? "plane" : "band";
    const inputs: Record<string, number> = { ...common };
    if (!plane && width === 256) inputs.BASE = 2;
    buildUnit(p, sheet, plane ? "256 lanes" : "64 lanes", blue, inputs, { RGB: 3 }, (n) => {
      const bits = n.split("ROW.o", 4);
      const high = !plane && width === 256 ? n.split("BASE.o", 2) : bits.slice(2);
      const select = n.merge(plane ? high : bits.slice(0, 2));
      const outputs = Array.from({ length: 4 }, (_, i) => {
        const id = (plane ? "band" : "strip") + i;
        n.add("chip", { circuit: plane ? "band" : "vector" }, id);
        for (const pin of ["IR", "EN", "CLK", "MASK", "X"]) n.wire(pin + ".o", id + "." + pin);
        if (plane) {
          n.wire("ROW.o", id + ".ROW");
          n.wire(n.k(i, 2), id + ".BASE");
        } else {
          n.wire(n.merge([n.k(i & 1, 1), n.k(i >> 1, 1), ...high]), id + ".ROW");
        }
        return id + ".RGB";
      });
      return { RGB: n.mux(outputs, select, 3) };
    });
    const c = p.circuits[sheet]!;
    for (const part of c.parts) {
      part.x = Math.round(part.x / 11) * 21;
      if (part.kind === "chip") {
        const i = Number(part.id.at(-1));
        part.label = plane ? "Rows " + 4 * i + "–" + (4 * i + 3) : "Strip " + i;
        part.x = 65;
        part.y = 20 * i;
      }
      if (part.kind === "mux") {
        part.x = 91;
        part.y = 34;
      }
      if (part.kind === "probe") {
        part.x = 105;
        part.y = 38;
      }
    }
  }
}
