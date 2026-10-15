import * as THREE from "three";
import { partBounds, placedPins } from "../model/geometry";
import { mask } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import {
  gateEquation,
  observedPinValue,
  signalDisplay,
  signalFocus,
  type SignalTone,
} from "../render/signalPresentation";
import type { Engine } from "../sim/engine";
import type { Packet, Track } from "./packets";
import { PAL } from "./tokens3d";
import { S } from "./three-util";

export { observedPinValue } from "../render/signalPresentation";

export const SIGNAL_LABEL_CAP = 160;
export const SIGNAL_PACKET_CAP = 96;
export const SIGNAL_CHARACTER_CAP = 1024;
export interface ScreenBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface ProjectedSignal {
  x: number;
  y: number;
  z: number;
  body?: ScreenBox;
}
const overlaps = (a: ScreenBox, b: ScreenBox) =>
  a.x < b.x + b.w + 3 && a.x + a.w + 3 > b.x && a.y < b.y + b.h + 3 && a.y + a.h + 3 > b.y;

export interface SignalAnnotation {
  key: string;
  part: string;
  text: string;
  detail: string;
  tone: SignalTone;
  equation: boolean;
  x: number;
  y: number;
  height: number;
  body?: { x: number; y: number; w: number; h: number; height: number };
}

export const SIGNAL_PART_CAP = 32;

interface SignalTopology {
  parts: Map<string, Part>;
  wires: Map<string, Circuit["wires"][number]>;
  neighbours: Map<string, Set<string>>;
  fanout: Map<string, Map<string, number>>;
}

// Circuit documents are replaced by editor transactions. Engine ticks leave their
// identity alone, so indexing connections once avoids scanning every wire per port.
const topologyCache = new WeakMap<Circuit, SignalTopology>();
function signalTopology(circuit: Circuit): SignalTopology {
  const cached = topologyCache.get(circuit);
  if (cached) return cached;
  const topology: SignalTopology = {
    parts: new Map(circuit.parts.map((part) => [part.id, part])),
    wires: new Map(),
    neighbours: new Map(),
    fanout: new Map(),
  };
  for (const wire of circuit.wires) {
    topology.wires.set(wire.id, wire);
    for (const [from, to] of [[wire.from.part, wire.to.part], [wire.to.part, wire.from.part]] as const) {
      let neighbours = topology.neighbours.get(from);
      if (!neighbours) topology.neighbours.set(from, (neighbours = new Set()));
      neighbours.add(to);
    }
    let outputs = topology.fanout.get(wire.from.part);
    if (!outputs) topology.fanout.set(wire.from.part, (outputs = new Map()));
    outputs.set(wire.from.pin, (outputs.get(wire.from.pin) ?? 0) + 1);
  }
  topologyCache.set(circuit, topology);
  return topology;
}

/** Selected parts and wire endpoints explain one connected neighbourhood, as in 2D. */
export function focusedSignalParts(
  project: Project,
  circuitId: string,
  selected: readonly string[],
) {
  const circuit = project.circuits[circuitId];
  if (!circuit) return new Set<string>();
  if (!selected.length) return signalFocus(circuit.parts.length, selected);
  const topology = signalTopology(circuit);
  const seeds = new Set<string>();
  const addSeed = (id: string) => {
    if (seeds.size < SIGNAL_PART_CAP && topology.parts.has(id)) seeds.add(id);
  };
  for (const id of selected) {
    const wire = topology.wires.get(id);
    if (wire) { addSeed(wire.from.part); addSeed(wire.to.part); }
    else addSeed(id);
    if (seeds.size === SIGNAL_PART_CAP) break;
  }
  const neighbourhood = new Set(seeds);
  for (const id of seeds) {
    for (const neighbour of topology.neighbours.get(id) ?? []) {
      if (neighbourhood.size === SIGNAL_PART_CAP) return neighbourhood;
      if (topology.parts.has(neighbour)) neighbourhood.add(neighbour);
    }
  }
  return neighbourhood;
}

