import * as THREE from "three";
import { extrude, roundedRectShape, S } from "./three-util";

export interface LogicDeckBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The work surface sits below the schematic's wire plane; it is a support, not a PCB. */
export const LOGIC_DECK_TOP = -0.018;
const MARGIN = 3;
const ETCH_HEIGHT = LOGIC_DECK_TOP + 0.0002;
const COLORS = {
  face: "#273647",
  side: "#132131",
  seam: "#6c8299",
  grid: "#8a9bac",
  registration: "#a3b5c5",
};

function paddedBounds(bounds: LogicDeckBounds): LogicDeckBounds {
  const finite = (value: number) => Number.isFinite(value) ? value : 0;
  const x0 = finite(bounds.x0);
  const x1 = finite(bounds.x1);
  const y0 = finite(bounds.y0);
  const y1 = finite(bounds.y1);
  return {
    x0: Math.min(x0, x1) - MARGIN,
    y0: Math.min(y0, y1) - MARGIN,
    x1: Math.max(x0, x1) + MARGIN,
    y1: Math.max(y0, y1) + MARGIN,
  };
}

/**
 * A finite machined work slab. All resources belong to this group, so Scene3D's
 * normal disposeGroup traversal can release it without a second cache or lifecycle.
 */
export function buildLogicDeck(bounds: LogicDeckBounds): THREE.Group {
  const deck = new THREE.Group();
  deck.name = "logic-work-deck";
  const padded = paddedBounds(bounds);
  deck.userData.bounds = padded;
  const x = padded.x0 * S;
  const z = padded.y0 * S;
  const width = (padded.x1 - padded.x0) * S;
  const height = (padded.y1 - padded.y0) * S;
  const bevel = 0.009;
  const radius = Math.min(0.12, width / 5, height / 5);
  const bodyGeometry = extrude(roundedRectShape(width - bevel * 2, height - bevel * 2, radius - bevel), 0.085, bevel);
  bodyGeometry.computeBoundingBox();
  const body = new THREE.Mesh(bodyGeometry, [
    new THREE.MeshStandardMaterial({ color: COLORS.face, metalness: 0.16, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: COLORS.side, metalness: 0.34, roughness: 0.6 }),
  ]);
  body.name = "deck-slab";
  body.position.set(x + bevel, LOGIC_DECK_TOP - bodyGeometry.boundingBox!.max.y, z + bevel);
  body.receiveShadow = true;
  body.castShadow = true;
  deck.add(body);

  // A single inset seam catches light around the slab instead of a glowing outline.
  const inset = 0.065;
  const seamPoints = roundedRectShape(width - inset * 2, height - inset * 2, radius * 0.65).getPoints(12);
  const seam = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(seamPoints.map((point) => new THREE.Vector3(x + inset + point.x, ETCH_HEIGHT, z + inset - point.y))),
    new THREE.LineBasicMaterial({ color: COLORS.seam, transparent: true, opacity: 0.3, depthWrite: false }),
  );
  seam.name = "deck-machining-seam";
  deck.add(seam);

  // Only major panel lines: the editable canvas already supplies precise alignment feedback.
  // A larger design increases the interval, keeping this layer bounded and visually quiet.
  const longest = Math.max(padded.x1 - padded.x0, padded.y1 - padded.y0);
  const step = 4 * 2 ** Math.max(0, Math.ceil(Math.log2(longest / 128)));
  const border = 0.11;
  const panelLines: number[] = [];
  for (let gx = Math.ceil((padded.x0 + border / S) / step) * step; gx * S < x + width - border; gx += step) {
    panelLines.push(gx * S, ETCH_HEIGHT, z + border, gx * S, ETCH_HEIGHT, z + height - border);
  }
  for (let gy = Math.ceil((padded.y0 + border / S) / step) * step; gy * S < z + height - border; gy += step) {
    panelLines.push(x + border, ETCH_HEIGHT, gy * S, x + width - border, ETCH_HEIGHT, gy * S);
  }
  const gridGeometry = new THREE.BufferGeometry();
  gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(panelLines, 3));
  const grid = new THREE.LineSegments(gridGeometry, new THREE.LineBasicMaterial({ color: COLORS.grid, transparent: true, opacity: 0.09, depthWrite: false }));
  grid.name = "deck-major-grid";
  deck.add(grid);

  // Small registration marks identify the corners without suggesting electrical ports.
  const marks: number[] = [];
  const offset = 0.16;
  const arm = 0.055;
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const cx = sx > 0 ? x + offset : x + width - offset;
    const cz = sz > 0 ? z + offset : z + height - offset;
    marks.push(cx, ETCH_HEIGHT, cz, cx + sx * arm, ETCH_HEIGHT, cz, cx, ETCH_HEIGHT, cz, cx, ETCH_HEIGHT, cz + sz * arm);
  }
  const markGeometry = new THREE.BufferGeometry();
  markGeometry.setAttribute("position", new THREE.Float32BufferAttribute(marks, 3));
  const registration = new THREE.LineSegments(markGeometry, new THREE.LineBasicMaterial({ color: COLORS.registration, transparent: true, opacity: 0.38, depthWrite: false }));
  registration.name = "deck-registration-marks";
  deck.add(registration);
  return deck;
}
