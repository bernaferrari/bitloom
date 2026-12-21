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
  type SignalDetail,
} from "../render/signalPresentation";
import type { Engine } from "../sim/engine";
import { signalAnnotationScope, signalPortInScope, signalRuleInScope } from "../render/signalAnnotationScope";
import type { SelectionBoundsAccumulator } from "../render/selectionBounds";
import type { Packet, Track } from "./packets";
import { signalCalloutDistance, signalCalloutPath } from "./signalCallout";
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
  anchorX?: number;
  anchorY?: number;
}
const overlaps = (a: ScreenBox, b: ScreenBox) =>
  a.x < b.x + b.w + 3 && a.x + a.w + 3 > b.x && a.y < b.y + b.h + 3 && a.y + a.h + 3 > b.y;

export interface SignalAnnotation {
  key: string;
  part: string;
  pin?: string;
  text: string;
  detail: string;
  tone: SignalTone;
  equation: boolean;
  x: number;
  y: number;
  height: number;
  anchor?: { x: number; y: number; height: number };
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

/** Transport follows selected parts and their neighbours; annotations have a narrower scope. */
export function focusedSignalParts(
  project: Project,
  circuitId: string,
  selected: readonly string[],
  detail: SignalDetail = "contextual",
) {
  const circuit = project.circuits[circuitId];
  if (!circuit) return new Set<string>();
  const overview = () => signalFocus([], detail);
  if (detail === "all" || !selected.length) return overview();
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
  if (!seeds.size) return overview();
  const neighbourhood = new Set(seeds);
  for (const id of seeds) {
    for (const neighbour of topology.neighbours.get(id) ?? []) {
      if (neighbourhood.size === SIGNAL_PART_CAP) return neighbourhood;
      if (topology.parts.has(neighbour)) neighbourhood.add(neighbour);
    }
  }
  return neighbourhood;
}

/** All mode spends the visible annotation budget on the selected neighbourhood first. */
export function* signalObservationParts(project: Project, circuitId: string, selected: readonly string[], detail: SignalDetail = "contextual", visible?: (part: Part) => boolean) {
  const circuit = project.circuits[circuitId];
  if (!circuit) return;
  const scope = signalAnnotationScope(project, circuitId, selected, detail);
  if (scope) {
    const topology = signalTopology(circuit);
    for (const id of scope.parts.keys()) {
      const part = topology.parts.get(id);
      if (part && (!visible || visible(part))) yield part;
    }
    return;
  }
  const focus = focusedSignalParts(project, circuitId, selected, detail);
  if (focus?.size === 0) return;
  const priority = detail === "all" && selected.length ? focusedSignalParts(project, circuitId, selected) : focus;
  const topology = signalTopology(circuit);
  if (priority) for (const id of priority) {
    const part = topology.parts.get(id);
    if (part && (!visible || visible(part))) yield part;
  }
  if (!focus) for (const part of circuit.parts) {
    if (!priority?.has(part.id) && (!visible || visible(part))) yield part;
  }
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
    portHeight?: (x: number, y: number) => number;
    detail?: SignalDetail;
    explainedParts?: readonly string[];
    visiblePart?: (part: Part) => boolean;
  } = {},
) {
  const circuit = project.circuits[circuitId];
  if (!circuit) return [];
  const focused = focusedSignalParts(project, circuitId, selected, options.detail);
  const named = options.detail === "all" && selected.length ? focusedSignalParts(project, circuitId, selected) : focused;
  const scope = signalAnnotationScope(project, circuitId, selected, options.detail);
  const annotations: SignalAnnotation[] = [];
  if (focused?.size === 0) return annotations;
  const topology = signalTopology(circuit);
  const parts = signalObservationParts(project, circuitId, selected, options.detail, options.visiblePart);
  for (const part of parts) {
    if (scope && !scope.parts.has(part.id)) continue;
    const bounds = { ...partBounds(part, project), height: heightOf(part.id) };
    const partName = options.partName?.(part) ?? part.label ?? part.kind.toUpperCase();
    const ports = placedPins(part, project);
    const observed = ports.map((pin) => {
      const value = observedPinValue(engine, part.id, pin.spec);
      return { pin, display: signalDisplay(value.v, value.u, pin.spec.width) };
    });
    const shown = observed.filter(({ pin }) => signalPortInScope(scope, part.id, pin.spec.id));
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
        pin: pin.spec.id,
        text: `${named ? `${name} ${display.text}` : display.text}${pin.spec.width > 1 ? ` · ${pin.spec.width}-bit` : ""}`,
        detail,
        tone: display.tone,
        equation: false,
        x: pin.pos.x + pin.dir.x * 0.65,
        y: pin.pos.y + pin.dir.y * 0.65,
        height: heightOf(part.id) + 0.055,
        anchor: {
          x: pin.pos.x,
          y: pin.pos.y,
          height: (options.portHeight?.(pin.pos.x, pin.pos.y) ?? 0) + 0.028,
        },
        body: bounds,
      });
    }
    const inputs = observed
      .filter(({ pin }) => pin.spec.dir === "in")
      .map(({ display }) => display.text);
    const output = observed.find(({ pin }) => pin.spec.dir === "out")?.display.text;
    const equation = output === undefined || !signalRuleInScope(scope, part.id) || options.explainedParts?.includes(part.id) ? null : gateEquation(part.kind, inputs, output, part.props.negate);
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
    this.result.anchorX = this.result.anchorY = undefined;
    if (annotation.anchor) {
      this.position.set(annotation.anchor.x * S, annotation.anchor.height, annotation.anchor.y * S).project(camera);
      if (this.position.z >= -1 && this.position.z <= 1) {
        this.result.anchorX = ((this.position.x + 1) * this.width) / 2;
        this.result.anchorY = ((1 - this.position.y) * this.height) / 2;
      }
    }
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
  readonly leaders: SVGSVGElement;
  private labels: {
    element: HTMLSpanElement;
    semantic: HTMLSpanElement;
    annotation: SignalAnnotation;
    transform: string;
    leader: SVGPathElement;
    path: string;
    leaderVisible: boolean;
    box: ScreenBox | null;
  }[] = [];

  constructor(host: HTMLElement) {
    this.element = document.createElement("div");
    this.element.className = "cs-signal3d-layer";
    this.element.setAttribute("role", "group");
    this.leaders = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.leaders.classList.add("cs-signal3d-leaders");
    this.leaders.setAttribute("aria-hidden", "true");
    this.element.appendChild(this.leaders);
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
        const leader = document.createElementNS("http://www.w3.org/2000/svg", "path");
        leader.setAttribute("hidden", "");
        this.leaders.appendChild(leader);
        label = { element, semantic, annotation, transform: "", leader, path: "", leaderVisible: false, box: null };
        this.labels.push(label);
      }
      label.annotation = annotation;
      label.element.className = annotation.equation ? "cs-signal3d-equation" : "cs-signal3d-port";
      label.element.dataset.signalTone = annotation.tone;
      label.element.dataset.signalPart = annotation.part;
      label.element.dataset.signalPort = annotation.key;
      label.leader.dataset.signalLeader = annotation.key;
      label.element.title = annotation.detail;
      label.semantic.hidden = false;
      label.semantic.setAttribute("aria-label", annotation.detail);
      if (label.element.textContent !== annotation.text)
        label.element.textContent = annotation.text;
    }
    for (let index = count; index < this.labels.length; index++) {
      this.labels[index]!.element.hidden = true;
      this.labels[index]!.semantic.hidden = true;
      this.setLeaderVisible(this.labels[index]!, false);
    }
    this.active = count;
    this.element.hidden = count === 0;
  }

  private active = 0;
  private setLeaderVisible(label: (typeof this.labels)[number], visible: boolean) {
    if (label.leaderVisible === visible) return;
    label.leaderVisible = visible;
    label.leader.toggleAttribute("hidden", !visible);
  }
  readonly occupied: ScreenBox[] = [];
  layout(
    enabled: boolean,
    project: (annotation: SignalAnnotation) => ProjectedSignal,
    width: number,
    height: number,
    detailedFaceVisible?: (part: string, pin?: string) => boolean,
    occlusions: readonly ScreenBox[] = [],
  ) {
    const hidden = !enabled;
    this.occupied.length = 0;
    for (const label of this.labels) label.box = null;
    if (this.billboards.hidden !== hidden) this.billboards.hidden = hidden;
    this.leaders.toggleAttribute("hidden", hidden);
    if (!enabled) return;
    this.occupied.push(...occlusions);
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
    // Port values have priority. Equations prefer below the component, then clear space above it.
    projected.sort(
      (a, b) => Number(a.label.annotation.equation) - Number(b.label.annotation.equation),
    );
    for (const { label, position } of projected) {
      // A readable inset replaces only the values it actually paints. Unary and
      // inverted outputs retain an external fallback; semantic observations stay intact.
      if ((label.annotation.equation || label.annotation.pin) && detailedFaceVisible?.(label.annotation.part, label.annotation.pin)) {
        label.element.hidden = true;
        this.setLeaderVisible(label, false);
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
          candidates = [false, true].flatMap((above) => [4, 28, 52].map((gap) => ({
            x: centerX - w / 2,
            y: above ? (body ? body.y : position.y) - gap - h : (body ? body.y + body.h : position.y) + gap,
            w,
            h,
          })));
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
      // The first free row may be much farther away than another valid row.
      // Prefer the shortest association, especially beside neighbouring splitters.
      const anchor = { x: position.anchorX ?? position.x, y: position.anchorY ?? position.y };
      if (!label.annotation.equation)
        candidates.sort((a, b) => signalCalloutDistance(anchor, a) - signalCalloutDistance(anchor, b));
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
      if (!placed) {
        this.setLeaderVisible(label, false);
        continue;
      }
      occupied.push(placed);
      label.box = placed;
      const transform = `translate(${Math.round(placed.x + w / 2)}px, ${Math.round(placed.y + h / 2)}px) translate(-50%, -50%)`;
      if (transform !== label.transform)
        label.element.style.transform = label.transform = transform;
      let leaderVisible = false;
      if (!label.annotation.equation && position.anchorX !== undefined && position.anchorY !== undefined) {
        const path = signalCalloutPath(anchor, placed);
        if (path) {
          if (path !== label.path) label.leader.setAttribute("d", label.path = path);
          leaderVisible = true;
        }
      }
      this.setLeaderVisible(label, leaderVisible);
    }
  }

  includeSelectedPorts(selected: ReadonlySet<string>, bounds: SelectionBoundsAccumulator, pins?: ReadonlySet<string>) {
    if (this.element.hidden || this.billboards.hidden) return;
    for (let index = 0; index < this.active; index++) {
      const label = this.labels[index]!;
      if (label.box && !label.annotation.equation && (selected.has(label.annotation.part) || pins?.has(label.annotation.key)))
        bounds.include(label.box.x, label.box.y, label.box.w, label.box.h);
    }
  }

  dispose() {
    this.labels.length = 0;
    this.element.remove();
  }
}

