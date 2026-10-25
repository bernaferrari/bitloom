import { timelineSamples, timelineStore, snapToEdge } from "./timelineModel";
import { stepCount, timelineText } from "./timelineCopy";
import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LIBRARY, mask } from "../model/library";
import { editor, engine, openCircuit, type BottomTab } from "../state/editor";
import { useStore } from "../state/store";
import { Engine } from "../sim/engine";
import { exportVerilog } from "../export/verilog";
import { formatValue } from "../render/PartBody";
import { I } from "./icons";
import { kmapLayout, literalCount, minimize, toExpression } from "../logic/boolean";
import { useT } from "./useT";
import { editorChromeCopy } from "./editorChromeCopy";
import { signalInspectorText } from "./signalInspectorCopy";
import "./analysisPanel.css";
import { verilogText } from "./verilogCopy";

export function BottomPanel() {
  const t = useT();
  const tab = useStore(editor, (s) => s.bottom);
  const locale = useStore(editor, (s) => s.locale);
  const game = useStore(editor, (s) => !!(s.project.workshop || s.project.levelId));
  const tabs: { id: BottomTab; icon: keyof typeof I }[] = [
    { id: "waves", icon: "waves" },
    { id: "table", icon: "table" },
    { id: "verilog", icon: "code" },
  ];
  // The timeline is as tall as its rows (one per watched signal), never a tall empty sheet.
  const traceRows = useSyncExternalStore(engine.subscribe, () => engine.traces.length);
  const wavesHeight = Math.max(112, Math.min(300, traceRows * 36 + 70));
  if (!tab) return null;
  const close = () => {
    editor.set({ bottom: null });
    document.querySelector<HTMLButtonElement>(".cs-more-trigger, .cs-learning-tools")?.focus();
  };
  return (
    <section className="forge-bottom" aria-label={t(`bottom.${tab}`)}>
      {game ? <div className="bottom-tabs">
        {tabs.map((x) => {
          const Icon = I[x.icon];
          return (
            <button
              key={x.id}
              className={`tab${tab === x.id ? " on" : ""}`}
              onClick={() => editor.set({ bottom: tab === x.id ? null : x.id })}
            >
              <Icon size={14} /> {t(`bottom.${x.id}`)}
            </button>
          );
        })}
        <div className="forge-layout-flex-1" />
          <button className="icon-btn" aria-label={editorChromeCopy(locale, "closeAnalysis")} onClick={close}>
            <I.chevronDown size={15} />
          </button>
      </div> : <div className="cs-analysis-heading">
        <h2 className="cs-analysis-title">{t(`bottom.${tab}`)}</h2>
        <div className="cs-analysis-tabs" role="group" aria-label={editorChromeCopy(locale, "analyze")}>
          {tabs.map((x) => {
            const Icon = I[x.icon];
            return <button key={x.id} type="button" aria-pressed={tab === x.id} onClick={() => editor.set({ bottom: x.id })}><Icon size={15} aria-hidden />{t(`bottom.${x.id}`)}</button>;
          })}
        </div>
        <button type="button" className="icon-btn" aria-label={editorChromeCopy(locale, "closeAnalysis")} onClick={close}><I.x size={17} /></button>
      </div>}
        <div
          className={`bottom-body${tab === "waves" && !game ? " forge-layout-height" : ""}`}
          data-fit-content={tab === "waves" && !game ? "" : undefined}
          style={tab === "waves" && !game ? ({ "--forge-layout-height": layoutLength(wavesHeight) } as CSSProperties) : undefined}
        >
          {tab === "waves" && <Waves />}
          {tab === "table" && <TruthTable />}
          {tab === "verilog" && <Verilog />}
        </div>
    </section>
  );
}

/* ---------- Waveforms ---------- */

