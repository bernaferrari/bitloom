import { mask } from "../model/library";
import { G } from "../model/types";
import { gateEquation, signalDisplay, type SignalDisplay, type SignalDetail } from "../render/signalPresentation";
import { signalPortInScope, signalRuleInScope } from "../render/signalAnnotationScope";
import { TeachingClock } from "../render/teachingClock";
import { DEFAULT_FLOW, makeTrack, ObservedFlow, PacketFlow, sampleTrack, type ObservedPacket, type Packet, type Sample } from "../view3d/packets";
import { buildSignalConveyor, quadraticLane, trimConveyorLane } from "../render/signalConveyor";
import { busWidthBadgeBox, focusedSignals, overlaps, partScreenBox, screenPoint, signalPinLabelWidth, SIGNAL_PACKET_CAP, SIGNAL_PIN_CAP, type ScreenBox, type SignalCamera, type SignalSelection } from "./signalLayout";
import { viewRect, visibleParts, visibleWires, type PinInfo, type Scene, type SceneNets } from "./scene";
import { canvasOcclusions, observeCanvasControls } from "./canvasOcclusion";
import { gateRoadFaces, observeGateRoad } from "./gateRoad2D";
import { GateRoadFace2D, type GateRoadCopy } from "./gateRoadSvg2D";

const SVG = "http://www.w3.org/2000/svg";
interface ObservedEngine {
  nodes: unknown[];
  v: Uint32Array;
  value(net: number, width: number): { v: number; u: number };
  subscribe(callback: () => void): () => void;
}
export interface SignalConfiguration {
  scene: Scene;
  nets: SceneNets;
  camera: SignalCamera;
  width: number;
  height: number;
  selection: readonly string[];
  explainedParts?: readonly string[];
  detail?: SignalDetail;
  copy: { values: string; observed: string; fanout: string; legend: string; illustration: string; clocked: string; zoomHint: string; junction: GateRoadCopy };
}
interface Pill { element: SVGGElement; rect: SVGRectElement; text: SVGTextElement; title: SVGTitleElement; binary: string }
interface PortPill { pin: PinInfo; pill: Pill; width: number }
interface EquationPill { part: string; kind: string; inputs: PinInfo[]; output: PinInfo; pill: Pill; rule: string }

function node<K extends keyof SVGElementTagNameMap>(name: K) { return document.createElementNS(SVG, name); }
function pill(parent: SVGGElement, extraClass = ""): Pill {
  const element = node("g");
  element.setAttribute("class", `cs-signal-pill ${extraClass}`.trim());
  const rect = node("rect");
  rect.setAttribute("y", "-9"); rect.setAttribute("height", "18"); rect.setAttribute("rx", "6");
  const text = node("text");
  const title = node("title");
  element.append(title, rect, text);
  parent.append(element);
  return { element, rect, text, title, binary: "" };
}
function sized(p: Pill, width: number) {
  p.rect.setAttribute("x", String(-width / 2));
  p.rect.setAttribute("width", String(width));
}
function show(p: Pill, display: SignalDisplay, text = display.text) {
  p.text.textContent = text;
  p.binary = display.binary;
  p.element.setAttribute("data-tone", display.tone);
  p.element.setAttribute("data-signal-value", display.binary);
}

/** Imperative, bounded SVG presentation: one engine listener, zero React renders per animation frame. */
export class SignalLayer2D {
  private config: SignalConfiguration | null = null;
  private compiled: unknown[] | null = null;
  private focused: SignalSelection | null = null;
  private ports: PortPill[] = [];
  private equations: EquationPill[] = [];
  private junctions: GateRoadFace2D[] = [];
  private pool: Pill[] = [];
  private flow: PacketFlow | null = null;
  private conveyor: ObservedFlow | null = null;
  private conveyorRoutes: ReturnType<typeof buildSignalConveyor>["routes"] = [];
  private conveyorKey = "";
  private conveyorScene: Scene | null = null;
  private conveyorNets: SceneNets | null = null;
  private carrierPool: Pill[] = [];
  private carriersPainted = 0;
  private clock = new TeachingClock();
  private pendingObservation = false;
  private motion: MediaQueryList | null = null;
  private reduced = false;
  private raf = 0;
  private stopObserving: (() => void) | null = null;
  private occlusions: ScreenBox[] = [];
  private occupied: ScreenBox[] = [];
  private packetDisplay = new WeakMap<Packet, { value: number; unknown: number; display: SignalDisplay }>();
  private sample: Sample = { x: 0, y: 0, dx: 1, dy: 0 };
  private packetBox: ScreenBox = { x: 0, y: 0, w: 26, h: 18 };
  private painted = 0;
  private unsubscribe: () => void;
  private valuesGroup = node("g");
  private junctionGroup = node("g");
  private packetGroup = node("g");
  private carrierGroup = node("g");
  private hint = node("text");
  private description = node("desc");