const WORD_CHARACTERS = "0123456789ABCDEFxXb·?";
const CARRIER_CHARACTERS = "01X";
const CHARACTERS = WORD_CHARACTERS + CARRIER_CHARACTERS;
export const SIGNAL_GLYPH_SIZE = 0.075;
export const SIGNAL_GLYPH_SPACING = 0.053;
export const SIGNAL_GLYPH_MAX_SCALE = 2;
export const SIGNAL_GLYPH_MIN_TILE_PX = 18; // 44/64 atlas text em remains at least 12px.
export const SIGNAL_WORD_GAP_PX = 8;
export interface SignalWordBox extends ScreenBox { text: string; tilePx: number; scale: number }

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

  place(text: string, x: number, height: number, y: number, continuous = false) {
    if (!text.trim()) return false;
    const camera = this.camera;
    this.center.set(x * S, height, y * S).applyMatrix4(camera.matrixWorldInverse);
    if (this.center.z >= 0) return false;
    const projection = camera.projectionMatrix.elements;
    const clipW = projection[3]! * this.center.x + projection[7]! * this.center.y + projection[11]! * this.center.z + projection[15]!;
    const naturalTile = Math.abs(projection[5]! * SIGNAL_GLYPH_SIZE / clipW) * this.height / 2;
    // Preserve readable traffic at a fitted portrait view. Far overview words still fail the floor.
    const scale = continuous
      ? Math.min(SIGNAL_GLYPH_MAX_SCALE, 22 / Math.max(.001, naturalTile))
      : Math.min(SIGNAL_GLYPH_MAX_SCALE, Math.max(1, SIGNAL_GLYPH_MIN_TILE_PX / Math.max(.001, naturalTile)));
    const tileSize = SIGNAL_GLYPH_SIZE * scale;
    const wordWidth = (SIGNAL_GLYPH_SIZE + Math.max(0, text.length - 1) * SIGNAL_GLYPH_SPACING) * scale;
    this.corner.set(this.center.x - wordWidth / 2, this.center.y + tileSize / 2, this.center.z).applyMatrix4(camera.projectionMatrix);
    if (this.corner.z < -1 || this.corner.z > 1) return false;
    const left = ((this.corner.x + 1) * this.width) / 2;
    const top = ((1 - this.corner.y) * this.height) / 2;
    this.corner.set(this.center.x + wordWidth / 2, this.center.y - tileSize / 2, this.center.z).applyMatrix4(camera.projectionMatrix);
    const box: SignalWordBox = {
      x: left, y: top,
      w: ((this.corner.x + 1) * this.width) / 2 - left,
      h: ((1 - this.corner.y) * this.height) / 2 - top,
      text, tilePx: 0, scale,
    };
    box.tilePx = box.h;
    if (box.h + 0.001 < SIGNAL_GLYPH_MIN_TILE_PX || box.x < 4 || box.y < 4 || box.x + box.w > this.width - 4 || box.y + box.h > this.height - 4) return false;
    const collides = (other: ScreenBox) =>
      box.x < other.x + other.w + SIGNAL_WORD_GAP_PX &&
      box.x + box.w + SIGNAL_WORD_GAP_PX > other.x &&
      box.y < other.y + other.h + SIGNAL_WORD_GAP_PX &&
      box.y + box.h + SIGNAL_WORD_GAP_PX > other.y;
    // A moving carrier must not blink off halfway around a bend. The caller bounds its
    // lane density; static annotations and transient captured words retain collision policy.
    if (!continuous && (this.words.some(collides) || this.blockers.some(collides))) return false;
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
    const carrier = index >= WORD_CHARACTERS.length;
    const accent =
      character === "X" || character === "?"
        ? PAL.x
        : character === "1"
          ? PAL.high
          : character === "0"
            ? PAL.text2
            : PAL.bus;
    const x = index * size;
    context.fillStyle = carrier ? PAL.partBg : PAL.canvas;
    context.strokeStyle = accent;
    context.lineWidth = 2;
    context.beginPath();
    if (carrier) context.arc(x + size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
    else context.roundRect(x + 3, 3, size - 6, size - 6, 12);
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
  private readonly scales = new Float32Array(SIGNAL_CHARACTER_CAP);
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
    geometry.setAttribute(
      "glyphScale",
      new THREE.InstancedBufferAttribute(this.scales, 1).setUsage(THREE.DynamicDrawUsage),
    );
    const material = new THREE.ShaderMaterial({
      uniforms: { atlas: { value: texture } },
      transparent: true,
      depthWrite: false,
      // These are explanatory readouts, like the port labels. A gate's opaque shell
      // must not swallow the value while its carrier enters the recessed lane.
      depthTest: false,
      vertexShader: `attribute float glyph; attribute float glyphOffset; attribute float glyphScale; varying vec2 glyphUv;
        void main() { glyphUv = vec2((uv.x + glyph) / ${CHARACTERS.length.toFixed(1)}, uv.y);
          vec4 center = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          center.xy += (position.xy + vec2(glyphOffset, 0.0)) * glyphScale;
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

  append(text: string, x: number, height: number, y: number, options?: { continuous?: boolean }) {
    if (
      this.disposed ||
      this.packets >= SIGNAL_PACKET_CAP ||
      this.characters + text.length > SIGNAL_CHARACTER_CAP
    )
      return false;
    if (this.projected && !this.wordLayout.place(text, x, height, y, options?.continuous)) return false;
    this.packets++;
    const scale = this.projected ? this.wordLayout.words[this.wordLayout.words.length - 1]!.scale : 1;
    this.matrix.makeTranslation(x * S, height, y * S);
    for (let index = 0; index < text.length; index++) {
      if (text[index] === " ") continue;
      const slot = this.characters++;
      const carrier = options?.continuous && text.length === 1 ? CARRIER_CHARACTERS.indexOf(text[index]!) : -1;
      const glyph = carrier >= 0 ? WORD_CHARACTERS.length + carrier : WORD_CHARACTERS.indexOf(text[index]!);
      this.glyphs[slot] = glyph < 0 ? WORD_CHARACTERS.length - 1 : glyph;
      this.scales[slot] = scale;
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
    this.mesh.geometry.attributes.glyphScale!.needsUpdate = true;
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