function Waves() {
  const t = useT();
  const locale = useStore(editor, state => state.locale);
  const cursors = useStore(timelineStore, state => state);
  const ref = useRef<HTMLCanvasElement>(null);
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [size, setSize] = useState({ w: 600, h: 200 });

  useEffect(() => {
    const el = ref.current!.parentElement!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = ref.current!;
    const dpr = devicePixelRatio;
    c.width = size.w * dpr;
    c.height = size.h * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size.w, size.h);
    const traces = engine.traces;
    const { samples: hist, first } = timelineSamples(engine);
    const css = getComputedStyle(document.documentElement);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const labelW = 112;
    const rowH = Math.max(28, Math.min(40, (size.h - 16) / Math.max(1, traces.length)));
    const step = 14;
    const visible = Math.floor((size.w - labelW - 16) / step);
    const start = Math.max(0, hist.length - visible);
    const bottom = traces.length * rowH + 8;
    ctx.textBaseline = "middle";
    // Quiet rows and a time grid, like the paper of a logic analyser.
    traces.forEach((_, row) => {
      if (row % 2) return;
      ctx.fillStyle = col("--panel-2");
      ctx.globalAlpha = 0.6;
      ctx.fillRect(0, 4 + row * rowH, size.w, rowH);
      ctx.globalAlpha = 1;
    });
    ctx.strokeStyle = col("--line");
    ctx.lineWidth = 1;
    for (let i = 0; i <= visible; i += 2) {
      const x = labelW + i * step + 0.5;
      ctx.globalAlpha = (i + start) % 10 === 0 ? 1 : 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(labelW - 8.5, 4);
    ctx.lineTo(labelW - 8.5, bottom);
    ctx.stroke();
    const high = col("--sig-high");
    const low = col("--pin-out");
    const unknown = col("--sig-x");
    const bus = col("--sig-bus");
    traces.forEach((tr, row) => {
      const y0 = 4 + row * rowH;
      const top = y0 + 7;
      const bot = y0 + rowH - 7;
      const mid = (top + bot) / 2;
      ctx.font = "500 12px Inter, ui-sans-serif, system-ui, sans-serif";
      ctx.fillStyle = tr.kind === "clock" ? col("--accent-2") : LIBRARY[tr.kind]?.boundary === "input" ? col("--text-2") : col("--text");
      ctx.fillText(tr.label.slice(0, 13), 12, mid);
      ctx.font = "500 11px JetBrains Mono, ui-monospace, monospace";
      if (tr.width === 1) {
        for (let i = start; i < hist.length; i++) {
          const s = hist[i]!;
          const x = labelW + (i - start) * step;
          const unk = s.u[row]! !== 0;
          const on = !unk && !!s.v[row];
          const y = unk ? mid : on ? top : bot;
          if (on) {
            ctx.fillStyle = high;
            ctx.globalAlpha = 0.14;
            ctx.fillRect(x, top, step, bot - top);
            ctx.globalAlpha = 1;
          }
          const prev = i > start ? hist[i - 1]! : null;
          if (prev) {
            const prevY = prev.u[row]! !== 0 ? mid : prev.v[row] ? top : bot;
            if (prevY !== y) {
              ctx.strokeStyle = low;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(x, prevY);
              ctx.lineTo(x, y);
              ctx.stroke();
            }
          }
          ctx.strokeStyle = unk ? unknown : on ? high : low;
          ctx.lineWidth = on ? 2.2 : 1.5;
          ctx.setLineDash(unk ? [3, 3] : []);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + step, y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        let segStart = start;
        for (let i = start; i <= hist.length; i++) {
          const changed =
            i === hist.length ||
            hist[i]!.v[row] !== hist[segStart]!.v[row] ||
            hist[i]!.u[row] !== hist[segStart]!.u[row];
          if (!changed) continue;
          if (i > segStart) {
            const x0 = labelW + (segStart - start) * step;
            const x1 = labelW + (i - start) * step;
            const s = hist[segStart]!;
            const tone = s.u[row] ? unknown : bus;
            ctx.beginPath();
            ctx.moveTo(x0, mid);
            ctx.lineTo(x0 + 3, top);
            ctx.lineTo(x1 - 3, top);
            ctx.lineTo(x1, mid);
            ctx.lineTo(x1 - 3, bot);
            ctx.lineTo(x0 + 3, bot);
            ctx.closePath();
            ctx.fillStyle = tone;
            ctx.globalAlpha = 0.1;
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = tone;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            const text = formatValue(s.v[row]!, s.u[row]!, tr.width, "hex");
            if (x1 - x0 > ctx.measureText(text).width + 10) {
              ctx.fillStyle = col("--text");
              ctx.fillText(text, x0 + 6, mid);
            }
          }
          segStart = i;
        }
      }
    });
    // "now" cursor
    if (hist.length) {
      const x = labelW + (hist.length - start) * step;
      ctx.strokeStyle = col("--accent");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 2);
      ctx.lineTo(x + 0.5, bottom);
      ctx.stroke();
    }
    for (const [label, at] of [["A", cursors.a], ["B", cursors.b]] as const) {
      if (at === null) continue;
      const index = at - first;
      if (index < start || index >= hist.length) continue;
      const x = labelW + (index - start) * step + .5;
      ctx.strokeStyle = label === "A" ? col("--accent") : col("--text-2");
      ctx.lineWidth = 1.5; ctx.setLineDash(label === "B" ? [4, 3] : []);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, bottom); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle; ctx.font = "600 10px Inter, sans-serif"; ctx.fillText(label, x + 3, 8);
    }
  }, [version, size, cursors]);

  return (
    <div className="cs-timeline-wrapper">
      <div className="cs-timeline-tools"><label><input type="checkbox" checked={cursors.snap} onChange={event => timelineStore.set({ snap: event.target.checked })} />{timelineText(locale, "snap")}</label><span aria-live="polite">{cursors.a !== null ? `A ${cursors.a}` : ""} {cursors.b !== null ? `B ${cursors.b}` : ""} {cursors.a !== null && cursors.b !== null ? `Δ ${stepCount(locale, cursors.b - cursors.a)}` : ""}</span><button type="button" className="btn" disabled={cursors.a === null && cursors.b === null} onClick={() => timelineStore.set({ a: null, b: null })}>{timelineText(locale, "clear")}</button></div>
      <div className="cs-timeline-plot">
      <canvas
        tabIndex={0}
        aria-label={`${timelineText(locale, "label")}. ${timelineText(locale, "hint")}. ${timelineText(locale, "keys")}`}
        onPointerDown={event => {
          event.currentTarget.focus();
          const { samples, first } = timelineSamples(engine);
          if (!samples.length) return;
          const rect = event.currentTarget.getBoundingClientRect(), visible = Math.floor((size.w - 128) / 14);
          const start = Math.max(0, samples.length - visible);
          let index = Math.max(0, Math.min(samples.length - 1, start + Math.floor((event.clientX - rect.left - 112) / 14)));
          const rowHeight = Math.max(28, Math.min(40, (size.h - 16) / Math.max(1, engine.traces.length)));
          const row = Math.max(0, Math.min(engine.traces.length - 1, Math.floor((event.clientY - rect.top - 4) / rowHeight)));
          if (cursors.snap) index = snapToEdge(samples, row, index);
          timelineStore.set(event.shiftKey ? { b: first + index } : { a: first + index });
        }}
        onKeyDown={event => {
          if (!["ArrowLeft", "ArrowRight", "Escape"].includes(event.key)) return;
          event.preventDefault(); event.stopPropagation();
          if (event.key === "Escape") { timelineStore.set({ a: null, b: null }); return; }
          const { samples, first } = timelineSamples(engine);
          if (!samples.length) return;
          const current = (event.shiftKey ? cursors.b : cursors.a) ?? first + samples.length - 1;
          const at = Math.max(first, Math.min(first + samples.length - 1, current + (event.key === "ArrowLeft" ? -1 : 1)));
          timelineStore.set(event.shiftKey ? { b: at } : { a: at });
        }}
        ref={ref}
        className={`waves${size.w != null ? " forge-layout-width" : ""}${size.h != null ? " forge-layout-height" : ""}`}
        style={
          {
            "--forge-layout-width": layoutLength(size.w),
            "--forge-layout-height": layoutLength(size.h),
          } as CSSProperties
        }
      />
      </div>
      {!engine.traces.length && (
        <div className="empty forge-layout-transform-translate-50-50">
          <p>{t("bottom.noTraces")}</p>
        </div>
      )}
    </div>
  );
}

