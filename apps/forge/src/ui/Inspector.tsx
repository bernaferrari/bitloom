import { useEffect, useState, useSyncExternalStore } from "react";
import { CATEGORY_ORDER, LIBRARY, chipBoundary, mask, partName, propsOf, type PropSpec } from "../model/library";
import { partBounds } from "../model/geometry";
import type { Part } from "../model/types";
import {
  CHIP_COLORS,
  activeCircuit,
  changeKind,
  commit,
  deleteChipDefinition,
  deleteSelection,
  editor,
  engine,
  enterChip,
  exitChip,
  rotateSelection,
  setLabel,
  setProp,
  toast,
  updateChipMeta,
} from "../state/editor";
import { useStore } from "../state/store";
import { levelById } from "../game/levels";
import { I } from "./icons";
import { PartPreview, useAvailable } from "./PartPreview";
import { usePartText, useT } from "./useT";
import { openChipDialog } from "./Overlays";

const LED_COLORS = ["#34f5a0", "#ff5a5f", "#ffb547", "#60a5fa", "#a78bfa", "#f472b6", "#e7f56a", "#ffffff"];

export function Inspector() {
  const selection = useStore(editor, (s) => s.selection);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const circuit = project.circuits[active]!;
  const parts = circuit.parts.filter((p) => selection.includes(p.id));
  const wire = selection.length === 1 ? circuit.wires.find((w) => w.id === selection[0]) : undefined;

  return (
    <aside className="right-panel scroll">
      {parts.length === 1 ? (
        <PartInspector part={parts[0]!} key={parts[0]!.id} />
      ) : parts.length > 1 ? (
        <MultiInspector parts={parts} />
      ) : wire ? (
        <WireInspector id={wire.id} />
      ) : (
        <CircuitInspector />
      )}
    </aside>
  );
}

function useStats() {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  // engine compiles synchronously on every document change
  void project;
  void active;
  return engine.stats();
}

function CircuitInspector() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const trail = useStore(editor, (s) => s.trail);
  const circuit = project.circuits[active]!;
  const stats = useStats();
  const showCritical = useStore(editor, (s) => s.showCritical);
  const level = levelById(project.levelId);
  const isChip = !!circuit.isChip;
  const { inputs, outputs } = chipBoundary(circuit);

  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">{isChip ? <span className="chip-dot" style={{ background: circuit.color, width: 14, height: 14 }} /> : <I.layers size={18} />}</div>
        <div>
          <h3>{isChip ? circuit.name : project.name}</h3>
          <p>{isChip ? "Chip definition" : t("inspector.circuit")}</p>
        </div>
      </div>

      <div className="insp-section">
        <span className="label">{t("inspector.stats")}</span>
        <div className="stats">
          <div className="stat">
            <b>{stats.gates}</b>
            <span>{t("inspector.gates")}</span>
          </div>
          <div className="stat">
            <b>{stats.transistors.toLocaleString()}</b>
            <span>{t("inspector.transistors")}</span>
          </div>
          <button className={`stat toggle${showCritical ? " on" : ""}`} onClick={() => editor.set({ showCritical: !showCritical })} title={t("inspector.showPath")}>
            <b>{stats.critical}</b>
            <span>
              {t("inspector.depth")} {showCritical ? "●" : "○"}
            </span>
          </button>
          <div className="stat">
            <b>{circuit.parts.length}</b>
            <span>{t("inspector.parts")}</span>
          </div>
        </div>
        {stats.loops && <span className="hint">↻ {t("inspector.loops")}</span>}
      </div>

      {isChip && (
        <>
          <div className="insp-section">
            <div className="row">
              <span>{t("inspector.name")}</span>
              <TextField value={circuit.name} onCommit={(v) => updateChipMeta(circuit.id, { name: v || circuit.name })} />
            </div>
            <div className="row">
              <span>Glyph</span>
              <TextField value={circuit.glyph ?? ""} onCommit={(v) => updateChipMeta(circuit.id, { glyph: v.slice(0, 6) })} />
            </div>
            <div className="row">
              <span>{t("inspector.color")}</span>
              <div className="swatches">
                {CHIP_COLORS.map((c) => (
                  <button key={c} className={`swatch${circuit.color === c ? " on" : ""}`} style={{ background: c }} onClick={() => updateChipMeta(circuit.id, { color: c })} />
                ))}
              </div>
            </div>
          </div>
          <div className="insp-section">
            <span className="label">{t("inspector.pins")}</span>
            <div className="pinlist">
              {inputs.map((p) => (
                <div key={p.partId}>
                  <span>→ {p.label}</span>
                  <code>{p.width > 1 ? `${p.width} bits` : "1 bit"}</code>
                </div>
              ))}
              {outputs.map((p) => (
                <div key={p.partId}>
                  <span>{p.label} →</span>
                  <code>{p.width > 1 ? `${p.width} bits` : "1 bit"}</code>
                </div>
              ))}
            </div>
            <p className="hint">{t("inspector.chipHint")}</p>
          </div>
          <div className="actions">
            {trail.length > 0 && (
              <button className="btn" onClick={exitChip}>
                <I.arrowLeft size={14} /> Back
              </button>
            )}
            {!level && (
              <button
                className="btn danger"
                onClick={() => {
                  const id = circuit.id;
                  exitChip();
                  if (!deleteChipDefinition(id)) toast(t("toast.chipInUse"), "warn");
                }}
              >
                <I.trash size={14} />
              </button>
            )}
          </div>
        </>
      )}

      {!isChip && !level && (
        <div className="insp-section">
          <button className="btn" onClick={() => openChipDialog("save")}>
            <I.chip size={14} /> {t("inspector.saveAsChip")}
          </button>
          <p className="hint">{t("inspector.chipHint")}</p>
        </div>
      )}
      <p className="hint">{t("inspector.empty")}</p>
    </div>
  );
}

