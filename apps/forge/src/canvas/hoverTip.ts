import { LIBRARY } from "../model/library";
import type { Project } from "../model/types";
import { formatValue, friendlyName } from "../render/PartBody";
import { partBlurb, partLabel, type Locale } from "../i18n";
import type { Scene, SceneNets } from "./scene";
import { bodyExplanationVisible } from "../render/selectionBounds";

/** What the pointer rests on. The card's text is derived from the live scene on every render (see hoverTip). */
export interface HoverRef {
  /** Screen position of the pointer. */
  sx: number;
  sy: number;
  kind: "pin" | "wire" | "part";
  /** Pin key (`part:pin`), wire id or part id. */
  id: string;
}

export interface HoverText {
  text: string;
  sub?: string;
}

type Value = (net: number, width: number) => { v: number; u: number };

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
    const val = value(net, pp.spec.width);
    const part = scene.partById.get(pp.part)?.part;
    return {
      text: `${pp.spec.label ?? (pp.spec.dir === "in" ? "in" : "out")}${pp.spec.width > 1 ? `[${pp.spec.width}]` : ""}`,
      sub:
        net < 0 && pp.spec.dir === "in"
          ? pp.spec.pull !== undefined
            ? `= ${pp.spec.pull}`
            : "floating"
          : `= ${formatValue(val.v, val.u, pp.spec.width, pp.spec.width > 4 ? "hex" : "dec")}${part?.label ? ` · ${part.label}` : ""}`,
    };
  }
  if (h.kind === "wire") {
    const wire = scene.wireById.get(h.id);
    if (!wire) return null;
    const width = wire.width;
    const val = value(nets.wire[wire.idx] ?? -1, width);
    return { text: formatValue(val.v, val.u, width, width > 4 ? "hex" : "dec"), sub: width > 1 ? `${width}-bit bus · ${formatValue(val.v, val.u, width, "bin")}` : undefined };
  }
  if (!bodyExplanationVisible(h.id, explainedParts)) return null;
  const info = scene.partById.get(h.id);
  if (!info) return null;
  const part = info.part;
  const def = LIBRARY[part.kind];
  const chipC = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
  const name = chipC ? chipC.name : partLabel(locale, part.kind, def?.name ?? part.kind);
  const fr = friendlyName(part.kind, locale);
  const outPin = info.pins.find((x) => x.spec.dir === "out");
  const val = outPin ? value(nets.pin[outPin.idx] ?? -1, outPin.spec.width) : null;
  return {
    text: `${name}${fr ? ` — “${fr}”` : ""}${part.label ? ` · ${part.label}` : ""}`,
    sub: `${chipC ? "" : partBlurb(locale, part.kind, def?.blurb ?? "")}${val ? `  → ${formatValue(val.v, val.u, outPin!.spec.width, outPin!.spec.width > 4 ? "hex" : "dec")}` : ""}`,
  };
}
