import type { JunctionRule } from "../render/gateJunction";
import type { SignalDisplay } from "../render/signalPresentation";
import type { Vec } from "../model/types";
import type { GateRoadGeometry, GateRoadLane, ObservedGateRoad } from "./gateRoad2D";

export interface GateRoadCopy {
  rules: Record<JunctionRule, string>;
  invert: string;
  guide: string;
  observed: string;
}
interface RoadValue {
  group: SVGGElement;
  text: SVGTextElement;
}
const SVG = "http://www.w3.org/2000/svg";
function node<K extends keyof SVGElementTagNameMap>(name: K) { return document.createElementNS(SVG, name); }
function text(parent: SVGGElement, at: Vec, className: string, content: string) {
  const element = node("text");
  element.setAttribute("class", className);
  element.setAttribute("x", String(at.x)); element.setAttribute("y", String(at.y));
  element.textContent = content;
  parent.append(element);
  return element;
}
function plate(parent: SVGGElement, at: Vec, radius: number, content: string, className = "cs-junction-station") {
  const group = node("g");
  group.setAttribute("class", className);
  const circle = node("circle");
  circle.setAttribute("cx", String(at.x)); circle.setAttribute("cy", String(at.y)); circle.setAttribute("r", String(radius));
  group.append(circle);
  text(group, at, "cs-junction-symbol", content);
  parent.append(group);
  return group;
}
function road(parent: SVGGElement, lane: GateRoadLane, at = lane.valueAt): RoadValue {
  const group = node("g");
  group.setAttribute("class", "cs-junction-lane");
  group.setAttribute("data-junction-pin", lane.pin.key);
  const path = node("path");
  path.setAttribute("class", "cs-junction-road");
  path.setAttribute("d", lane.points.length === 3
    ? `M${lane.points[0]!.x} ${lane.points[0]!.y} Q${lane.points[1]!.x} ${lane.points[1]!.y} ${lane.points[2]!.x} ${lane.points[2]!.y}`
    : lane.points.map((point, index) => `${index ? "L" : "M"}${point.x} ${point.y}`).join(" "));
  group.append(path);
  parent.append(group);
  return { group, text: text(group, at, "cs-junction-value", "") };
}
function show(target: RoadValue, display: SignalDisplay) {
  target.group.setAttribute("data-tone", display.tone);
  target.group.setAttribute("data-junction-value", display.binary);
  target.text.textContent = display.text;
}

/** A stationary explanation face. Only the existing engine supplies its lane values. */
export class GateRoadFace2D {
  readonly element = node("g");
  private title = node("title");
  private inputs: RoadValue[];
  private output: RoadValue;

  constructor(parent: SVGGElement, readonly geometry: GateRoadGeometry, private copy: GateRoadCopy) {
    const face = this.element;
    face.setAttribute("class", "cs-gate-junction");
    face.setAttribute("data-gate-junction", geometry.part.part.id);
    face.setAttribute("data-junction-rule", geometry.junction.rule);
    face.setAttribute("pointer-events", "none");
    face.setAttribute("role", "img");
    face.append(this.title);

    // A small inset of the existing body covers its central word, leaving the family outline visible.
    const inset = node("path");
    inset.setAttribute("class", "cs-junction-inset");
    inset.setAttribute("d", geometry.body.d);
    inset.setAttribute("transform", `${geometry.bodyTransform} translate(1 1) scale(${(geometry.width - 2) / geometry.width} ${(geometry.height - 2) / geometry.height})`);
    face.append(inset);
    this.inputs = geometry.inputs.map((lane) => road(face, lane));
    // Keep the actual output number clear of the independent inversion mark.
    const outputAt = geometry.inversion ? {
      x: geometry.output.valueAt.x - geometry.output.pin.dir.y * 8,
      y: geometry.output.valueAt.y + geometry.output.pin.dir.x * 8,
    } : geometry.output.valueAt;
    if (geometry.inversion) {
      const connection = node("path");
      connection.setAttribute("class", "cs-junction-road");
      connection.setAttribute("data-junction-stage", "rule-to-invert");
      connection.setAttribute("d", `M${geometry.station.x} ${geometry.station.y} L${geometry.inversion.x} ${geometry.inversion.y}`);
      face.append(connection);
    }
    this.output = road(face, geometry.inversion ? { ...geometry.output, points: [geometry.inversion, geometry.output.points.at(-1)!] } : geometry.output, outputAt);
    this.output.group.setAttribute("data-junction-output", "true");
    plate(face, geometry.station, 6.2, geometry.junction.symbol);
    if (geometry.inversion) {
      const inversion = plate(face, geometry.inversion, 4.3, "¬", "cs-junction-inversion");
      inversion.setAttribute("data-junction-inversion", "true");
    }
    const nameAt = {
      x: geometry.station.x + geometry.output.pin.dir.y * 12,
      y: geometry.station.y - geometry.output.pin.dir.x * 12,
    };
    text(face, nameAt, "cs-junction-name", geometry.name);
    parent.append(face);
  }

  update(observed: ObservedGateRoad) {
    observed.inputs.forEach((input, index) => show(this.inputs[index]!, input.value));
    show(this.output, observed.output.value);
    const values = `${observed.inputs.map((input) => input.value.binary).join(", ")} → ${observed.output.value.binary}`;
    const caption = `${this.geometry.name} · ${this.copy.rules[this.geometry.junction.rule]}${this.geometry.junction.inverted ? ` · ${this.copy.invert}` : ""}. ${this.copy.observed}: ${values}. ${this.copy.guide}`;
    this.element.setAttribute("data-gate-output", observed.output.value.binary);
    this.title.textContent = caption;
    this.element.setAttribute("aria-label", caption);
  }
}