function PartInspector({ part }: { part: Part }) {
  const t = useT();
  const pt = usePartText();
  const project = useStore(editor, (s) => s.project);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const def = LIBRARY[part.kind];
  const chip = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
  const props = propsOf(part);
  const name = part.kind === "chip" ? partName(part, project) : pt.name(part.kind, def?.name ?? part.kind);
  const blurb = chip ? `${chipBoundary(chip).inputs.length} in · ${chipBoundary(chip).outputs.length} out` : def ? pt.blurb(part.kind, def.blurb) : "";
  const isInput = part.kind === "switch" || part.kind === "number";
  const bits = Number(props.bits ?? 1);

  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          <PartPreview kind={part.kind} chip={chip} className="glyph-svg" />
        </div>
        <div>
          <h3>{name}</h3>
          <p>{blurb}</p>
        </div>
      </div>

      <div className="insp-section">
        {!part.locked && part.kind !== "chip" && <KindField part={part} />}
        <div className="row">
          <span>{t("inspector.label")}</span>
          <TextField value={part.label ?? ""} onCommit={(v) => setLabel(part.id, v)} placeholder="—" />
        </div>
        {!part.locked &&
          def?.props.map((spec) => <PropField key={spec.key} spec={spec} part={part} value={props[spec.key]} />)}
      </div>

      <PartTruth part={part} />

      {isInput && (
        <div className="insp-section">
          <span className="label">{t("inspector.value")}</span>
          {part.kind === "number" ? <BitsEditor id={part.id} bits={bits} /> : <BitsEditor id={part.id} bits={1} />}
        </div>
      )}

      {chip && (
        <div className="insp-section">
          <button className="btn" onClick={() => enterChip(part.id)}>
            <I.chip size={14} /> {t("inspector.openChip")} <kbd>↵</kbd>
          </button>
        </div>
      )}

      {!part.locked && (
        <div className="actions">
          <button className="btn" onClick={() => rotateSelection(1)}>
            <I.rotate size={14} /> {t("inspector.rotate")} <kbd>R</kbd>
          </button>
          <button className="btn danger" onClick={deleteSelection}>
            <I.trash size={14} />
          </button>
        </div>
      )}
      {part.locked && <p className="hint">🔒 {t("toast.locked")}</p>}
    </div>
  );
}

