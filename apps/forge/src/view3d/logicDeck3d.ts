import * as THREE from "three";
import { extrude, roundedRectShape, S } from "./three-util";
import { PAL } from "./tokens3d";

export interface LogicDeckBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The paper slab sits just below the cables; it is the 2D board lifted off the desk. */
export const LOGIC_DECK_TOP = -0.001;
const MARGIN = 3;
const THICKNESS = 0.045;
const BEVEL = 0.009;
/** Height of the slab's underside: the desk sits here. */
export const LOGIC_DECK_BOTTOM = LOGIC_DECK_TOP - THICKNESS - BEVEL * 2;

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

/** Faint dots every two grid units, like the 2D board (--grid-dot on --canvas). */
let dots: THREE.DataTexture | null = null;
let dotsKey = "";
function dotTexture() {
  // Rebuilt only when the theme moves the paper or dot colour.
  const key = PAL.slab + PAL.gridDot;
  if (dots && dotsKey === key) return dots;
  dots?.dispose();
  dotsKey = key;
  // Built from data (no canvas): a dot at each tile corner, so the tiles meet in one round dot.
  const n = 64;
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const paper = rgb(PAL.slab), dot = rgb(PAL.gridDot);
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = Math.min(x + 0.5, n - x - 0.5), dy = Math.min(y + 0.5, n - y - 0.5);
    const k = Math.max(0, Math.min(1, 3.1 - Math.hypot(dx, dy)));
    const i = (y * n + x) * 4;
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(paper[c]! + (dot[c]! - paper[c]!) * k);
    data[i + 3] = 255;
  }
  dots = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  dots.wrapS = dots.wrapT = THREE.RepeatWrapping;
  dots.colorSpace = THREE.SRGBColorSpace;
  dots.magFilter = THREE.LinearFilter;
  dots.minFilter = THREE.LinearMipmapLinearFilter;
  dots.generateMipmaps = true;
  dots.anisotropy = 8;
  dots.needsUpdate = true;
  return dots;
}

/**
 * A finite paper work slab with the board's dot grid. All per-deck resources belong to this
 * group (the dot texture is shared and never disposed), so Scene3D's disposeGroup can release it.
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
  const radius = Math.min(0.115, width / 5, height / 5);
  const bodyGeometry = extrude(roundedRectShape(width - BEVEL * 2, height - BEVEL * 2, radius - BEVEL), THICKNESS, BEVEL);
  bodyGeometry.computeBoundingBox();
  // Cap UVs are shape coordinates in world units: one dot tile per two grid units, aligned to the grid.
  const map = dotTexture().clone();
  map.repeat.set(1 / (2 * S), 1 / (2 * S));
  const frac = (value: number) => value - Math.floor(value);
  map.offset.set(frac((x + BEVEL) / (2 * S)), frac(-(z + BEVEL) / (2 * S)));
  map.needsUpdate = true;
  const face = new THREE.MeshStandardMaterial({ color: "#ffffff", map, metalness: 0, roughness: 0.92 });
  const body = new THREE.Mesh(bodyGeometry, [
    face,
    new THREE.MeshStandardMaterial({ color: PAL.slabSide, metalness: 0, roughness: 0.9 }),
  ]);
  body.name = "deck-slab";
  body.userData.tex = map;
  body.position.set(x + BEVEL, LOGIC_DECK_TOP - bodyGeometry.boundingBox!.max.y, z + BEVEL);
  body.receiveShadow = true;
  body.castShadow = true;
  deck.add(body);
  // A rounded contact shadow on the desk keeps the slab grounded even on
  // software renderers without shadow maps. One quad for any circuit size.
  const spread = 0.22;
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(width + spread * 2, height + spread * 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        extent: { value: new THREE.Vector2(width / 2 - radius, height / 2 - radius) },
        radius: { value: radius },
      },
      vertexShader: `
        varying vec2 local;
        void main() {
          local = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform vec2 extent;
        uniform float radius;
        varying vec2 local;
        void main() {
          vec2 delta = abs(local) - extent;
          float d = length(max(delta, 0.)) + min(max(delta.x, delta.y), 0.) - radius;
          float close = 1. - smoothstep(-.04, .08, d);
          float soft = 1. - smoothstep(-.12, .22, d);
          gl_FragColor = vec4(.006, .011, .036, .20 * close + .18 * soft);
          #include <colorspace_fragment>
        }`,
    }),
  );
  contact.name = "deck-contact";
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(x + width / 2 + .018, LOGIC_DECK_BOTTOM + .007, z + height / 2 + .045);
  deck.add(contact);
  return deck;
}
