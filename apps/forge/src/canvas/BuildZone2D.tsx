import { memo } from "react";
import { LIBRARY, partGeom } from "../model/library";
import { G, type Circuit, type Project } from "../model/types";
import "./buildZone2D.css";

/**
 * The room a puzzle saves for your circuit: a very faint rounded plate between the inputs and the outputs.
 * It only frames a fresh board, and fades away with the first part or wire you add.
 */
export const BuildZone2D = memo(function BuildZone2D({ circuit, project }: { circuit: Circuit; project: Project }) {
  const ins = circuit.parts.filter((p) => LIBRARY[p.kind]?.boundary === "input" && p.rot === 0);
  const outs = circuit.parts.filter((p) => LIBRARY[p.kind]?.boundary === "output" && p.rot === 0);
  if (!ins.length || !outs.length) return null;
  const box = (p: (typeof ins)[number]) => {
    const g = partGeom(p, project);
    return { x0: p.x, y0: p.y, x1: p.x + g.w, y1: p.y + g.h };
  };
  const a = ins.map(box);
  const b = outs.map(box);
  const x0 = Math.max(...a.map((r) => r.x1)) + 1.5;
  const x1 = Math.min(...b.map((r) => r.x0)) - 1.5;
  if (x1 - x0 < 3) return null;
  const y0 = Math.min(...a.map((r) => r.y0), ...b.map((r) => r.y0)) - 1;
  const y1 = Math.max(...a.map((r) => r.y1), ...b.map((r) => r.y1)) + 1;
  const empty = circuit.wires.length === 0 && circuit.parts.every((p) => LIBRARY[p.kind]?.boundary || p.locked);
  return (
    <rect
      className="cs-build-zone"
      data-build-zone={empty ? "open" : "used"}
      x={x0 * G}
      y={y0 * G}
      width={(x1 - x0) * G}
      height={(y1 - y0) * G}
      rx={12}
      pointerEvents="none"
    />
  );
});
