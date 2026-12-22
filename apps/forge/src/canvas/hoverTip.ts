import { mipsCode } from "../game/mipsCodes";
import { LIBRARY } from "../model/library";
import type { Project } from "../model/types";
import { formatValue, friendlyName, blockWord } from "../render/PartBody";
import { busValueText } from "../render/busAppearance";
import { partLabel, type Locale } from "../i18n";
import type { Scene, SceneNets } from "./scene";
import { bodyExplanationVisible } from "../render/selectionBounds";
import { boardText, platformCostText } from "./boardCopy";
import { formatArea, partArea } from "../sim/area";
import { circuitGates } from "./partDelay";
import { circuitTiming, formatPs } from "../sim/timing";
import { valueBases } from "./valueBases";

/** What the pointer rests on. The card's text is derived from the live scene on every render (see hoverTip). */
export interface HoverRef {
  /** Screen position of the pointer. */
  sx: number;
  sy: number;
  kind: "pin" | "wire" | "part";
  /** Pin key (`part:pin`), wire id or part id. */
  id: string;
}

export type HoverTone = "high" | "low" | "bus" | "unknown";

/** A light hover card: a name, one plain word, and the current value (never a paragraph). */
export interface HoverText {
  /** Name: "AND", "Sum", "A of Adder", "Wire". */
  text: string;
  /** Plain word or short context: "both", "8-bit cable", "not connected". */
  sub?: string;
  route?: string;
  /** Current value, already formatted: "1", "200 · 0xC8". */
  value?: string;
  tone?: HoverTone;
  /** Time cost of a part: "1 step", "changes on each tick". */
  cost?: string;
  /** A multi-bit value in every base, like an analyser readout: ["0b0110", "0x6", "6"]. */
  bases?: string[];
}

type Value = (net: number, width: number) => import("../render/wordSignal").WordSignal;

const tone = (v: number, u: number, width: number): HoverTone => (u ? "unknown" : width > 1 ? "bus" : v ? "high" : "low");
const valueText = (v: number, u: number, width: number) => (width > 1 ? busValueText(v, u, width) : formatValue(v, u, width));
const basesOf = (val:ReturnType<Value>, width: number) => (width > 1 ? valueBases(val.v, val.u, width,val) : undefined);

/**
 * Hover card text, computed from the *current* scene and signal values — never a snapshot taken when the pointer
 * arrived. Deleting, replacing, relabelling or undoing the hovered thing updates the card or removes it (null).
 */