/* ---------- Truth table ---------- */

function TruthTable() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const circuit = project.circuits[active]!;

  const data = useMemo(() => {
    const sorted = [...circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
    const inputs = sorted.filter(
      (p) => p.kind === "switch" || p.kind === "number" || p.kind === "button",
    );
    const outputs = sorted.filter(
      (p) => LIBRARY[p.kind]?.boundary === "output" || p.kind === "hex",
    );
    const widthOf = (p: (typeof sorted)[number]) =>
      Number(
        p.props.bits ?? (p.kind === "number" || p.kind === "probe" ? 4 : p.kind === "hex" ? 4 : 1),
      );
    const totalBits = inputs.reduce((s, p) => s + (p.kind === "number" ? widthOf(p) : 1), 0);
    if (!inputs.length || !outputs.length) return { error: "bottom.noInputs" as const };
    if (totalBits > 10) return { error: "bottom.tooMany" as const };
    const e = new Engine();
    e.compile(project, active);
    const rows: { ins: number[]; outs: { v: number; u: number; w: number }[] }[] = [];
    const sequential = e.nodes.some((n) => n.def.category === "memory") || e.stats().loops;
    for (let n = 0; n < 1 << totalBits; n++) {
      let shift = totalBits;
      const ins: number[] = [];
      for (const p of inputs) {
        const w = p.kind === "number" ? widthOf(p) : 1;
        shift -= w;
        const v = (n >> shift) & mask(w);
        ins.push(v);
        e.setInput(p.id, v);
      }
      const outs = outputs.map((p) => {
        const w = widthOf(p);
        const { v, u } = e.value(e.netAt(p.id, "i", "in"), w);
        return { v, u, w };
      });
      rows.push({ ins, outs });
    }
    return { inputs, outputs, rows, sequential };
  }, [project, active, circuit]);

  if ("error" in data)
    return (
      <div className="empty forge-layout-transform-translate-50-50">
        <p>{t(data.error!)}</p>
      </div>
    );
  const readOnly = data.inputs.some((part) => engine.inputIsDriven(part.id));
  const live = data.inputs.map((part) => engine.value(engine.netAt(part.id, "o", "out"), part.kind === "number" ? Number(part.props.bits ?? 4) : 1));
  const name = (p: (typeof data.inputs)[number]) => p.label || LIBRARY[p.kind]?.name || "";
  // Variable names, one per input bit, most significant first (matches row order).
  const varNames: string[] = [];
  for (const p of data.inputs) {
    const w = p.kind === "number" ? Number(p.props.bits ?? 4) : 1;
    const base = name(p).replace(/\s+/g, "");
    if (w === 1) varNames.push(base);
    else for (let k = w - 1; k >= 0; k--) varNames.push(`${base}${k}`);
  }
  const nv = varNames.length;
  const algebra =
    !data.sequential && nv >= 1 && nv <= 6
      ? data.outputs
          .map((p, oi) => ({ p, oi }))
          .filter(({ oi }) => data.rows[0]!.outs[oi]!.w === 1)
          .map(({ p, oi }) => {
            const ones: number[] = [];
            const dc: number[] = [];
            data.rows.forEach((r, i) => {
              const o = r.outs[oi]!;
              if (o.u) dc.push(i);
              else if (o.v) ones.push(i);
            });
            const imps = minimize(nv, ones, dc);
            return {
              label: name(p),
              expr: toExpression(nv, imps, varNames),
              ones: new Set(ones),
              dc: new Set(dc),
              lits: literalCount(imps, nv),
              terms: imps.length,
            };
          })
      : [];
  return (
    <div className="forge-layout-position-absolute forge-layout-inset-0 forge-layout-display-flex">
      <div className="scroll forge-layout-flex-1 forge-layout-min-width-0">
        {data.sequential && (
          <p className="hint forge-layout-padding-6px-12px forge-layout-margin-0">
            {t("bottom.sequential")}
          </p>
        )}
        {readOnly && <p className="hint forge-layout-padding-6px-12px forge-layout-margin-0">{signalInspectorText(locale, "drivenByParent")}</p>}
        <table className="truth" data-read-only={readOnly || undefined}>
          <thead>
            <tr>
              {data.inputs.map((p) => (
                <th key={p.id}>{name(p)}</th>
              ))}
              {data.outputs.map((p, i) => (
                <th key={p.id} className={`out${i === 0 ? " sep" : ""}`}>
                  {name(p)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r, i) => {
              const isLive = r.ins.every((v, k) => live[k]!.u === 0 && v === live[k]!.v);
              return (
                <tr
                  key={i}
                  className={isLive ? "live" : ""}
                  onClick={readOnly ? undefined : () => data.inputs.forEach((p, k) => engine.setInput(p.id, r.ins[k]!))}
                  title={readOnly ? undefined : "Click to apply these inputs"}
                >
                  {r.ins.map((v, k) => (
                    <td key={k} className={v ? "v1" : ""}>
                      {v}
                    </td>
                  ))}
                  {r.outs.map((o, k) => (
                    <td
                      key={k}
                      className={`out${o.v && !o.u ? " v1" : ""}${k === 0 ? " sep" : ""}`}
                    >
                      {formatValue(o.v, o.u, o.w, o.w > 4 ? "hex" : "dec")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {algebra.length > 0 && (
        <div className="algebra scroll">
          {algebra.map((a) => (
            <div key={a.label} className="">
              <div className="alg-expr">
                <b>{a.label}</b> = <span>{a.expr}</span>
              </div>
              <div className="alg-meta">
                {t("bottom.terms", { n: a.terms })} · {t("bottom.literals", { n: a.lits })}
              </div>
              {nv >= 2 && nv <= 4 && <KMap n={nv} names={varNames} ones={a.ones} dc={a.dc} />}
            </div>
          ))}
          <p className="hint forge-layout-margin-0">{t("bottom.algebraHint")}</p>
        </div>
      )}
    </div>
  );
}

function KMap({
  n,
  names,
  ones,
  dc,
}: {
  n: number;
  names: string[];
  ones: Set<number>;
  dc: Set<number>;
}) {
  const { rowVars, colVars, rows, cols } = kmapLayout(n);
  const bits = (v: number, k: number) => (k === 0 ? "" : v.toString(2).padStart(k, "0"));
  return (
    <table className="kmap">
      <thead>
        <tr>
          <th className="corner">
            {names.slice(0, rowVars).join("")}\{names.slice(rowVars).join("")}
          </th>
          {cols.map((c) => (
            <th key={c}>{bits(c, colVars)}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r}>
            <th>{bits(r, rowVars) || "·"}</th>
            {cols.map((c) => {
              const m = (r << colVars) | c;
              return (
                <td key={c} className={ones.has(m) ? "one" : dc.has(m) ? "dc" : ""}>
                  {ones.has(m) ? 1 : dc.has(m) ? "X" : 0}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Verilog ---------- */

function highlight(src: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return src
    .split("\n")
    .map((line) => {
      const c = line.indexOf("//");
      const code = c >= 0 ? line.slice(0, c) : line;
      const comment = c >= 0 ? `<span class="cm">${esc(line.slice(c))}</span>` : "";
      return (
        esc(code)
          .replace(
            /\b(module|endmodule|input|output|wire|reg|assign|always|posedge|if|else|case|endcase|default)\b/g,
            '<span class="kw">$1</span>',
          )
          .replace(/\b(\d+'[bdh][0-9a-fA-Fx]+|\d+)\b/g, '<span class="num">$1</span>') + comment
      );
    })
    .join("\n");
}

function Verilog() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const result = useMemo(() => exportVerilog(project, active), [project, active]);
  const blocked = result.source === null;
  return (
    <div className="scroll forge-layout-position-absolute forge-layout-inset-0">
      <section className="insp-section" aria-label={verilogText(locale, "coverage")}>
        <p className="hint" role="status">{blocked
          ? verilogText(locale, "resolve")
          : verilogText(locale, "covered", { done: result.coverage.supportedComponents, all: result.coverage.components, circuits: result.coverage.circuits })}</p>
        {result.diagnostics.length > 0 && <details open={blocked}>
          <summary>{verilogText(locale, blocked ? "unavailable" : "notes")} ({result.diagnostics.length})</summary>
          <ul>{result.diagnostics.map((diagnostic, index) => <li key={`${diagnostic.code}:${diagnostic.circuitId}:${diagnostic.partId || diagnostic.wireId || index}`}>
            <p>{diagnostic.message}</p>
            {project.circuits[diagnostic.circuitId] && (diagnostic.partId || diagnostic.wireId) && <button type="button" className="btn sm" onClick={() => {
              openCircuit(diagnostic.circuitId);
              editor.set({ selection: [diagnostic.partId || diagnostic.wireId!] });
            }}>{verilogText(locale, "inspect")} {project.circuits[diagnostic.circuitId]!.parts.find((part) => part.id === diagnostic.partId)?.label || diagnostic.partId || diagnostic.wireId}</button>}
          </li>)}</ul>
        </details>}
      <button
        type="button"
        className="btn sm"
        disabled={blocked}
        onClick={async () => {
          if (result.source === null) return;
          try {
            await navigator.clipboard.writeText(result.source);
            setCopied(true);
            setCopyFailed(false);
            setTimeout(() => setCopied(false), 1200);
          } catch {
            setCopyFailed(true);
          }
        }}
      >
        {copied ? <I.check size={13} /> : <I.copy size={13} />}{" "}
        {copied ? t("bottom.copied") : t("bottom.copy")}
      </button>
      {copyFailed && <p className="hint" role="status">{verilogText(locale, "copyFailed")}</p>}
      </section>
      {result.source !== null && <pre className="code" dangerouslySetInnerHTML={{ __html: highlight(result.source) }} />}
    </div>
  );
}
