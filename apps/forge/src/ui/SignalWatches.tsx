import { useId, useState, useSyncExternalStore } from "react";
import { LIBRARY, partGeom } from "../model/library";
import type { Part } from "../model/types";
import { signalValueText } from "../render/signalValueFormat";
import { wordText } from "../render/wordSignal";
import { WATCH_LIMIT, type SignalWatch } from "../sim/watches";
import { editor, engine, requestFit } from "../state/editor";
import { signalWatches } from "../state/signalWatches";
import { useStore } from "../state/store";
import "./circuitDebug.css";

export function SignalWatchControls({ part }: { part: Part }) {
  useSyncExternalStore(signalWatches.subscribe, signalWatches.getVersion);
  const project = useStore(editor, (state) => state.project);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const locale = useStore(editor, (state) => state.locale);
  const [choice, setChoice] = useState("");
  const id = useId();
  const key = [...instances, part.id].join("/");
  if (!engine.nodeByKey.has(key)) return null;
  const pins = partGeom(part, project).pins;
  const selected = pins.find((pin) => `${pin.dir}:${pin.id}` === choice) || pins.find((pin) => pin.dir === "out") || pins[0];
  if (!selected) return null;
  const watch: SignalWatch = { rootId: engine.root.circuit.id, key, pinId: selected.id, dir: selected.dir, label: `${part.label || LIBRARY[part.kind]?.name || part.kind} · ${selected.label || selected.id}` };
  const pt = locale === "pt";
  const added = signalWatches.has(watch);
  const full = signalWatches.watches.length >= WATCH_LIMIT;
  return <details className="insp-section cs-debug-tools">
    <summary>{pt ? "Acompanhar um sinal" : "Watch a signal"}</summary>
    <label htmlFor={id}>{pt ? "Porta" : "Port"}</label>
    <div className="cs-debug-controls"><select id={id} className="field" value={`${selected.dir}:${selected.id}`} onChange={(event) => setChoice(event.target.value)}>
      {pins.map((pin) => <option key={`${pin.dir}:${pin.id}`} value={`${pin.dir}:${pin.id}`}>{pin.label || pin.id} · {pin.dir === "in" ? pt ? "entrada" : "input" : pt ? "saída" : "output"} · {pin.width} bit{pin.width === 1 ? "" : "s"}</option>)}
    </select><button type="button" className="btn" disabled={added || full} onClick={() => signalWatches.add(watch)}>{added ? pt ? "Acompanhando" : "Watching" : pt ? "Acompanhar" : "Watch"}</button></div>
    <p className="hint">{full ? pt ? `Limite de ${WATCH_LIMIT} sinais. Remova um para adicionar outro.` : `${WATCH_LIMIT}-signal limit. Remove one to add another.` : pt ? "O sinal continua visível ao entrar e sair de chips." : "Keep this exact signal visible while opening and leaving chips."}</p>
  </details>;
}

export function SignalWatchPanel() {
  useSyncExternalStore(signalWatches.subscribe, signalWatches.getVersion);
  const locale = useStore(editor, (state) => state.locale);
  const [capturedSequence, setCapturedSequence] = useState<number | null>(null);
  if (!signalWatches.watches.length) return null;
  const pt = locale === "pt";
  const snapshot = capturedSequence === null ? signalWatches.history.at(-1) : signalWatches.history.find((entry) => entry.sequence === capturedSequence);
  const locate = (watch: SignalWatch) => {
    if (engine.root?.circuit.id !== watch.rootId) return;
    const state = editor.get();
    let circuit = state.project.circuits[watch.rootId];
    const instances = watch.key.split("/").slice(0, -1);
    const trail: string[] = [];
    for (const instance of instances) {
      if (!circuit) return;
      trail.push(circuit.id);
      const part = circuit.parts.find((candidate) => candidate.id === instance && candidate.kind === "chip");
      circuit = state.project.circuits[String(part?.props.circuit)];
    }
    const part = watch.key.split("/").at(-1)!;
    if (!circuit?.parts.some((candidate) => candidate.id === part)) return;
    editor.set({ active: circuit.id, trail, instanceTrail: instances, selection: [part] });
    requestFit();
  };
  return <section className="insp-section cs-debug-watch-panel" aria-label={pt ? "Sinais acompanhados" : "Watched signals"}>
    <div className="cs-debug-heading"><h4>{pt ? "Sinais acompanhados" : "Watched signals"}</h4><span>{capturedSequence === null ? pt ? "Ao vivo" : "Live" : pt ? "Capturado" : "Captured"}</span></div>
    <p className="hint">{pt ? "Observações nos eventos do simulador; não representam tempo físico." : "Observations at simulator updates; these are not physical timing measurements."}</p>
    <ul className="cs-debug-watch-list">{signalWatches.watches.map((watch, index) => {
      const value = snapshot?.values[index];
      const reading = !value?.available ? "—"
        : value.width > 32 || value.z ? wordText(value, value.width)
        : signalValueText(value.v, value.u, value.width, "auto");
      return <li key={`${watch.rootId}:${watch.key}:${watch.dir}:${watch.pinId}`}><button type="button" className="cs-debug-watch-name" onClick={() => locate(watch)} title={watch.key}>{watch.label}<small>{watch.key}</small></button><code>{reading}</code><button type="button" className="icon-btn" aria-label={`${pt ? "Remover" : "Remove"} ${watch.label}`} onClick={() => { signalWatches.remove(index); setCapturedSequence(null); }}>×</button></li>;
    })}</ul>
    <label className="cs-debug-history-label">{pt ? "Observação" : "Observation"}<select className="field" value={capturedSequence ?? "live"} onChange={(event) => setCapturedSequence(event.target.value === "live" ? null : Number(event.target.value))}>
      <option value="live">{pt ? "Ao vivo" : "Live"}</option>
      {[...signalWatches.history].reverse().map((entry) => <option key={entry.sequence} value={entry.sequence}>#{entry.sequence} · tick {entry.tick}{entry.wave ? ` · ${pt ? "passo" : "step"} ${entry.wave}` : ""}</option>)}
    </select></label>
    {capturedSequence !== null && !snapshot && <p className="hint" role="status">{pt ? "A captura saiu do histórico limitado. Volte ao vivo." : "This capture has left the bounded history. Return to Live."}</p>}
    {snapshot?.values.some((value) => !value.available) && <p className="hint">{pt ? "—: o componente ou a porta não está disponível nesta máquina." : "—: this component or port is unavailable in the current machine."}</p>}
    <button type="button" className="btn ghost" onClick={() => { signalWatches.clearHistory(); setCapturedSequence(null); }}>{pt ? "Limpar observações" : "Clear observations"}</button>
  </section>;
}
