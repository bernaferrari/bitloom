import { componentInspectionInset } from "./componentEntrances3d";
import * as THREE from "three";
import { partBounds, placedPins, rotateLocal, type PlacedPin } from "../model/geometry";
import { partGeom } from "../model/library";
import type { Part, Project, Vec } from "../model/types";
import { gateJunction, type GateJunction, type JunctionRule } from "../render/gateJunction";
import { observedPinValue, signalDisplay, type SignalDisplay, type SignalDetail } from "../render/signalPresentation";
import { signalAnnotationScope, signalRuleInScope } from "../render/signalAnnotationScope";
import type { Engine } from "../sim/engine";
import { signalObservationParts } from "./signalExplanation3d";
import { gateShape, S } from "./three-util";
import { MACHINE_FINISH, MACHINE_SIGNAL, PAL } from "./tokens3d";
import { quadraticLane } from "../render/signalConveyor";
import { GateChannels3D } from "./gateChannels3d";
import type { TrackPoint } from "./packets";

export const JUNCTION_FACE_CAP = 16;
export const JUNCTION_INPUT_CAP = 8;
export const JUNCTION_CLOSE_GRID_PX = 32;
export const JUNCTION_TEXT_MIN_PX = 10;

interface JunctionPort {
  pin: string;
  position: Vec;
  direction: Vec;
  display: SignalDisplay;
}
export interface ObservedJunction3D {
  id: string;
  kind: string;
  name: string;
  rule: GateJunction;
  caption: string;
  invertCaption: string;
  bounds: { x: number; y: number; w: number; h: number };
  outline: Vec[];
  height: number;
  inputs: JunctionPort[];
  output: JunctionPort;
  description: string;
}
interface JunctionCopy {
  name?: (part: Part) => string;
  rule?: (rule: JunctionRule) => string;
  invert?: string;
  detail?: SignalDetail;
  visiblePart?: (part: Part) => boolean;
  visibilityKey?: number;
}

interface EligibleJunction {
  part: Part;
  bounds: ObservedJunction3D["bounds"];
  outline: Vec[];
  inputs: PlacedPin[];
  output: PlacedPin;
  rule: GateJunction;
}

/** Geometry/focus changes rebuild eligibility; an engine tick reads only capped, single-bit ports. */
export class GateJunctionModel3D {
  private project: Project | null = null;
  private circuitId = "";
  private selection = "";
  private eligible: EligibleJunction[] = [];

  observe(
    project: Project,
    circuitId: string,
    engine: Engine,
    selected: readonly string[],
    heightOf: (part: string) => number,
    copy: JunctionCopy = {},
  ): ObservedJunction3D[] {
    const selection = JSON.stringify([selected, copy.detail, copy.visibilityKey]);
    if (project !== this.project || circuitId !== this.circuitId || selection !== this.selection) {
      this.project = project;
      this.circuitId = circuitId;
      this.selection = selection;
      this.eligible = [];
      const circuit = project.circuits[circuitId];
      if (circuit) {
        const scope = signalAnnotationScope(project, circuitId, selected, copy.detail);
        for (const part of signalObservationParts(project, circuitId, selected, copy.detail, copy.visiblePart)) {
          if (!signalRuleInScope(scope, part.id)) continue;
          const pins = placedPins(part, project);
          const inputs = pins.filter((pin) => pin.spec.dir === "in");
          const outputs = pins.filter((pin) => pin.spec.dir === "out");
          const rule = gateJunction(part.kind, inputs.length);
          if (
            !rule ||
            inputs.length > JUNCTION_INPUT_CAP ||
            outputs.length !== 1 ||
            pins.some((pin) => pin.spec.width !== 1)
          )
            continue;
          const geometry = partGeom(part, project);
          const outline = gateShape(part.kind, geometry.w * S, geometry.h * S)
            .getPoints(24)
            .map((point) => {
              const local = rotateLocal(
                { x: point.x / S, y: -point.y / S },
                geometry.w,
                geometry.h,
                part.rot,
              );
              return { x: part.x + local.x, y: part.y + local.y };
            });
          this.eligible.push({
            part,
            bounds: partBounds(part, project),
            outline,
            inputs,
            output: outputs[0]!,
            rule,
          });
          if (this.eligible.length >= JUNCTION_FACE_CAP) break;
        }
      }
    }
    return this.eligible.map(({ part, bounds, outline, inputs, output: outputPin, rule }) => {
      const observed = (pin: PlacedPin): JunctionPort => {
        const { v, u } = observedPinValue(engine, part.id, pin.spec);
        return {
          pin: pin.spec.id,
          position: pin.pos,
          direction: pin.dir,
          display: signalDisplay(v, u, pin.spec.width),
        };
      };
      const inputPorts = inputs.map(observed);
      const output = observed(outputPin);
      const caption = copy.rule?.(rule.rule) ?? rule.rule;
      const invertCaption = copy.invert ?? "Then invert";
      const name = copy.name?.(part) ?? part.label ?? part.kind.toUpperCase();
      return {
        id: part.id,
        kind: part.kind,
        name,
        rule,
        caption,
        invertCaption,
        bounds,
        outline,
        height: heightOf(part.id),
        inputs: inputPorts,
        output,
        description: `${name} · ${inputPorts.map((pin) => `${pin.pin} ${pin.display.binary}`).join(", ")} → ${caption}${rule.inverted ? ` · ${invertCaption}` : ""} → ${output.pin} ${output.display.binary}`,
      };
    });
  }
}