/** All values are observations of the real engine, including undriven X and held register Q. */
export function observedSignalAnnotations(
  project: Project,
  circuitId: string,
  engine: Engine,
  selected: readonly string[],
  heightOf: (part: string) => number,
  options: {
    fanout?: (count: number) => string;
    partName?: (part: Part) => string;
    clocked?: string;
  } = {},
) {
  const circuit = project.circuits[circuitId];
  if (!circuit) return [];
  const focused = focusedSignalParts(project, circuitId, selected);
  const annotations: SignalAnnotation[] = [];
  if (focused?.size === 0) return annotations;
  const topology = signalTopology(circuit);
  const parts = focused
    ? [...focused].map((id) => topology.parts.get(id)!).filter(Boolean)
    : circuit.parts;
  for (const part of parts) {
    const bounds = { ...partBounds(part, project), height: heightOf(part.id) };
    const partName = options.partName?.(part) ?? part.label ?? part.kind.toUpperCase();
    const ports = placedPins(part, project);
    const shown = ports.map((pin) => {
      const value = observedPinValue(engine, part.id, pin.spec);
      return { pin, display: signalDisplay(value.v, value.u, pin.spec.width) };
    });
    for (const { pin, display } of shown) {
      if (annotations.length >= SIGNAL_LABEL_CAP) return annotations;
      const inputIndex = /^i(\d+)$/.exec(pin.spec.id);
      const name =
        pin.spec.label ??
        (inputIndex
          ? String.fromCharCode(65 + Number(inputIndex[1]))
          : pin.spec.id === "o"
            ? "Y"
            : pin.spec.id);
      const copies =
        pin.spec.dir === "out"
          ? (topology.fanout.get(part.id)?.get(pin.spec.id) ?? 0)
          : 0;
      const detail = `${partName} · ${name} · ${pin.spec.width}b · ${display.binary}${copies > 1 ? ` · ${options.fanout?.(copies) ?? `×${copies}`}` : ""}${["reg", "dff"].includes(part.kind) && options.clocked ? ` · ${options.clocked}` : ""}`;
      annotations.push({
        key: `${part.id}:${pin.spec.dir}:${pin.spec.id}`,
        part: part.id,
        text: focused ? `${name} ${display.text}` : display.text,
        detail,
        tone: display.tone,
        equation: false,
        x: pin.pos.x + pin.dir.x * 0.65,
        y: pin.pos.y + pin.dir.y * 0.65,
        height: heightOf(part.id) + 0.055,
        body: bounds,
      });
    }
    const inputs = shown
      .filter(({ pin }) => pin.spec.dir === "in")
      .map(({ display }) => display.text);
    const output = shown.find(({ pin }) => pin.spec.dir === "out")?.display.text;
    const equation = output === undefined ? null : gateEquation(part.kind, inputs, output);
    if (equation && annotations.length < SIGNAL_LABEL_CAP) {
      annotations.push({
        key: `${part.id}:equation`,
        part: part.id,
        text: equation,
        detail: `${partName} · ${equation}`,
        tone: "bus",
        equation: true,
        x: bounds.x + bounds.w / 2,
        y: bounds.y + bounds.h / 2,
        height: heightOf(part.id) + 0.15,
        body: bounds,
      });
    }
  }
  return annotations;
}

/** Converts the packet's snapshot; a later live-net change cannot recolor its displayed value. */
export function capturedPacketDisplay(packet: Packet, track: Track) {
  return signalDisplay(
    packet.value,
    packet.unknownMask ?? (packet.unknown ? mask(track.width) : 0),
    track.width,
  );
}

export function signalMotionAllowed(enabled: boolean, reducedMotion: boolean, hidden: boolean) {
  return enabled && !reducedMotion && !hidden;
}

/** Reuses projection buffers while the camera orbits/zooms; never labels points behind it. */
export class SignalProjection3D {
  private camera!: THREE.Camera;
  private width = 0;
  private height = 0;
  private readonly forward = new THREE.Vector3();
  private readonly position = new THREE.Vector3();
  private readonly result: ProjectedSignal = { x: 0, y: 0, z: 0 };
  private readonly bodies = new Map<string, ScreenBox>();

