import * as THREE from "three";
import { overviewExtrusion } from "./geometryDetail3d";
import { gateShape } from "./three-util";

/** Body height and edge radius of every gate tablet (world units; a grid cell is 0.1). */
export const GATE_T = 0.041;
export const GATE_BEVEL = 0.014;
/** The printable top surface. */
export const GATE_TOP = GATE_T + GATE_BEVEL * 2;

const INVERTED = new Set(["nand", "nor", "xnor", "not"]);
const EXCLUSIVE = new Set(["xor", "xnor"]);

/** The symbol's pieces: the body, the inverting bubble and XOR's second curve. */
function gateShapes(kind: string, W: number, H: number) {
  const shapes = [gateShape(kind, W, H)];
  if (INVERTED.has(kind)) {
    const bubble = new THREE.Shape();
    bubble.absarc(W - 0.028, -H / 2, 0.024, 0, Math.PI * 2, false);
    shapes.push(bubble);
  }
  if (EXCLUSIVE.has(kind)) {
    const rib = new THREE.Shape();
    const t = 0.007;
    rib.moveTo(-t, -t);
    rib.quadraticCurveTo(W * 0.24 - t, -H / 2, -t, -H + t);
    rib.quadraticCurveTo(0, -H - t, t, -H + t);
    rib.quadraticCurveTo(W * 0.24 + t, -H / 2, t, -t);
    rib.quadraticCurveTo(0, t, -t, -t);
    rib.closePath();
    shapes.push(rib);
  }
  return shapes;
}

/** Join solids into one geometry with two material groups: 0 = ceramic shell, 1 = coloured foot. */
function joinSolids(solids: THREE.BufferGeometry[], overview = false) {
  const position: number[] = [],
    normal: number[] = [],
    uv: number[] = [];
  const joined = new THREE.BufferGeometry();
  for (const material of [0, 1]) {
    const start = position.length / 3;
    for (const solid of solids) {
      const index = solid.getIndex();
      const p = solid.getAttribute("position"),
        n = solid.getAttribute("normal"),
        t = solid.getAttribute("uv");
      const vertex = (j: number) => (index ? index.getX(j) : j);
      for (const group of solid.groups) {
        for (let k = group.start; k < group.start + group.count; k += 3) {
          const top = Math.max(p.getY(vertex(k)), p.getY(vertex(k + 1)), p.getY(vertex(k + 2)));
          const foot = top <= GATE_BEVEL + 0.00001 || (overview && group.materialIndex === 1);
          if (material !== Number(foot)) continue;
          for (let j = k; j < k + 3; j++) {
            const i = vertex(j);
            position.push(p.getX(i), p.getY(i), p.getZ(i));
            normal.push(n.getX(i), n.getY(i), n.getZ(i));
            uv.push(t?.getX(i) ?? 0, t?.getY(i) ?? 0);
          }
        }
      }
    }
    joined.addGroup(start, position.length / 3 - start, material);
  }
  for (const solid of solids) solid.dispose();
  joined.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  joined.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  joined.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return joined;
}

/** A low moulded cover. Small details keep their own radius so XOR's two curves stay separate. */
export function gateSolid(kind: string, W: number, H: number) {
  return joinSolids(
    gateShapes(kind, W, H).map((shape, index) => {
      const radius = index === 0 ? GATE_BEVEL : 0.008;
      return new THREE.ExtrudeGeometry(shape, {
        depth: GATE_T,
        bevelThickness: GATE_BEVEL,
        bevelSize: radius,
        bevelSegments: 4,
        curveSegments: 12,
      })
        .rotateX(-Math.PI / 2)
        .translate(0, GATE_BEVEL, 0);
    }),
  );
}

/** Keep just a cap and contrasting edge for gates a few pixels tall. */
export function gateOverviewSolid(kind: string, W: number, H: number) {
  return joinSolids(
    gateShapes(kind, W, H).map((shape) => overviewExtrusion(shape, GATE_TOP)),
    true,
  );
}
