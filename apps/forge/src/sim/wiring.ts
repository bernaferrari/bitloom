import type { Circuit, PinRef } from "../model/types";

const incomingCache = new WeakMap<Circuit, Map<string, PinRef>>();
export function incoming(c: Circuit) {
  let m = incomingCache.get(c);
  if (!m) {
    m = new Map();
    for (const w of c.wires) m.set(`${w.to.part}:${w.to.pin}`, w.from);
    incomingCache.set(c, m);
  }
  return m;
}

// Tags are local to one circuit definition. Keep pin references here, since
// two instances of this definition can have different runtime net numbers.
function indexTags(circuit: Circuit) {
  const names = new Map<string, string>();
  const sends = new Set<string>();
  const links = new Map<string, string>();
  const sources = new Map<string, PinRef | undefined>();
  for (const part of circuit.parts) {
    if (part.kind !== "tag-send") continue;
    sends.add(part.id);
    // Preserve the first sender if an imported circuit has duplicate names.
    if (part.label && !names.has(part.label)) names.set(part.label, part.id);
  }
  if (names.size) {
    for (const part of circuit.parts) {
      if (part.kind !== "tag-recv" || !part.label) continue;
      const sender = names.get(part.label);
      if (sender) links.set(part.id, sender);
    }
  }

  // Follow each tunnel once. An unfinished receiver doubles as a cycle
  // marker: revisiting it means there is no real output driving this chain.
  const path: string[] = [];
  for (const receiver of links.keys()) {
    let id = receiver;
    let source: PinRef | undefined;
    while (links.has(id)) {
      if (sources.has(id)) {
        source = sources.get(id);
        break;
      }
      sources.set(id, undefined);
      path.push(id);
      source = incoming(circuit).get(`${links.get(id)}:i`);
      if (!source) break;
      id = source.part;
    }
    for (const step of path) sources.set(step, source);
    path.length = 0;
  }
  return { sends, links, sources };
}

const tagCache = new WeakMap<Circuit, ReturnType<typeof indexTags>>();
export function tagConnections(circuit: Circuit) {
  let tags = tagCache.get(circuit);
  if (!tags) {
    tags = indexTags(circuit);
    tagCache.set(circuit, tags);
  }
  return tags;
}