  setCamera(camera: THREE.Camera, width: number, height: number) {
    this.camera = camera;
    this.width = width;
    this.height = height;
    camera.getWorldDirection(this.forward);
    this.bodies.clear();
  }

  project = (annotation: SignalAnnotation) => {
    const camera = this.camera;
    this.position.set(annotation.x * S, annotation.height, annotation.y * S);
    const facing =
      (this.position.x - camera.position.x) * this.forward.x +
        (this.position.y - camera.position.y) * this.forward.y +
        (this.position.z - camera.position.z) * this.forward.z >
      0;
    this.position.project(camera);
    this.result.x = ((this.position.x + 1) * this.width) / 2;
    this.result.y = ((1 - this.position.y) * this.height) / 2;
    this.result.z = facing ? this.position.z : Infinity;
    this.result.body = undefined;
    if (annotation.body) {
      let box = this.bodies.get(annotation.part);
      if (!box) {
        let x0 = Infinity,
          y0 = Infinity,
          x1 = -Infinity,
          y1 = -Infinity;
        const body = annotation.body;
        for (const x of [body.x, body.x + body.w])
          for (const y of [body.y, body.y + body.h])
            for (const height of [0, body.height]) {
              this.position.set(x * S, height, y * S).project(camera);
              const px = ((this.position.x + 1) * this.width) / 2;
              const py = ((1 - this.position.y) * this.height) / 2;
              x0 = Math.min(x0, px);
              y0 = Math.min(y0, py);
              x1 = Math.max(x1, px);
              y1 = Math.max(y1, py);
            }
        box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        this.bodies.set(annotation.part, box);
      }
      this.result.body = box;
    }
    return this.result;
  };
}

/** Screen-space billboards stay sharp at every camera angle; they never intercept editor gestures. */
export class SignalLabels3D {
  readonly element: HTMLDivElement;
  readonly billboards: HTMLDivElement;
  private labels: {
    element: HTMLSpanElement;
    semantic: HTMLSpanElement;
    annotation: SignalAnnotation;
    transform: string;
  }[] = [];

  constructor(host: HTMLElement) {
    this.element = document.createElement("div");
    this.element.className = "cs-signal3d-layer";
    this.element.setAttribute("role", "group");
    this.billboards = document.createElement("div");
    this.billboards.className = "cs-signal3d-billboards";
    this.billboards.setAttribute("aria-hidden", "true");
    this.element.appendChild(this.billboards);
    host.appendChild(this.element);
  }

  sync(
    annotations: readonly SignalAnnotation[],
    accessibility?: { label: string; description: string },
  ) {
    if (accessibility) {
      this.element.setAttribute("aria-label", accessibility.label);
      this.element.setAttribute("aria-description", accessibility.description);
    }
    const count = Math.min(SIGNAL_LABEL_CAP, annotations.length);
    for (let index = 0; index < count; index++) {
      const annotation = annotations[index]!;
      let label = this.labels[index];
      if (!label) {
        const element = document.createElement("span");
        element.hidden = true;
        this.billboards.appendChild(element);
        const semantic = document.createElement("span");
        semantic.className = "cs-signal3d-semantic";
        semantic.setAttribute("role", "img");
        this.element.appendChild(semantic);
        label = { element, semantic, annotation, transform: "" };
        this.labels.push(label);
      }
      label.annotation = annotation;
      label.element.className = annotation.equation ? "cs-signal3d-equation" : "cs-signal3d-port";
      label.element.dataset.signalTone = annotation.tone;
      label.element.dataset.signalPart = annotation.part;
      label.element.dataset.signalPort = annotation.key;
      label.element.title = annotation.detail;
      label.semantic.hidden = false;
      label.semantic.setAttribute("aria-label", annotation.detail);
      if (label.element.textContent !== annotation.text)
        label.element.textContent = annotation.text;
    }
    for (let index = count; index < this.labels.length; index++) {
      this.labels[index]!.element.hidden = true;
      this.labels[index]!.semantic.hidden = true;
    }
    this.active = count;
    this.element.hidden = count === 0;
  }

