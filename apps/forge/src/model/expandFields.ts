import { busFields } from "./datapath";
import { propsOf } from "./library";
import type { Circuit, Part, PinRef, Wire } from "./types";

/** Replace a compact field block with elementary, editable bit wiring. */
export function expandFields(c: Circuit, part: Part): Circuit {
  const props = propsOf(part);
  const fields = busFields(props);
  if (part.kind !== "fields" || !fields.length) return c;
  const used = new Set([...c.parts, ...c.wires].map((item) => item.id));
  function id(s: string) {
    let key = part.id + "_" + s;
    while (used.has(key)) key += "_";
    used.add(key);
    return key;
  }
  const source = c.wires.find((w) => w.to.part === part.id)?.from.part;
  const isolated = c.parts.every((p) => p.id === part.id || p.id === source || p.kind === "probe");
  const split: Part = {
    id: part.id,
    kind: "split",
    x: part.x,
    y: part.y + 1,
    rot: 0,
    props: { bits: props.bits! },
  };
  const additions = [split],
    links: Wire[] = [];
  const outputs = new Map<string, PinRef>();
  const outputRows = new Map<string, number>();
  let bottom = 0;
  for (const f of [...fields].sort((a, b) => a.lo - b.lo)) {
    const bit = (i: number) => ({ part: split.id, pin: "b" + i });
    if (f.bits === 1) {
      outputs.set(f.name, bit(f.lo));
      outputRows.set(f.name, split.y + f.lo);
      continue;
    }
    if (isolated && !c.wires.some((w) => w.from.part === part.id && w.from.pin === f.name))
      continue;
    const row = Math.max(f.lo, bottom);
    const merge: Part = {
      id: id(f.name),
      kind: "merge",
      x: part.x + 12 + (row % 2 === 0 ? 0 : 6),
      y: split.y + row,
      rot: 0,
      props: { bits: f.bits },
      label: isolated ? undefined : f.name,
    };
    additions.push(merge);
    bottom = row + f.bits;
    outputRows.set(f.name, merge.y);
    for (let i = 0; i < f.bits; i++)
      links.push({
        id: id(f.name + "_" + i),
        from: bit(f.lo + i),
        to: { part: merge.id, pin: "b" + i },
      });
    outputs.set(f.name, { part: merge.id, pin: "o" });
  }
  return {
    ...c,
    parts: c.parts.flatMap((p) => {
      if (p.id === part.id) return additions;
      if (!isolated || p.locked || p.kind !== "probe") return [p];
      const w = c.wires.find((w) => w.from.part === part.id && w.to.part === p.id);
      const y = w ? outputRows.get(w.from.pin) : undefined;
      return [y === undefined ? p : { ...p, y }];
    }),
    wires: [
      ...c.wires.map((w) =>
        w.from.part === part.id
          ? { ...w, via: undefined, from: outputs.get(w.from.pin) ?? w.from }
          : w,
      ),
      ...links,
    ],
  };
}
