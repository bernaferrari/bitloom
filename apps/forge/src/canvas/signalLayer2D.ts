import { mask } from "../model/library";
import { G } from "../model/types";
import { signalDisplay, type SignalDisplay, type SignalDetail } from "../render/signalPresentation";
import { signalPortInScope } from "../render/signalAnnotationScope";
import { busWidthBadgeBox, focusedSignals, overlaps, partScreenBox, screenPoint, signalPinLabelWidth, SIGNAL_PIN_CAP, type ScreenBox, type SignalCamera, type SignalSelection } from "./signalLayout";
import { viewRect, visibleParts, visibleWires, type PinInfo, type Scene, type SceneNets } from "./scene";
import { canvasOcclusions, observeCanvasControls } from "./canvasOcclusion";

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
  detail?: SignalDetail;
  copy: { fanout: string; legend: string; illustration: string; clocked: string; zoomHint: string };
}
interface Pill { element: SVGGElement; rect: SVGRectElement; text: SVGTextElement; title: SVGTitleElement }
interface PortPill { pin: PinInfo; pill: Pill }

function node<K extends keyof SVGElementTagNameMap>(name: K) { return document.createElementNS(SVG, name); }
function pill(parent: SVGGElement): Pill {
  const element = node("g");
  element.setAttribute("class", "cs-signal-pill");
  const rect = node("rect");
  rect.setAttribute("y", "-9"); rect.setAttribute("height", "18"); rect.setAttribute("rx", "6");
  const text = node("text");
  const title = node("title");
  element.append(title, rect, text);
  parent.append(element);
  return { element, rect, text, title };
}
function show(p: Pill, display: SignalDisplay) {
  p.text.textContent = display.text;
  p.element.setAttribute("data-tone", display.tone);
  p.element.setAttribute("data-signal-value", display.binary);
}

/**
 * Imperative, bounded SVG presentation: one engine listener, zero React renders per engine change.
 * Values are static observations: a net has one value everywhere at once, so nothing travels along wires.
 */
export class SignalLayer2D {
  private config: SignalConfiguration | null = null;
  private compiled: unknown[] | null = null;
  private focused: SignalSelection | null = null;
  private ports: PortPill[] = [];
  private stopObserving: (() => void) | null = null;
  private occlusions: ScreenBox[] = [];
  private occupied: ScreenBox[] = [];
  private unsubscribe: () => void;
  private valuesGroup = node("g");
  private hint = node("text");
  private description = node("desc");

  constructor(private root: SVGGElement, private engine: ObservedEngine) {
    root.append(this.description, this.valuesGroup, this.hint);
    this.hint.setAttribute("class", "cs-signal-focus-hint");
    this.unsubscribe = engine.subscribe(this.onEngine);
  }

  configure(config: SignalConfiguration) {
    this.config = config;
    this.description.textContent = `${config.copy.legend} ${config.copy.clocked} ${config.copy.illustration}.`;
    this.compiled = this.engine.nodes;
    this.focused = focusedSignals(config.scene, config.selection, config.camera, config.width, config.height, config.detail);
    this.stopObserving?.();
    const svg = this.root.ownerSVGElement;
    if (svg) this.stopObserving = observeCanvasControls(svg, () => this.layout());
    this.layout();
  }

  dispose() {
    this.unsubscribe();
    this.stopObserving?.();
    this.root.replaceChildren();
    this.config = null;
  }

  private read(pin: PinInfo) {
    const net = this.config!.nets.pin[pin.idx] ?? -1;
    if (net < 0 && pin.spec.pull !== undefined) return signalDisplay(pin.spec.pull, 0, pin.spec.width);
    const value = net >= 0 && net < this.engine.v.length ? this.engine.value(net, pin.spec.width) : { v: 0, u: mask(pin.spec.width) };
    return signalDisplay(value.v, value.u, pin.spec.width);
  }
  private onEngine = () => { this.updateValues(); };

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
    p.rect.setAttribute("x", String(-width / 2));
    p.rect.setAttribute("width", String(width));
    p.element.setAttribute("transform", `translate(${x} ${y}) scale(${1 / camera.zoom})`);
    return true;
  }

  private layout() {
    const config = this.config;
    if (!config || !this.focused) return;
    const svg = this.root.ownerSVGElement;
    this.occlusions = svg ? canvasOcclusions(svg) : [];
    this.occupied = visibleParts(config.scene, viewRect(config.camera, config.width, config.height, 20)).map((part) => partScreenBox(part, config.camera));
    // Width marks are painted below the SVG. Reserve their geometry here so live values cannot cover them.
    // Keeping this reserve while hover temporarily replaces a width mark also prevents port-label jumps.
    for (const wire of visibleWires(config.scene, viewRect(config.camera, config.width, config.height, 24))) {
      const badge = busWidthBadgeBox(wire, config.camera);
      if (badge) this.occupied.push(badge);
    }
    this.valuesGroup.replaceChildren();
    this.ports = [];
    const zoom = config.camera.zoom;
    if (zoom >= 0.55 || this.focused.focus?.size) {
      for (const part of this.focused.parts) {
        if (zoom < 0.75 && !this.focused.focus?.has(part.part.id)) continue;
        for (const pin of part.pins) {
          if (!signalPortInScope(this.focused.scope, part.part.id, pin.spec.id)) continue;
          if (this.ports.length >= SIGNAL_PIN_CAP) break;
          const width = signalPinLabelWidth(pin, 0);
          const value = pill(this.valuesGroup);
          value.element.setAttribute("data-signal-pin", pin.key);
          value.element.setAttribute("role", "img");
          let placed = false;
          for (const offset of (pin.spec.width > 1 ? [0, -20, 20, -40, 40, -60, 60, -80, 80] : [0, -20, 20, -40, 40])) {
            const distance = width / 2 + 10;
            const x = pin.pos.x * G + (pin.dir.x * distance - pin.dir.y * offset) / zoom;
            const y = pin.pos.y * G + (pin.dir.y * distance + pin.dir.x * offset) / zoom;
            if (this.place(value, x, y, width)) { placed = true; break; }
          }
          if (placed) this.ports.push({ pin, pill: value });
          else value.element.remove();
        }
      }
    }
    const hintText = this.focused.parts.length && !this.ports.length && zoom < 0.75 ? config.copy.zoomHint : "";
    this.hint.textContent = hintText;
    const hintWidth = Math.min(config.width - 36, hintText.length * 6.5);
    const hintY = [config.height - 22, config.height - 108, config.height / 2].find((y) => this.canPlace({ x: 18, y: y - 14, w: hintWidth, h: 18 }));
    this.hint.setAttribute("display", !hintText || hintY === undefined ? "none" : "inline");
    this.hint.setAttribute("transform", `translate(${config.camera.x + 18 / zoom} ${config.camera.y + (hintY ?? 0) / zoom}) scale(${1 / zoom})`);
    this.updateValues();
  }

  private updateValues() {
    if (!this.config || this.compiled !== this.engine.nodes) return;
    for (const item of this.ports) {
      const display = this.read(item.pin);
      const fan = item.pin.spec.dir === "out" ? this.config.scene.fanout.get(item.pin.key) ?? 0 : 0;
      show(item.pill, display);
      const part = this.config.scene.partById.get(item.pin.part)!.part;
      const label = `${part.label ?? part.kind} ${item.pin.spec.label ?? item.pin.spec.id}: ${display.binary}${fan > 1 ? ` · ${this.config.copy.fanout.replace("{n}", String(fan))}` : ""}`;
      item.pill.title.textContent = label;
      item.pill.element.setAttribute("aria-label", label);
    }
  }
}
