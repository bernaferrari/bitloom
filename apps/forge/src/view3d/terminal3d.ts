import * as THREE from "three";
import type { Vec } from "../model/types";

const INNER_HALF_WIDTH = 0.018;
const BEVEL = 0.002;
export const TERMINAL_CABLE_MARGIN = 0.001;
/** The bevel extends into the opening; leave visible clearance on both sides. */
export const TERMINAL_MAX_CABLE_WIDTH = 2 * (INNER_HALF_WIDTH - BEVEL - TERMINAL_CABLE_MARGIN);

/** A lead enters a low, open-ended sleeve along the pin's actual routing direction.
 * No decorative holes facing the sky: the conductor passes through the opening.
 */
export function terminalFrame(x: number, z: number, height: number, outward: Vec) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, height, z),
    new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0), -Math.atan2(outward.y, outward.x),
    ),
    new THREE.Vector3(1, 1, 1),
  );
}

/** Three sides of a rectangular cable entry. Its open ends lie on the local X axis. */
export function terminalSleeveGeometry() {
  const shape = new THREE.Shape();
  // The cross-section is a U, with its open bottom resting on the routing plane.
  shape.moveTo(-0.025, 0);
  shape.lineTo(-0.025, 0.032);
  shape.lineTo(0.025, 0.032);
  shape.lineTo(0.025, 0);
  shape.lineTo(INNER_HALF_WIDTH, 0);
  shape.lineTo(INNER_HALF_WIDTH, 0.025);
  shape.lineTo(-INNER_HALF_WIDTH, 0.025);
  shape.lineTo(-INNER_HALF_WIDTH, 0);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055, bevelEnabled: true, bevelSegments: 3,
    steps: 1, bevelSize: BEVEL, bevelThickness: BEVEL,
  });
  // Shape X becomes world Z; extrusion Z becomes the cable's X axis.
  geometry.rotateY(Math.PI / 2);
  geometry.translate(-0.0275, 0, 0);
  return geometry;
}

/** A gate inspection terminal is open above: the access lead can rise visibly out of it. */
export function openTerminalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-.025, .025); shape.lineTo(-.025, 0);
  shape.lineTo(.025, 0); shape.lineTo(.025, .025);
  shape.lineTo(.018, .025); shape.lineTo(.018, .004);
  shape.lineTo(-.018, .004); shape.lineTo(-.018, .025); shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: .055, bevelEnabled: false, steps: 1 });
  geometry.rotateY(Math.PI / 2); geometry.translate(-.0275, 0, 0);
  return geometry;
}
