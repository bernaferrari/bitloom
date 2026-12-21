import { chipBoundary } from "../model/library";
import type { Circuit, Wire } from "../model/types";
import type { Engine } from "../sim/engine";
import type { SignalPath } from "./mipsPaths";

// Index once per immutable sheet. Only walk the requested cone, even on a
// design with hundreds of outputs. Subchips are conservative boundaries.
function indexSheet(c: Circuit) {
  const parts = new Map(c.parts.map((p) => [p.id, p]));
  const incoming = new Map<string, Wire[]>();
  const sends = new Map<string, string>();
  for (const p of c.parts)
    if (p.kind === "tag-send" && p.label && !sends.has(p.label)) sends.set(p.label, p.id);
  for (const w of c.wires) {
    const edges = incoming.get(w.to.part) ?? [];
    edges.push(w);
    incoming.set(w.to.part, edges);
  }
  return { parts, incoming, sends };
}
const indices = new WeakMap<Circuit, ReturnType<typeof indexSheet>>();
export function signalCone(
  c: Circuit,
  sim: Engine,
  targets: string[],
  allow: (wire: Wire) => boolean = () => true,
) {
  let sheet = indices.get(c);
  if (!sheet) {
    sheet = indexSheet(c);
    indices.set(c, sheet);
  }
  const parts = new Set(targets),
    wires = new Set<string>();
  for (const key of parts) {
    const part = sheet.parts.get(key);
    if (!part) continue;
    if (["reg", "dff", "counter"].includes(part.kind) && !targets.includes(key)) continue;
    if (part.kind === "tag-recv" && part.label) {
      const sender = sheet.sends.get(part.label);
      if (sender) parts.add(sender);
    }
    const sel =
      part.kind === "mux"
        ? sim.value(sim.netAt(key, "s", "in"), Number(part.props.sel ?? 1))
        : null;
    for (const w of sheet.incoming.get(key) ?? []) {
      if (!allow(w)) continue;
      if (sel && !sel.u && /^d\d+$/.test(w.to.pin) && w.to.pin !== "d" + sel.v) continue;
      wires.add(w.id);
      parts.add(w.from.part);
    }
  }
  return { parts, wires };
}

export function outputGuide(c: Circuit, sim: Engine, selected?: string) {
  const { outputs } = chipBoundary(c);
  if (!outputs.length) return null;
  const port = outputs.find((o) => "pin/" + o.partId === selected);
  const paths: SignalPath[] = [];
  if (port) {
    const cone = signalCone(c, sim, [port.partId]);
    paths.push({
      id: selected!,
      title: port.label,
      caption: port.label + " · " + cone.parts.size + " parts · " + cone.wires.size + " wires",
      ...cone,
    });
  }
  return { paths, outputs, preferred: undefined };
}