/** Pure one-shot observation, useful outside the renderer. No gate logic is evaluated here. */
export function observedJunctions3D(
  project: Project,
  circuitId: string,
  engine: Engine,
  selected: readonly string[],
  heightOf: (part: string) => number,
  copy: JunctionCopy = {},
) {
  return new GateJunctionModel3D().observe(project, circuitId, engine, selected, heightOf, copy);
}

/** Separate terminals enter a rule stage; input conductors never imply a wired-together net. */
export function junctionRoads3D(face: ObservedJunction3D) {
  const center = {
    x: face.bounds.x + face.bounds.w / 2,
    y: face.bounds.y + face.bounds.h / 2,
  };
  const first = face.inputs[0]!;
  const span = Math.abs((face.output.position.x - first.position.x) * first.direction.x +
    (face.output.position.y - first.position.y) * first.direction.y) * S;
  const inset = componentInspectionInset(span) / S;
  const inside = (port: JunctionPort) => ({
    x: port.position.x - port.direction.x * inset,
    y: port.position.y - port.direction.y * inset,
  });
  const unary = face.inputs.length === 1;
  const station = {
    w: unary ? 0.48 : face.rule.rule === "different" ? 2.18 : 1.72,
    h: unary ? 0.84 : Math.max(1.1, (face.inputs.length - 1) * 0.38 + 0.4),
  };
  const terminal = (point: Vec) => {
    const dx = point.x - center.x,
      dy = point.y - center.y;
    const t = Math.min(
      dx ? station.w / (2 * Math.abs(dx)) : Infinity,
      dy ? station.h / (2 * Math.abs(dy)) : Infinity,
    );
    return { x: center.x + dx * t, y: center.y + dy * t };
  };
  const paths = face.inputs.map((port) => {
    const start = inside(port);
    const end = terminal(start);
    const bend = port.direction.x
      ? { x: (start.x + end.x) / 2, y: start.y }
      : { x: start.x, y: (start.y + end.y) / 2 };
    return { port, points: [start, bend, end] };
  });
  const end = inside(face.output);
  const invert = face.rule.inverted ? (junctionValueAnchor3D(face, face.output) ?? end) : null;
  return { center, station, inputs: paths, output: [terminal(end), end], invert };
}