export function hoverTip(h: HoverRef | null, scene: Scene, nets: SceneNets, project: Project, locale: Locale, value: Value, explainedParts?: readonly string[]): HoverText | null {
  if (!h) return null;
  if (h.kind === "pin") {
    const pp = scene.pinByKey.get(h.id);
    if (!pp) return null;
    const net = nets.pin[pp.idx] ?? -1;
    const width = pp.spec.width;
    const info = scene.partById.get(pp.part);
    const owner = info?.part.label || (info ? nameOf(info.part, project, locale) : "");
    const pin = pp.spec.label ?? boardText(locale, pp.spec.dir === "in" ? "input" : "output");
    // Precise, like a datasheet: "S · out · 4 bit". The part it belongs to is the quiet second line.
    const text = [pin, boardText(locale, pp.spec.dir === "in" ? "pinIn" : "pinOut"), boardText(locale, "bit", { n: width })].join(" · ");
    const size = owner || undefined;
    if (net < 0 && pp.spec.dir === "in") {
      const floating = pp.spec.pull !== undefined ? boardText(locale, "pulled", { v: pp.spec.pull }) : boardText(locale, "floating");
      return { text, sub: size ? `${size} · ${floating}` : floating, value: pp.spec.pull !== undefined ? `= ${pp.spec.pull}` : undefined, tone: pp.spec.pull !== undefined ? "low" : "unknown" };
    }
    const val = value(net, width);
    return { text, sub: size, value: width > 1 ? undefined : `= ${val.z?"Z":valueText(val.v, val.u, width)}`, tone: tone(val.v, val.u||val.highU||0, width), bases: basesOf(val,width) };
  }
  if (h.kind === "wire") {
    const wire = scene.wireById.get(h.id);
    if (!wire) return null;
    const width = wire.width;
    const val = value(nets.wire[wire.idx] ?? -1, width);
    const kind = width > 1 ? boardText(locale, "cable", { n: width }) : boardText(locale, "wire");
    const label = wire.wire.label;
    const terminal = (end: typeof wire.wire.from) => {
      const part = scene.partById.get(end.part)?.part;
      const pin = scene.pinByKey.get(end.part + ":" + end.pin)?.spec;
      if (!part) return end.part;
      const code = part.kind === "const" ? mipsCode(part.props.mipsField, Number(part.props.bits), Number(part.props.value)) : null;
      const name = part.label || (code ? code.title + " " + part.props.value : nameOf(part, project, locale));
      return pin?.label && pin.label !== name ? name + "." + pin.label : name;
    };
    return {
      text: label || kind,
      route: terminal(wire.wire.from) + " → " + terminal(wire.wire.to),
      sub: label ? kind : undefined,
      value: width > 1 ? undefined : val.z?"Z":valueText(val.v, val.u, width),
      tone: tone(val.v, val.u||val.highU||0, width),
      bases: basesOf(val,width),
    };
  }
  if (!bodyExplanationVisible(h.id, explainedParts)) return null;
  const info = scene.partById.get(h.id);
  if (!info) return null;
  const part = info.part;
  const name = nameOf(part, project, locale);
  if (part.kind === "const") {
    const code = mipsCode(part.props.mipsField, Number(part.props.bits), Number(part.props.value));
    if (code) return { text: code.title + " · " + code.description, sub: code.detail };
  }
  const word = friendlyName(part.kind, locale) || blockWord(part.kind, locale);
  const outPin = info.pins.find((x) => x.spec.dir === "out");
  const inPin = part.kind === "led" || part.kind === "probe" ? info.pins.find((x) => x.spec.dir === "in") : undefined;
  const shown = outPin ?? inPin;
  const val = shown ? value(nets.pin[shown.idx] ?? -1, shown.spec.width) : null;
  // Time in the same realistic model as the 3D card and the cost readout.
  const timing = circuitTiming(scene.circuit, project).parts.get(part.id);
  const inner = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
  const time = timing && timing.ownPs > 0 ? `${boardText(locale, "takes", { t: formatPs(timing.ownPs) })} · ${boardText(locale, "readyAt", { t: formatPs(timing.readyPs) })}` : undefined;
  const area = partArea(part, project);
  const cost = timing?.role === "memory"
    ? [boardText(locale, "onTick"), area > 0 ? formatArea(area) : ""].filter(Boolean).join(" · ")
    : inner
      ? platformCostText(locale, circuitGates(inner, project), timing?.ownPs ?? 0, area) || undefined
      : [time, area > 0 ? formatArea(area) : ""].filter(Boolean).join(" · ") || undefined;
  return {
    text: `${name}${part.label ? ` · ${part.label}` : ""}`,
    sub: word || undefined,
    value: val && shown ? shown.spec.width>32?undefined:val.z?"Z":valueText(val.v, val.u, shown.spec.width) : undefined,
    bases:val&&shown&&shown.spec.width>32?basesOf(val,shown.spec.width):undefined,
    tone: val && shown ? tone(val.v, val.u||val.highU||0, shown.spec.width) : undefined,
    cost,
  };
}

function nameOf(part: { kind: string; props: Record<string, unknown> }, project: Project, locale: Locale) {
  if (part.kind === "chip") return project.circuits[String(part.props.circuit)]?.name ?? "Chip";
  const def = LIBRARY[part.kind];
  const gate = def?.isGate ? part.kind.toUpperCase() : null;
  return gate ?? partLabel(locale, part.kind, def?.name ?? part.kind);
}
