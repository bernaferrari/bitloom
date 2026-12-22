import { useState } from "react";
import { engine, editor, enterChip, exitChip } from "../state/editor";
import { selectLayer } from "../canvas/reveal";
import { busFields } from "../model/datapath";
import { wordText } from "../render/wordSignal";
import { mipsCode } from "../game/mipsCodes";
import type { SimNode } from "../sim/engine";

function locate(node: SimNode) {
  const path: string[] = [];
  for (let ctx = node.ctx; ctx.parent; ctx = ctx.parent) path.unshift(ctx.instanceId!);
  const here = editor.get().instanceTrail;
  let common = 0;
  while (common < path.length && here[common] === path[common]) common++;
  for (let i = common; i < here.length; i++) exitChip();
  for (const id of path.slice(common)) enterChip(id);
  selectLayer(node.part);
}

export function ValueOrigin({ net }: { net: number }) {
  const [expanded, toggle] = useState(false);
  if (net < 0) return null;
  return (
    <details data-origin="" onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>Trace this value</summary>
      {expanded && <Origin net={net} seen={[]} />}
    </details>
  );
}

function Origin({ net, seen }: { net: number; seen: number[] }) {
  const [follow, setFollow] = useState<number | null>(null);
  const node = engine.producer(net);
  if (!node) return null;
  const { part, props, def } = node;
  const pins = def.geom(props).pins;
  const out = pins.filter((p) => p.dir === "out")[node.outs.indexOf(net)]!;
  const inputs = pins.filter((p) => p.dir === "in");
  const code =
    part.kind === "const"
      ? mipsCode(props.mipsField, Number(props.bits), Number(props.value))
      : null;
  const field = part.kind === "fields" ? busFields(props).find((f) => f.name === out.id) : null;
  const idx = inputs.findIndex((p) => p.id === "s"),
    sel = node.ins[idx] ?? -1;
  const chosen = part.kind === "mux" && sel >= 0 && !engine.u[sel] ? engine.v[sel] : undefined;
  const rows = inputs
    .map((pin, i) => ({ pin, net: node.ins[i]! }))
    .filter(({ pin }) => chosen === undefined || !/^d\d+$/.test(pin.id) || pin.id === "d" + chosen);
  const ancestors = [...seen, net];
  function value(n: number) {
    return wordText(
      {
        ...engine.value(n, engine.netWidth[n]!),
        high: engine.high[n],
        highU: engine.highUnknown[n],
        z: engine.z[n],
      },
      engine.netWidth[n]!,
      engine.netWidth[n]! <= 10 ? "dec" : "hex",
    );
  }
  const description =
    code?.description ??
    (field
      ? "Bits " + field.hi + "…" + field.lo + " of the incoming word"
      : chosen !== undefined
        ? "Select " + chosen + " routes D" + chosen
        : part.kind === "reg"
          ? "Stored at the last enabled rising edge. Inputs below are live."
          : def.name);
  return (
    <div data-origin-step="">
      <button type="button" title="Locate driver" onClick={() => locate(node)}>
        <span>
          {part.label || def.name} · {out.label || out.id} ↗
        </span>
        <code>{value(net)}</code>
      </button>
      <small>
        {node.ctx.circuit.name} · {description}
      </small>
      {rows.map(({ pin, net: n }) => {
        const upstream = engine.producer(n);
        return (
          <button
            type="button"
            key={pin.id}
            aria-expanded={follow === n}
            disabled={!upstream || ancestors.includes(n) || seen.length >= 16}
            onClick={() => setFollow(follow === n ? null : n)}
          >
            <span>
              {pin.label || pin.id} ←{" "}
              {upstream?.part.label ||
                upstream?.def.name ||
                (pin.pull === undefined ? "Open" : "Default")}
            </span>
            <code>{n < 0 ? (pin.pull ?? "X") : value(n)}</code>
          </button>
        );
      })}
      {follow !== null && rows.some((r) => r.net === follow) && !ancestors.includes(follow) && (
        <Origin key={follow} net={follow} seen={ancestors} />
      )}
    </div>
  );
}