/** Keep the whole numeral inset from curved tips and concave XOR inlets, in every rotation. */
export function junctionValueAnchor3D(face: ObservedJunction3D, port: JunctionPort): Vec | null {
  const inside = (point: Vec) => {
    let contained = false;
    for (let i = 0, j = face.outline.length - 1; i < face.outline.length; j = i++) {
      const a = face.outline[i]!,
        b = face.outline[j]!;
      if (
        a.y > point.y !== b.y > point.y &&
        point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
      )
        contained = !contained;
    }
    return contained;
  };
  for (let inset = 0.62; inset <= 1.62; inset += 0.05) {
    const point = {
      x: port.position.x - port.direction.x * inset,
      y: port.position.y - port.direction.y * inset,
    };
    if (
      Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6).every((angle) =>
        inside({
          x: point.x + Math.cos(angle) * 0.35,
          y: point.y + Math.sin(angle) * 0.35,
        }),
      )
    )
      return point;
  }
  return null;
}

/** The inset paints values only where the body has room for a complete numeral. */
export function junctionReadoutPins3D(face: ObservedJunction3D): string[] {
  if (face.inputs.length === 1) return [];
  return [...face.inputs, ...(!face.rule.inverted ? [face.output] : [])]
    .filter((port) => junctionValueAnchor3D(face, port) !== null)
    .map((port) => port.pin);
}

/** One shared path: enter the housing horizontally, rise through an inspection well, then follow the exposed logic cutaway. */
export function gateSignalPaths3D(face: ObservedJunction3D) {
  const roads = junctionRoads3D(face);
  const height = (face.height + .016) / S;
  const top = (point: Vec): TrackPoint => ({ ...point, h: height });
  const floor = (point: Vec): TrackPoint => ({ ...point, h: Math.max(.009, face.height - .11 + .009) / S });
  const paths = roads.inputs.map((lane) => ({
    port: lane.port, dir: "in" as const,
    points: [floor(lane.port.position), floor(lane.points[0]!), ...quadraticLane(lane.points).map(top)],
  }));
  const output = roads.invert ? [roads.invert, roads.output.at(-1)!] : roads.output;
  return [...paths, { port: face.output, dir: "out" as const,
    points: [...output.map(top), floor(output.at(-1)!), floor(face.output.position)],
  }];
}

interface FaceResource {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  material: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
  semantic: HTMLSpanElement;
  face: ObservedJunction3D;
  key: string;
}

const toneColor = (display: SignalDisplay) =>
  display.tone === "high"
    ? MACHINE_SIGNAL.high
    : display.tone === "unknown"
      ? MACHINE_SIGNAL.x
      : display.tone === "bus"
        ? MACHINE_SIGNAL.bus
        : PAL.text2;

/** One shared plane plus at most sixteen reused textures. Camera frames only change visibility. */
export class GateJunctionFaces3D {
  readonly group = new THREE.Group();
  readonly semantics: HTMLDivElement;
  private readonly geometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private readonly pool: FaceResource[] = [];
  private readonly center = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private visible = new Set<string>();
  private nextVisible = new Set<string>();
  private active = 0;
  private readonly readoutPins = new Map<string, ReadonlySet<string>>();
  private readonly ruleCaptions = new Set<string>();
  private disposed = false;
  private readonly channels = new GateChannels3D();
  private channelsDirty = true;

  constructor(host: HTMLElement) {
    this.group.name = "gate-junction-faces";
    this.group.add(this.channels.group);
    this.semantics = document.createElement("div");
    this.semantics.className = "cs-junction3d-semantics";
    this.semantics.setAttribute("role", "group");
    host.appendChild(this.semantics);
  }