  private active = 0;
  readonly occupied: ScreenBox[] = [];
  layout(
    enabled: boolean,
    project: (annotation: SignalAnnotation) => ProjectedSignal,
    width: number,
    height: number,
    detailedFaceVisible?: (part: string) => boolean,
  ) {
    const hidden = !enabled;
    this.occupied.length = 0;
    if (this.billboards.hidden !== hidden) this.billboards.hidden = hidden;
    if (!enabled) return;
    const projected = this.labels
      .slice(0, this.active)
      .map((label) => ({ label, position: { ...project(label.annotation) } }));
    const bodies = [
      ...new Map(
        projected.flatMap(({ label, position }) =>
          position.body && position.z >= -1 && position.z <= 1
            ? [[label.annotation.part, position.body] as const]
            : [],
        ),
      ).values(),
    ];
    const occupied = this.occupied;
    // Port values have priority. Equations only use remaining space below the component.
    projected.sort(
      (a, b) => Number(a.label.annotation.equation) - Number(b.label.annotation.equation),
    );
    for (const { label, position } of projected) {
      // The inset rule already explains the operation. Keep external port names,
      // but do not hang a second equation beneath the same small component.
      if (label.annotation.equation && detailedFaceVisible?.(label.annotation.part)) {
        label.element.hidden = true;
        continue;
      }
      const w = label.annotation.text.length * (label.annotation.equation ? 6.7 : 7.3) + 12;
      const h = 22;
      let candidates: ScreenBox[] = [];
      if (position.z >= -1 && position.z <= 1) {
        const body = position.body;
        const centerX = body ? body.x + body.w / 2 : position.x;
        const centerY = body ? body.y + body.h / 2 : position.y;
        if (label.annotation.equation) {
          candidates = [4, 28, 52].map((gap) => ({
            x: centerX - w / 2,
            y: (body ? body.y + body.h : position.y) + gap,
            w,
            h,
          }));
        } else {
          const horizontal =
            !body ||
            Math.abs(position.x - centerX) / Math.max(1, body.w) >=
              Math.abs(position.y - centerY) / Math.max(1, body.h);
          const positive = horizontal ? position.x >= centerX : position.y >= centerY;
          for (const distance of [4, 24, 44])
            for (const shift of [0, -24, 24, -48, 48]) {
              const x =
                horizontal && body
                  ? positive
                    ? body.x + body.w + distance
                    : body.x - w - distance
                  : position.x - w / 2 + shift;
              const y =
                !horizontal && body
                  ? positive
                    ? body.y + body.h + distance
                    : body.y - h - distance
                  : position.y - h / 2 + shift;
              candidates.push({ x, y, w, h });
            }
          // A neighbouring machine can occupy the entire narrow gap beside a port.
          // Keep its named value at the selected body's perimeter rather than dropping it.
          if (body) candidates.push(...(horizontal
            ? [
                { x: position.x - w / 2, y: body.y + body.h + 4, w, h },
                { x: position.x - w / 2, y: body.y - h - 4, w, h },
              ]
            : [
                { x: body.x + body.w + 4, y: position.y - h / 2, w, h },
                { x: body.x - w - 4, y: position.y - h / 2, w, h },
              ]));
        }
      }
      const placed = candidates.find(
        (box) =>
          box.x >= 0 &&
          box.y >= 0 &&
          box.x + box.w <= width &&
          box.y + box.h <= height &&
          !occupied.some((other) => overlaps(box, other)) &&
          !bodies.some((body) => overlaps(box, body)),
      );
      const hidden = !placed;
      if (label.element.hidden !== hidden) label.element.hidden = hidden;
      if (!placed) continue;
      occupied.push(placed);
      const transform = `translate(${Math.round(placed.x + w / 2)}px, ${Math.round(placed.y + h / 2)}px) translate(-50%, -50%)`;
      if (transform !== label.transform)
        label.element.style.transform = label.transform = transform;
    }
  }