/** Sources have no inputs, displays have no outputs, everything else is logic. */
function roleOf(kind: string): "source" | "sink" | "logic" {
  const def = LIBRARY[kind];
  if (!def) return "logic";
  const pins = def.geom(def.defaults).pins;
  if (!pins.some((x) => x.dir === "in")) return "source";
  if (!pins.some((x) => x.dir === "out")) return "sink";
  return "logic";
}

/** Change the part's type in place: position and still-matching wires are kept (see changeKind). */
function KindField({ part }: { part: Part }) {
  const t = useT();
  const pt = usePartText();
  const available = useAvailable();
  const groups = new Map<string, string[]>();
  const role = roleOf(part.kind);
  for (const a of available) {
    // only offer parts that play the same role: a light can become a display, not a switch
    if (a.chip || !LIBRARY[a.kind] || roleOf(a.kind) !== role) continue;
    const cat = LIBRARY[a.kind]!.category;
    groups.set(cat, [...(groups.get(cat) ?? []), a.kind]);
  }
  if (!available.some((a) => a.kind === part.kind)) groups.set(LIBRARY[part.kind]?.category ?? "io", [part.kind, ...(groups.get(LIBRARY[part.kind]?.category ?? "io") ?? [])]);
  return (
    <div className="row">
      <span>{t("inspector.type")}</span>
      <select className="field ix-kind" value={part.kind} onChange={(e) => changeKind(part.id, e.target.value)} aria-label={t("inspector.type")}>
        {CATEGORY_ORDER.filter((c) => groups.has(c)).map((c) => (
          <optgroup key={c} label={t(`cat.${c}`)}>
            {groups.get(c)!.map((k) => (
              <option key={k} value={k}>
                {pt.name(k, LIBRARY[k]?.name ?? k)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

function BitsEditor({ id, bits }: { id: string; bits: number }) {
  const v = engine.getInput(id);
  const [text, setText] = useState(String(v));
  useEffect(() => setText(String(v)), [v]);
  return (
    <>
      <div className="bits-editor">
        {Array.from({ length: bits }, (_, i) => bits - 1 - i).map((b) => (
          <button key={b} className={(v >> b) & 1 ? "on" : ""} onClick={() => engine.setInput(id, (v ^ (1 << b)) >>> 0)} title={`bit ${b}`}>
            {(v >> b) & 1}
          </button>
        ))}
      </div>
      {bits > 1 && (
        <div className="row">
          <span>Dec / 0x hex</span>
          <input
            className="field"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            onBlur={() => {
              const n = text.trim().toLowerCase().startsWith("0x") ? parseInt(text, 16) : parseInt(text, 10);
              if (!Number.isNaN(n)) engine.setInput(id, (n & mask(bits)) >>> 0);
            }}
          />
        </div>
      )}
    </>
  );
}

function PropField({ spec, part, value }: { spec: PropSpec; part: Part; value: unknown }) {
  if (spec.type === "int") {
    const v = Number(value ?? spec.min);
    const set = (n: number) => setProp(part.id, spec.key, Math.min(spec.max, Math.max(spec.min, n)));
    return (
      <div className="row">
        <span>{spec.label}</span>
        <div className="stepper">
          <button onClick={() => set(v - 1)}>−</button>
          <input
            value={v}
            onChange={(e) => {
              const n = parseInt(e.target.value, 10);
              if (!Number.isNaN(n)) set(n);
            }}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <button onClick={() => set(v + 1)}>+</button>
        </div>
      </div>
    );
  }
  if (spec.type === "select") {
    return (
      <div className="row">
        <span>{spec.label}</span>
        <div className="seg" style={{ flexWrap: "wrap" }}>
          {spec.options.map((o) => (
            <button key={o.value} className={value === o.value ? "on" : ""} onClick={() => setProp(part.id, spec.key, o.value)}>
              {o.label.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (spec.type === "color") {
    return (
      <div className="row">
        <span>{spec.label}</span>
        <div className="swatches">
          {LED_COLORS.map((c) => (
            <button key={c} className={`swatch${value === c ? " on" : ""}`} style={{ background: c }} onClick={() => setProp(part.id, spec.key, c)} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="insp-section">
      <span className="row">
        <span>{spec.label}</span>
      </span>
      <TextArea value={String(value ?? "")} onCommit={(v) => setProp(part.id, spec.key, v)} />
    </div>
  );
}

function TextField({ value, onCommit, placeholder }: { value: string; onCommit: (v: string) => void; placeholder?: string }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <input
      className="field"
      value={v}
      placeholder={placeholder}
      onChange={(e) => setV(e.target.value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setV(value);
          (e.target as HTMLInputElement).blur();
        }
      }}
      onBlur={() => v !== value && onCommit(v.trim())}
    />
  );
}

function TextArea({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return <textarea className="field" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.stopPropagation()} onBlur={() => v !== value && onCommit(v)} />;
}

function MultiInspector({ parts }: { parts: Part[] }) {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const level = levelById(project.levelId);
  const movable = parts.filter((p) => !p.locked);
  const align = (mode: "left" | "centerX" | "top" | "centerY" | "distH" | "distV") => {
    const b = new Map(movable.map((p) => [p.id, partBounds(p, project)]));
    const all = [...b.values()];
    const minX = Math.min(...all.map((x) => x.x));
    const maxX = Math.max(...all.map((x) => x.x + x.w));
    const minY = Math.min(...all.map((x) => x.y));
    const maxY = Math.max(...all.map((x) => x.y + x.h));
    const pos = new Map<string, { x: number; y: number }>();
    if (mode === "distH" || mode === "distV") {
      const key = mode === "distH" ? "x" : "y";
      const sorted = [...movable].sort((a, c) => a[key] - c[key]);
      const total = sorted.reduce((s, p) => s + (key === "x" ? b.get(p.id)!.w : b.get(p.id)!.h), 0);
      const span = key === "x" ? maxX - minX : maxY - minY;
      const gap = sorted.length > 1 ? (span - total) / (sorted.length - 1) : 0;
      let cur = key === "x" ? minX : minY;
      for (const p of sorted) {
        pos.set(p.id, key === "x" ? { x: Math.round(cur), y: p.y } : { x: p.x, y: Math.round(cur) });
        cur += (key === "x" ? b.get(p.id)!.w : b.get(p.id)!.h) + gap;
      }
    } else {
      for (const p of movable) {
        const bb = b.get(p.id)!;
        if (mode === "left") pos.set(p.id, { x: minX, y: p.y });
        if (mode === "centerX") pos.set(p.id, { x: Math.round((minX + maxX) / 2 - bb.w / 2), y: p.y });
        if (mode === "top") pos.set(p.id, { x: p.x, y: minY });
        if (mode === "centerY") pos.set(p.id, { x: p.x, y: Math.round((minY + maxY) / 2 - bb.h / 2) });
      }
    }
    commit((c) => ({ ...c, parts: c.parts.map((p) => (pos.has(p.id) ? { ...p, ...pos.get(p.id)! } : p)) }));
  };

  const counts = new Map<string, number>();
  for (const p of parts) counts.set(p.kind, (counts.get(p.kind) ?? 0) + 1);
  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          <I.select size={18} />
        </div>
        <div>
          <h3>{t("inspector.selected", { n: parts.length })}</h3>
          <p>{[...counts].map(([k, n]) => `${n}× ${LIBRARY[k]?.name ?? "chip"}`).join(", ")}</p>
        </div>
      </div>
      {movable.length > 1 && (
        <div className="insp-section">
          <span className="label">Align</span>
          <div className="align-row">
            <button className="icon-btn" title="Align left" onClick={() => align("left")}>
              <I.alignLeft />
            </button>
            <button className="icon-btn" title="Align centres" onClick={() => align("centerX")}>
              <I.alignCenterV />
            </button>
            <button className="icon-btn" title="Align top" onClick={() => align("top")}>
              <I.alignTop />
            </button>
            <button className="icon-btn" title="Align middles" onClick={() => align("centerY")}>
              <I.alignMiddle />
            </button>
            <button className="icon-btn" title="Distribute horizontally" onClick={() => align("distH")}>
              <I.distributeH />
            </button>
            <button className="icon-btn" title="Distribute vertically" onClick={() => align("distV")}>
              <I.distributeV />
            </button>
          </div>
        </div>
      )}
      {!level?.id || level.allowed.length > 0 ? (
        <div className="insp-section">
          <button className="btn primary" onClick={() => openChipDialog("selection")} disabled={!movable.length}>
            <I.chip size={14} /> {t("inspector.makeChip")} <kbd>⌘G</kbd>
          </button>
          <p className="hint">Wires that cross the selection become the chip's pins.</p>
        </div>
      ) : null}
      <div className="actions">
        <button className="btn" onClick={() => rotateSelection(1)}>
          <I.rotate size={14} /> {t("inspector.rotate")}
        </button>
        <button className="btn danger" onClick={deleteSelection}>
          <I.trash size={14} /> {t("inspector.delete")}
        </button>
      </div>
    </div>
  );
}

function WireInspector({ id }: { id: string }) {
  const project = useStore(editor, (s) => s.project);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const c = activeCircuit();
  const w = c.wires.find((x) => x.id === id);
  if (!w) return null;
  const from = c.parts.find((p) => p.id === w.from.part);
  const to = c.parts.find((p) => p.id === w.to.part);
  const name = (p?: Part) => (p ? p.label || partName(p, project) : "?");
  return (
    <div className="insp">
      <div className="insp-head">
        <div className="glyph">
          <I.wire size={18} />
        </div>
        <div>
          <h3>Wire</h3>
          <p>
            {name(from)}.{w.from.pin} → {name(to)}.{w.to.pin}
          </p>
        </div>
      </div>
      <div className="actions">
        <button className="btn danger" onClick={deleteSelection}>
          <I.trash size={14} /> Delete
        </button>
      </div>
    </div>
  );
}

/** For small combinational parts, show exactly what they do — with the current row lit up. */
function PartTruth({ part }: { part: Part }) {
  const t = useT();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const def = LIBRARY[part.kind];
  if (!def?.evaluate || def.initState || def.boundary || part.kind === "clock" || part.kind === "const") return null;
  const props = propsOf(part);
  const g = def.geom(props);
  const ins = g.pins.filter((p) => p.dir === "in");
  const outs = g.pins.filter((p) => p.dir === "out");
  const total = ins.reduce((s2, p) => s2 + p.width, 0);
  if (!ins.length || total > 4 || ins.some((p) => p.width > 2) || outs.some((p) => p.width > 4)) return null;
  const live = ins.map((p) => engine.value(engine.netAt(part.id, p.id, "in"), p.width));
  const liveRow = live.every((v) => !v.u) ? live.reduce((acc, v, i) => (acc << ins[i]!.width) | v.v, 0) : -1;
  const rows: { ins: number[]; outs: number[] }[] = [];
  for (let n = 0; n < 1 << total; n++) {
    let shift = total;
    const iv = ins.map((p) => {
      shift -= p.width;
      return (n >> shift) & ((1 << p.width) - 1);
    });
    const io = { iv, iu: iv.map(() => 0), ov: [] as number[], ou: [] as number[] };
    def.evaluate(io, props, {});
    rows.push({ ins: iv, outs: outs.map((_, k) => io.ov[k] ?? 0) });
  }
  const label = (p: { label?: string; id: string }, i: number, list: unknown[]) => p.label ?? (list.length === 1 ? (p.id === "o" ? "out" : "in") : String.fromCharCode(65 + i));
  return (
    <div className="insp-section">
      <span className="label">{t("inspector.whatItDoes")}</span>
      <table className="mini-truth">
        <thead>
          <tr>
            {ins.map((p, i) => (
              <th key={p.id}>{label(p, i, ins)}</th>
            ))}
            {outs.map((p, i) => (
              <th key={p.id} className="out">
                {outs.length === 1 ? "out" : label(p, i, outs)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === liveRow ? "live" : ""}>
              {r.ins.map((v, k) => (
                <td key={k} className={v ? "v1" : ""}>
                  {v}
                </td>
              ))}
              {r.outs.map((v, k) => (
                <td key={k} className={`out${v ? " v1" : ""}`}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