  sync(faces: readonly ObservedJunction3D[], guide: string) {
    if (this.disposed) return;
    this.semantics.setAttribute("aria-label", guide);
    if (this.active !== Math.min(faces.length, JUNCTION_FACE_CAP)) this.channelsDirty = true;
    this.active = Math.min(faces.length, JUNCTION_FACE_CAP);
    this.readoutPins.clear();
    this.ruleCaptions.clear();
    this.semantics.hidden = this.active === 0;
    for (let index = 0; index < this.active; index++) {
      const face = faces[index]!;
      this.readoutPins.set(face.id, new Set(junctionReadoutPins3D(face)));
      if (face.inputs.length > 1) this.ruleCaptions.add(face.id);
      let resource = this.pool[index];
      if (!resource) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 512;
        const context = canvas.getContext("2d");
        if (!context) {
          this.active = index;
          break;
        }
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        texture.anisotropy = 4;
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          toneMapped: false,
        });
        const mesh = new THREE.Mesh(this.geometry, material);
        mesh.renderOrder = 8;
        mesh.visible = false;
        this.group.add(mesh);
        const semantic = document.createElement("span");
        semantic.setAttribute("role", "img");
        this.semantics.appendChild(semantic);
        resource = { canvas, context, texture, material, mesh, semantic, face, key: "" };
        this.pool[index] = resource;
      }
      resource.face = face;
      resource.semantic.hidden = false;
      resource.semantic.setAttribute("aria-label", face.description);
      resource.semantic.dataset.junctionPart = face.id;
      resource.mesh.position.set(
        (face.bounds.x + face.bounds.w / 2) * S,
        face.height + 0.011,
        (face.bounds.y + face.bounds.h / 2) * S,
      );
      resource.mesh.scale.set(face.bounds.w * S, 1, face.bounds.h * S);
      const key = JSON.stringify([
        face.kind,
        face.caption,
        face.invertCaption,
        face.bounds,
        face.inputs,
        face.output,
      ]);
      if (resource.key !== key) {
        resource.key = key;
        this.channelsDirty = true;
        this.draw(resource);
        resource.texture.needsUpdate = true;
      }
    }
    for (let index = this.active; index < this.pool.length; index++) {
      this.pool[index]!.mesh.visible = false;
      this.pool[index]!.semantic.hidden = true;
    }
    this.semantics.hidden = this.active === 0;
  }

  private draw({ context: ctx, canvas, face }: FaceResource) {
    const roads = junctionRoads3D(face);
    const x = (point: Vec) => point.x - face.bounds.x;
    const y = (point: Vec) => point.y - face.bounds.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / face.bounds.w, 0, 0, canvas.height / face.bounds.h, 0, 0);
    ctx.save();
    ctx.beginPath();
    for (const [index, point] of face.outline.entries()) {
      if (!index) ctx.moveTo(x(point), y(point));
      else ctx.lineTo(x(point), y(point));
    }
    ctx.closePath();
    ctx.clip();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const cx = x(roads.center),
      cy = y(roads.center);
    const unary = face.inputs.length === 1;
    const stationWidth = roads.station.w;
    const stationHeight = roads.station.h;
    ctx.fillStyle = MACHINE_FINISH.recess;
    ctx.strokeStyle = MACHINE_FINISH.edge;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.roundRect(cx - stationWidth / 2, cy - stationHeight / 2, stationWidth, stationHeight, 0.32);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = PAL.text;
    if (unary) {
      // The narrow triangular body cannot carry a paragraph; full rule/name stay in the label.
      ctx.font = "600 0.62px Inter, sans-serif";
      ctx.fillText(face.rule.symbol, cx, cy);
    } else {
      ctx.font = "600 0.30px Inter, sans-serif";
      ctx.fillStyle = PAL.text2;
      ctx.fillText(face.kind.toUpperCase(), cx, cy - 0.26);
      ctx.font = "600 0.48px Inter, sans-serif";
      ctx.fillStyle = PAL.text;
      ctx.fillText(face.caption, cx, cy + 0.2, stationWidth - 0.18);
    }

    const value = (port: JunctionPort) => {
      const point = junctionValueAnchor3D(face, port);
      if (!point) return; // Narrow bodies use the existing external, fully readable port labels.
      ctx.beginPath();
      ctx.roundRect(x(point) - 0.25, y(point) - 0.31, 0.5, 0.62, 0.1);
      ctx.fillStyle = MACHINE_FINISH.recess;
      ctx.fill();
      ctx.fillStyle = toneColor(port.display);
      ctx.font = "600 0.48px JetBrains Mono, monospace";
      ctx.fillText(port.display.text, x(point), y(point));
    };
    if (!unary) {
      for (const input of face.inputs) value(input);
      if (!roads.invert) value(face.output);
    }
    if (roads.invert) {
      ctx.fillStyle = MACHINE_FINISH.recess;
      ctx.strokeStyle = PAL.text2;
      ctx.lineWidth = 0.035;
      ctx.beginPath();
      ctx.arc(x(roads.invert), y(roads.invert), 0.23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.text;
      ctx.font = "600 0.34px Inter, sans-serif";
      ctx.fillText("¬", x(roads.invert), y(roads.invert));
    }
    ctx.restore();
  }

  layout(
    enabled: boolean,
    camera: THREE.Camera,
    pixelsPerGrid: number,
    inactive?: { has(id: string): boolean },
    onVisibility?: (id: string, visible: boolean) => void,
  ) {
    camera.getWorldDirection(this.forward);
    // At a grazing angle the planar rule becomes a sliver. Its screen-space
    // equation is the readable fallback, even when the camera is nearby.
    this.group.visible =
      enabled && pixelsPerGrid >= JUNCTION_CLOSE_GRID_PX && Math.abs(this.forward.y) >= 0.32 &&
      pixelsPerGrid * 0.48 * Math.abs(this.forward.y) >= JUNCTION_TEXT_MIN_PX;
    this.nextVisible.clear();
    if (this.group.visible) {
      for (let index = 0; index < this.active; index++) {
        const resource = this.pool[index];
        if (!resource) continue;
        this.center.copy(resource.mesh.position).sub(camera.position);
        const inFront = this.center.dot(this.forward) > 0;
        this.center.copy(resource.mesh.position).project(camera);
        resource.mesh.visible =
          !inactive?.has(resource.face.id) &&
          inFront &&
          Math.abs(this.center.x) < 1.15 &&
          Math.abs(this.center.y) < 1.15 &&
          this.center.z >= -1 &&
          this.center.z <= 1;
        if (resource.mesh.visible) this.nextVisible.add(resource.face.id);
      }
    }
    for (const id of this.visible) if (!this.nextVisible.has(id)) onVisibility?.(id, false);
    for (const id of this.nextVisible) if (!this.visible.has(id)) onVisibility?.(id, true);
    const changed = this.visible.size !== this.nextVisible.size || [...this.visible].some((id) => !this.nextVisible.has(id));
    if (changed || this.channelsDirty) {
      this.channels.sync(this.pool.slice(0, this.active).filter((resource) => this.nextVisible.has(resource.face.id)).flatMap(({ face }) => {
        const paths = gateSignalPaths3D(face).map((path) => ({ points: path.points, color: toneColor(path.port.display) }));
        const roads = junctionRoads3D(face);
        if (roads.invert) paths.push({ points: [roads.output[0]!, roads.invert].map((point) => ({ ...point, h: (face.height + .016) / S })), color: PAL.text3 });
        return paths;
      }));
      this.channelsDirty = false;
    }
    const previous = this.visible;
    this.visible = this.nextVisible;
    this.nextVisible = previous;
  }

  snapshot() {
    return this.pool.slice(0, this.active).map(({ face, mesh }) => ({
      id: face.id,
      rule: face.rule.rule,
      inverted: face.rule.inverted,
      inputs: face.inputs.map((port) => port.display.binary),
      output: face.output.display.binary,
      visible: this.group.visible && mesh.visible,
    }));
  }

  /** Incrementally rebuilt gate decals inherit the current face state without another circuit scan. */
  isVisible(id: string) {
    return this.group.visible && this.visible.has(id);
  }

  /** Match visual subtraction to actual readable face content, including inversion exceptions. */
  explains(id: string, pin?: string) {
    return this.isVisible(id) && (pin === undefined ? this.ruleCaptions.has(id) : !!this.readoutPins.get(id)?.has(pin));
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.group.removeFromParent();
    this.channels.dispose();
    for (const resource of this.pool) {
      resource.texture.dispose();
      resource.material.dispose();
      resource.canvas.width = resource.canvas.height = 0;
    }
    this.group.clear();
    this.geometry.dispose();
    this.pool.length = 0;
    this.readoutPins.clear();
    this.ruleCaptions.clear();
    this.active = 0;
    this.visible.clear();
    this.nextVisible.clear();
    this.semantics.remove();
  }
}