  dispose() {
    this.labels.length = 0;
    this.element.remove();
  }
}

const CHARACTERS = "0123456789ABCDEFxXb·?";
export const SIGNAL_GLYPH_SIZE = 0.075;
export const SIGNAL_GLYPH_SPACING = 0.053;
export const SIGNAL_GLYPH_MIN_TILE_PX = 18; // 44/64 atlas text em remains at least 12px.
export const SIGNAL_WORD_GAP_PX = 8;
export interface SignalWordBox extends ScreenBox { text: string; tilePx: number }

/** Project the actual camera-facing word, rather than guessing from distance to the orbit target. */
export class SignalWordLayout3D {
  readonly words: SignalWordBox[] = [];
  private camera!: THREE.Camera;
  private width = 0;
  private height = 0;
  private blockers: readonly ScreenBox[] = [];
  private readonly center = new THREE.Vector3();
  private readonly corner = new THREE.Vector3();

  begin(camera: THREE.Camera, width: number, height: number, blockers: readonly ScreenBox[] = []) {
    this.camera = camera;
    this.width = width;
    this.height = height;
    this.blockers = blockers;
    this.words.length = 0;
    camera.updateMatrixWorld();
  }

  place(text: string, x: number, height: number, y: number) {
    if (!text.trim()) return false;
    const camera = this.camera;
    this.center.set(x * S, height, y * S).applyMatrix4(camera.matrixWorldInverse);
    if (this.center.z >= 0) return false;
    const wordWidth = SIGNAL_GLYPH_SIZE + Math.max(0, text.length - 1) * SIGNAL_GLYPH_SPACING;
    this.corner.set(this.center.x - wordWidth / 2, this.center.y + SIGNAL_GLYPH_SIZE / 2, this.center.z).applyMatrix4(camera.projectionMatrix);
    if (this.corner.z < -1 || this.corner.z > 1) return false;
    const left = ((this.corner.x + 1) * this.width) / 2;
    const top = ((1 - this.corner.y) * this.height) / 2;
    this.corner.set(this.center.x + wordWidth / 2, this.center.y - SIGNAL_GLYPH_SIZE / 2, this.center.z).applyMatrix4(camera.projectionMatrix);
    const box: SignalWordBox = {
      x: left, y: top,
      w: ((this.corner.x + 1) * this.width) / 2 - left,
      h: ((1 - this.corner.y) * this.height) / 2 - top,
      text, tilePx: 0,
    };
    box.tilePx = box.h;
    if (box.h + 0.001 < SIGNAL_GLYPH_MIN_TILE_PX || box.x < 4 || box.y < 4 || box.x + box.w > this.width - 4 || box.y + box.h > this.height - 4) return false;
    const collides = (other: ScreenBox) =>
      box.x < other.x + other.w + SIGNAL_WORD_GAP_PX &&
      box.x + box.w + SIGNAL_WORD_GAP_PX > other.x &&
      box.y < other.y + other.h + SIGNAL_WORD_GAP_PX &&
      box.y + box.h + SIGNAL_WORD_GAP_PX > other.y;
    if (this.words.some(collides) || this.blockers.some(collides)) return false;
    this.words.push(box);
    return true;
  }
}