  constructor(private root: SVGGElement, private engine: ObservedEngine) {
    root.append(this.description, this.junctionGroup, this.carrierGroup, this.valuesGroup, this.packetGroup, this.hint);
    this.packetGroup.setAttribute("aria-hidden", "true");
    this.carrierGroup.setAttribute("aria-hidden", "true");
    this.hint.setAttribute("class", "cs-signal-focus-hint");
    this.unsubscribe = engine.subscribe(this.onEngine);
    if (typeof matchMedia === "function") {
      this.motion = matchMedia("(prefers-reduced-motion: reduce)");
      this.reduced = this.motion.matches;
      this.motion.addEventListener?.("change", this.onMotion);
    }
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  configure(config: SignalConfiguration) {
    const old = this.config;
    this.config = config;
    this.description.textContent = `${config.copy.legend} ${config.copy.clocked} ${config.copy.illustration}.`;
    this.compiled = this.engine.nodes;
    const previousFocus = this.focused;
    this.focused = focusedSignals(config.scene, config.selection, config.camera, config.width, config.height, config.detail);
    const reset = !old || old.scene !== config.scene || old.nets !== config.nets || old.selection !== config.selection || !previousFocus || previousFocus.wires.length !== this.focused.wires.length || previousFocus.wires.some((wire, index) => wire !== this.focused!.wires[index]);
    if (reset) {
      const sameRoutes = !!old && old.scene === config.scene && old.nets === config.nets && !!previousFocus &&
        previousFocus.wires.length === this.focused.wires.length && previousFocus.wires.every((wire, index) => wire === this.focused!.wires[index]);
      this.clearMotion(sameRoutes);
      this.flow = new PacketFlow(this.focused.wires.map((wire) => makeTrack(wire.px, config.nets.wire[wire.idx] ?? -1, wire.width)), { ...DEFAULT_FLOW, cap: SIGNAL_PACKET_CAP, perTrack: 3, speed: 180, maxTrip: 1400, minGap: 12 });
      this.flow.observe(this.valueOf, this.clock.now);
    }
    this.stopObserving?.();
    const svg = this.root.ownerSVGElement;
    if (svg) this.stopObserving = observeCanvasControls(svg, () => this.layout());
    this.layout();
  }

  dispose() {
    this.clearMotion();
    this.unsubscribe();
    this.motion?.removeEventListener?.("change", this.onMotion);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.stopObserving?.();
    this.root.replaceChildren();
    this.config = null;
  }

  private valueOf = (net: number, width: number) => net >= 0 && net < this.engine.v.length ? this.engine.value(net, width) : { v: 0, u: mask(width) };
  private read(pin: PinInfo) {
    const net = this.config!.nets.pin[pin.idx] ?? -1;
    if (net < 0 && pin.spec.pull !== undefined) return signalDisplay(pin.spec.pull, 0, pin.spec.width);
    const value = this.valueOf(net, pin.spec.width);
    return signalDisplay(value.v, value.u, pin.spec.width);
  }
  private moving() { return !this.reduced && !document.hidden && !!this.config && this.config.camera.zoom >= 0.55 && !!this.focused?.wires.length; }
  private clearMotion(preserveConveyor = false) {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.flow?.clear();
    this.pendingObservation = false;
    if (!preserveConveyor) this.clock.reset(performance.now());
    for (const p of this.pool) p.element.setAttribute("display", "none");
    if (!preserveConveyor) {
      for (const p of this.carrierPool) p.element.setAttribute("display", "none");
      this.conveyor?.clear();
    }
  }
  private onMotion = () => {
    this.reduced = !!this.motion?.matches;
    this.clearMotion();
    this.baseline();
  };
  private onVisibility = () => {
    this.clearMotion();
    this.baseline();
    this.updateValues();
  };
  private onEngine = () => {
    if (!this.config || this.compiled !== this.engine.nodes) { this.clearMotion(); return; }
    this.updateValues();
    if (!this.moving()) { this.clearMotion(); this.baseline(); return; }
    if (!this.raf) this.clock.rebase(performance.now());
    this.pendingObservation = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  };

  private baseline() {
    this.flow?.observe(this.valueOf, this.clock.now);
    this.flow?.clear();
    this.startConveyor();
  }

  private startConveyor() {
    if (!this.moving() || !this.conveyor || this.raf) return;
    this.clock.rebase(performance.now());
    this.raf = requestAnimationFrame(this.frame);
  }

  private configureConveyor() {
    const config = this.config!;
    const faces = this.junctions.map((face) => face.geometry);
    const key = JSON.stringify([this.focused!.wires.map((wire) => wire.wire.id), faces.map((face) => face.part.part.id)]);
    if (this.conveyorScene === config.scene && this.conveyorNets === config.nets && this.conveyorKey === key) return;
    this.conveyorScene = config.scene;
    this.conveyorNets = config.nets;
    this.conveyorKey = key;
    const lanes = faces.flatMap((face) => [...face.inputs, face.output].map((lane) => {
      const output = lane === face.output;
      // An inverted gate exposes its actual output after the inversion, never an invented intermediate value.
      const points = output && face.inversion ? [face.inversion, lane.points.at(-1)!] : lane.points;
      return { id: `${face.part.part.id}:${lane.pin.spec.id}`, part: face.part.part.id, pin: lane.pin.spec.id,
        dir: lane.pin.spec.dir, net: config.nets.pin[lane.pin.idx] ?? -1, width: lane.pin.spec.width,
        points: trimConveyorLane(quadraticLane(points), output ? 7 : 0, output ? 0 : 7) };
    }));
    const built = buildSignalConveyor(this.focused!.wires.map((wire) => ({ id: wire.wire.id,
      track: makeTrack(wire.px, config.nets.wire[wire.idx] ?? -1, wire.width), from: wire.wire.from, to: wire.wire.to })), lanes);
    this.conveyorRoutes = built.routes;
    this.conveyor = new ObservedFlow(built.tracks, { speed: 90, gap: 72, cap: SIGNAL_PACKET_CAP, perTrack: 4 });
  }

  private collectOcclusions() {
    const svg = this.root.ownerSVGElement;
    if (!svg) return [];
    return canvasOcclusions(svg);
  }
  private canPlace(box: ScreenBox) {
    const config = this.config!;
    return box.x >= 4 && box.y >= 4 && box.x + box.w <= config.width - 4 && box.y + box.h <= config.height - 4 && !this.occlusions.some((other) => overlaps(box, other)) && !this.occupied.some((other) => overlaps(box, other));
  }
  private place(p: Pill, x: number, y: number, width: number) {
    const camera = this.config!.camera;
    const point = screenPoint(x, y, camera);
    const box = { x: point.x - width / 2, y: point.y - 9, w: width, h: 18 };
    if (!this.canPlace(box)) return false;
    this.occupied.push(box);
    sized(p, width);
    p.element.setAttribute("transform", `translate(${x} ${y}) scale(${1 / camera.zoom})`);
    return true;
  }

  private layout() {
    const config = this.config;
    if (!config || !this.focused) return;
    this.occlusions = this.collectOcclusions();
    this.occupied = visibleParts(config.scene, viewRect(config.camera, config.width, config.height, 20)).map((part) => partScreenBox(part, config.camera));
    // Width marks are painted below the SVG. Reserve their geometry here so live values cannot cover them.
    // Keeping this reserve while hover temporarily replaces a width mark also prevents port-label jumps.
    for (const wire of visibleWires(config.scene, viewRect(config.camera, config.width, config.height, 24))) {
      const badge = busWidthBadgeBox(wire, config.camera);
      if (badge) this.occupied.push(badge);
    }
    this.valuesGroup.replaceChildren();
    this.junctionGroup.replaceChildren();
    this.ports = [];
    this.equations = [];
    this.junctions = [];
    const zoom = config.camera.zoom;
    const visibleRules = new Map<string, string>();
    if (zoom >= 1.5 && this.focused.parts.length) {
      for (const geometry of gateRoadFaces(this.focused.parts.filter((part) => signalRuleInScope(this.focused!.scope, part.part.id)))) {
        const box = partScreenBox(geometry.part, config.camera);
        if (box.x < 4 || box.y < 4 || box.x + box.w > config.width - 4 || box.y + box.h > config.height - 4 || this.occlusions.some((other) => overlaps(box, other))) continue;
        const face = new GateRoadFace2D(this.junctionGroup, geometry, config.copy.junction);
        this.junctions.push(face);
        visibleRules.set(geometry.part.part.id, `${config.copy.junction.rules[geometry.junction.rule]}${geometry.junction.inverted ? ` · ${config.copy.junction.invert}` : ""}`);
      }
    }
    if (zoom >= 0.55 || this.focused.focus?.size) {
      for (const part of this.focused.parts) {
        if (zoom < 0.75 && !this.focused.focus?.has(part.part.id)) continue;
        // A readable gate face already carries the same port observations.
        if (visibleRules.has(part.part.id)) continue;
        for (const pin of part.pins) {
          if (!signalPortInScope(this.focused.scope, part.part.id, pin.spec.id)) continue;
          if (this.ports.length >= SIGNAL_PIN_CAP) break;
          const fan = pin.spec.dir === "out" ? config.scene.fanout.get(pin.key) ?? 0 : 0;
          const width = signalPinLabelWidth(pin, fan);
          const value = pill(this.valuesGroup);
          value.element.setAttribute("data-signal-pin", pin.key);
          value.element.setAttribute("role", "img");
          let placed = false;
          for (const offset of [0, -20, 20, -40, 40]) {
            const distance = width / 2 + 10;
            const x = pin.pos.x * G + (pin.dir.x * distance - pin.dir.y * offset) / zoom;
            const y = pin.pos.y * G + (pin.dir.y * distance + pin.dir.x * offset) / zoom;
            if (this.place(value, x, y, width)) { placed = true; break; }
          }
          if (placed) this.ports.push({ pin, pill: value, width });
          else value.element.remove();
        }
      }
      if (zoom >= 1) for (const part of this.focused.parts) {
        if (visibleRules.has(part.part.id)) continue;
        if (!signalRuleInScope(this.focused.scope, part.part.id)) continue;
        if (config.explainedParts?.includes(part.part.id)) continue;
        const inputs = part.pins.filter((pin) => pin.spec.dir === "in");
        const output = part.pins.find((pin) => pin.spec.dir === "out");
        if (!output || inputs.length > 3 || part.pins.some((pin) => pin.spec.width !== 1)) continue;
        const rule = visibleRules.get(part.part.id) ?? "";
        const equation = gateEquation(part.part.kind, inputs.map((pin) => this.read(pin).text), this.read(output).text);
        if (!equation) continue;
        const caption = rule ? `${rule} · ${equation}` : equation;
        const value = pill(this.valuesGroup, "cs-signal-equation");
        value.element.setAttribute("data-signal-equation", part.part.id);
        value.element.setAttribute("role", "img");
        const placed = [36, 60].some((offset) => this.place(value, ((part.x0 + part.x1) / 2) * G, part.y1 * G + offset / zoom, caption.length * 6.3 + 16));
        if (placed) this.equations.push({ part: part.part.id, kind: part.part.kind, inputs, output, pill: value, rule });
        else value.element.remove();
      }
    }
    const hintText = this.focused.parts.length && !this.ports.length && zoom < 0.75 ? config.copy.zoomHint : "";
    this.hint.textContent = hintText;
    const hintWidth = Math.min(config.width - 36, hintText.length * 6.5);
    const hintY = [config.height - 22, config.height - 108, config.height / 2].find((y) => this.canPlace({ x: 18, y: y - 14, w: hintWidth, h: 18 }));
    this.hint.setAttribute("display", !hintText || hintY === undefined ? "none" : "inline");
    this.hint.setAttribute("transform", `translate(${config.camera.x + 18 / zoom} ${config.camera.y + (hintY ?? 0) / zoom}) scale(${1 / zoom})`);
    this.updateValues();
    this.configureConveyor();
    if (!this.moving()) this.clearMotion();
    else this.startConveyor();
  }

  private updateValues() {
    if (!this.config || this.compiled !== this.engine.nodes) return;
    for (const face of this.junctions) face.update(observeGateRoad(face.geometry, (pin) => this.read(pin)));
    for (const item of this.ports) {
      const display = this.read(item.pin);
      const fan = item.pin.spec.dir === "out" ? this.config.scene.fanout.get(item.pin.key) ?? 0 : 0;
      show(item.pill, display, `${display.text}${fan > 1 ? ` ×${fan}` : ""}`);
      const part = this.config.scene.partById.get(item.pin.part)!.part;
      const label = `${part.label ?? part.kind} ${item.pin.spec.label ?? item.pin.spec.id}: ${display.binary}${fan > 1 ? ` · ${this.config.copy.fanout.replace("{n}", String(fan))}` : ""}`;
      item.pill.title.textContent = label;
      item.pill.element.setAttribute("aria-label", label);
    }
    for (const item of this.equations) {
      const equation = gateEquation(item.kind, item.inputs.map((pin) => this.read(pin).text), this.read(item.output).text)!;
      const caption = item.rule ? `${item.rule} · ${equation}` : equation;
      item.pill.text.textContent = caption;
      item.pill.title.textContent = `${this.config.copy.observed}: ${caption}`;
      item.pill.element.setAttribute("aria-label", item.pill.title.textContent);
    }
  }

  private paintPacket = (packet: Packet, distance: number) => {
    const config = this.config!;
    const track = this.flow!.tracks[packet.track]!;
    sampleTrack(track, distance, this.sample);
    this.packetBox.w = 26; this.packetBox.h = 18;
    this.packetBox.x = (this.sample.x - config.camera.x) * config.camera.zoom - 13;
    this.packetBox.y = (this.sample.y - config.camera.y) * config.camera.zoom - 9;
    if (this.occlusions.some((box) => overlaps(this.packetBox, box)) || this.occupied.some((box) => overlaps(this.packetBox, box))) return;
    const unknown = packet.unknownMask ?? (packet.unknown ? mask(track.width) : 0);
    let cached = this.packetDisplay.get(packet);
    if (!cached || cached.value !== packet.value || cached.unknown !== unknown) {
      cached = { value: packet.value, unknown, display: signalDisplay(packet.value, unknown, track.width) };
      this.packetDisplay.set(packet, cached);
    }
    let value = this.pool[this.painted];
    if (!value) { value = pill(this.packetGroup, "cs-signal-packet"); this.pool.push(value); }
    const wire = this.focused!.wires[packet.track]!;
    value.element.setAttribute("data-signal-packet", wire.wire.id);
    if (value.binary !== cached.display.binary) {
      show(value, cached.display);
      sized(value, Math.max(24, cached.display.text.length * 7 + 12));
    }
    value.element.setAttribute("display", "inline");
    value.element.setAttribute("transform", `translate(${this.sample.x} ${this.sample.y}) scale(${1 / config.camera.zoom})`);
    this.painted++;
  };

  private paintCarrier = (packet: ObservedPacket, distance: number) => {
    const config = this.config!;
    const track = this.conveyor!.tracks[packet.track]!;
    sampleTrack(track, distance, this.sample);
    const point = screenPoint(this.sample.x, this.sample.y, config.camera);
    this.packetBox.x = point.x - 9; this.packetBox.y = point.y - 9;
    this.packetBox.w = this.packetBox.h = 18;
    // Real UI can cover a lane. Labels and component footprints must not make admitted traffic blink off.
    if (point.x < -18 || point.y < -18 || point.x > config.width + 18 || point.y > config.height + 18 ||
      this.occlusions.some((box) => overlaps(this.packetBox, box))) return;
    const unknown = packet.unknownMask ?? (packet.unknown ? mask(track.width) : 0);
    let cached = this.packetDisplay.get(packet);
    if (!cached || cached.value !== packet.value || cached.unknown !== unknown) {
      cached = { value: packet.value, unknown, display: signalDisplay(packet.value, unknown, track.width) };
      this.packetDisplay.set(packet, cached);
    }
    const display = cached.display;
    let value = this.carrierPool[this.carriersPainted];
    if (!value) { value = pill(this.carrierGroup); value.rect.setAttribute("rx", "9"); this.carrierPool.push(value); }
    const route = this.conveyorRoutes[packet.track]!;
    value.element.setAttribute("data-signal-carrier", route.id);
    value.element.setAttribute("data-signal-carrier-sequence", String(packet.sequence));
    if (route.part) value.element.setAttribute("data-signal-carrier-part", route.part);
    else value.element.removeAttribute("data-signal-carrier-part");
    if (value.binary !== display.binary) { show(value, display); sized(value, Math.max(18, display.text.length * 7 + 8)); }
    value.element.setAttribute("display", "inline");
    value.element.setAttribute("transform", `translate(${this.sample.x} ${this.sample.y}) scale(${1 / config.camera.zoom})`);
    this.carriersPainted++;
  };
  private frame = (now: number) => {
    this.raf = 0;
    if (!this.moving()) { this.clearMotion(); return; }
    this.painted = 0;
    this.clock.advance(now);
    if (this.pendingObservation) {
      this.pendingObservation = false;
      this.flow?.observe(this.valueOf, this.clock.now);
    }
    this.flow?.step(this.clock.now, this.paintPacket);
    this.carriersPainted = 0;
    this.conveyor?.step(this.clock.now, this.valueOf, this.paintCarrier);
    for (let i = this.carriersPainted; i < this.carrierPool.length; i++) this.carrierPool[i]!.element.setAttribute("display", "none");
    for (let i = this.painted; i < this.pool.length; i++) this.pool[i]!.element.setAttribute("display", "none");
    if (this.flow?.packets.length || this.conveyor?.tracks.length) this.raf = requestAnimationFrame(this.frame);
  };
}