function glyphAtlas() {
  const canvas = document.createElement("canvas");
  const size = 64;
  canvas.width = CHARACTERS.length * size;
  canvas.height = size;
  const context = canvas.getContext("2d")!;
  context.font = "700 44px JetBrains Mono, monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let index = 0; index < CHARACTERS.length; index++) {
    const character = CHARACTERS[index]!;
    const accent =
      character === "X" || character === "?"
        ? PAL.x
        : character === "1"
          ? PAL.high
          : character === "0"
            ? PAL.text2
            : PAL.bus;
    const x = index * size;
    context.fillStyle = PAL.canvas;
    context.strokeStyle = accent;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x + 3, 3, size - 6, size - 6, 12);
    context.fill();
    context.stroke();
    context.fillStyle = accent;
    context.fillText(character, x + size / 2, size / 2 + 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/** One atlas and one draw call for all traveling words. Buffers are allocated once and reused. */
export class SignalGlyphs3D {
  readonly mesh: THREE.InstancedMesh;
  private readonly glyphs = new Float32Array(SIGNAL_CHARACTER_CAP);
  private readonly offsets = new Float32Array(SIGNAL_CHARACTER_CAP);
  private readonly matrix = new THREE.Matrix4();
  private readonly texture: THREE.Texture;
  private characters = 0;
  private packets = 0;
  private disposed = false;
  private readonly wordLayout = new SignalWordLayout3D();
  private projected = false;

  constructor(texture: THREE.Texture = glyphAtlas()) {
    this.texture = texture;
    const geometry = new THREE.PlaneGeometry(SIGNAL_GLYPH_SIZE, SIGNAL_GLYPH_SIZE);
    geometry.setAttribute(
      "glyph",
      new THREE.InstancedBufferAttribute(this.glyphs, 1).setUsage(THREE.DynamicDrawUsage),
    );
    geometry.setAttribute(
      "glyphOffset",
      new THREE.InstancedBufferAttribute(this.offsets, 1).setUsage(THREE.DynamicDrawUsage),
    );
    const material = new THREE.ShaderMaterial({
      uniforms: { atlas: { value: texture } },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float glyph; attribute float glyphOffset; varying vec2 glyphUv;
        void main() { glyphUv = vec2((uv.x + glyph) / ${CHARACTERS.length.toFixed(1)}, uv.y);
          vec4 center = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          center.xy += position.xy + vec2(glyphOffset, 0.0);
          gl_Position = projectionMatrix * center; }`,
      fragmentShader:
        "uniform sampler2D atlas; varying vec2 glyphUv; void main() { vec4 color = texture2D(atlas, glyphUv); if (color.a < 0.1) discard; gl_FragColor = color;\n#include <colorspace_fragment>\n}",
    });
    this.mesh = new THREE.InstancedMesh(geometry, material, SIGNAL_CHARACTER_CAP);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.renderOrder = 9;
  }

  begin(view?: { camera: THREE.Camera; width: number; height: number; blockers?: readonly ScreenBox[] }) {
    this.characters = this.packets = 0;
    this.projected = !!view;
    if (view) this.wordLayout.begin(view.camera, view.width, view.height, view.blockers);
  }

  append(text: string, x: number, height: number, y: number) {
    if (
      this.disposed ||
      this.packets >= SIGNAL_PACKET_CAP ||
      this.characters + text.length > SIGNAL_CHARACTER_CAP
    )
      return false;
    if (this.projected && !this.wordLayout.place(text, x, height, y)) return false;
    this.packets++;
    this.matrix.makeTranslation(x * S, height, y * S);
    for (let index = 0; index < text.length; index++) {
      if (text[index] === " ") continue;
      const slot = this.characters++;
      const glyph = CHARACTERS.indexOf(text[index]!);
      this.glyphs[slot] = glyph < 0 ? CHARACTERS.length - 1 : glyph;
      this.offsets[slot] = (index - (text.length - 1) / 2) * SIGNAL_GLYPH_SPACING;
      this.mesh.setMatrixAt(slot, this.matrix);
    }
    return true;
  }

  words() { return this.projected && this.mesh.visible && this.mesh.count > 0 ? this.wordLayout.words : []; }

  finish(visible: boolean) {
    this.mesh.visible = visible;
    this.mesh.count = visible ? this.characters : 0;
    if (!visible) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.geometry.attributes.glyph!.needsUpdate = true;
    this.mesh.geometry.attributes.glyphOffset!.needsUpdate = true;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.texture.dispose();
  }
}
