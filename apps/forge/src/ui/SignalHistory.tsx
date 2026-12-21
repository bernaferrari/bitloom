import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Part } from "../model/types";
import type { EvaluationEvent } from "../sim/explanation";
import { editor, engine, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { signalDisplay } from "../render/signalPresentation";
import { signalValueText } from "../render/signalValueFormat";
import { signalHistoryText } from "./signalHistoryCopy";
import "./signalHistory.css";

const idleSubscription = () => () => {};
const GATES = new Set(["and", "or", "xor", "nand", "nor", "xnor", "not", "buf"]);
const pinName = (event: EvaluationEvent, pin: string, output = false) => {
  if (!GATES.has(event.kind)) return pin;
  if (output && pin === "o") return "Y";
  const input = /^i(\d+)$/.exec(pin);
  return input ? String.fromCharCode(65 + Number(input[1])) : pin;
};

/** A frozen explanation is deliberately distinct from the live signals above it. */
export function SignalHistory({ part, eventId, initialEvents }: { part: Part; eventId?: number; initialEvents?: EvaluationEvent[] }) {
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const [open, setOpen] = useState(eventId !== undefined);
  // A tucked-away explanation does no per-tick searching or array allocation.
  useSyncExternalStore(open ? engine.subscribe : idleSubscription, engine.getVersion);
  const [snapshot, setSnapshot] = useState<EvaluationEvent[]>(() => initialEvents ?? (eventId === undefined ? [] : engine.explanation.explainEvent(eventId)));
  const [index, setIndex] = useState(() => Math.max(0, (initialEvents?.length ?? (eventId === undefined ? 0 : engine.explanation.explainEvent(eventId).length)) - 1));
  const [origin] = useState(() => ({ project: editor.get().project.id, root: engine.root.circuit.id }));
  const heading = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  const text = (key: Parameters<typeof signalHistoryText>[1], vars?: Record<string, string | number>) => signalHistoryText(locale, key, vars);
  const sameOrigin = project.id === origin.project && engine.root.circuit.id === origin.root;
  const key = [...instances, part.id].join("/");
  const latest = open && sameOrigin
    ? eventId === undefined ? engine.explanation.latestWithin(key) : engine.explanation.events.find((event) => event.id === eventId)
    : undefined;
  const event = snapshot[index];
  const resultIndex = snapshot.length - 1;
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || !open || index >= resultIndex) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === resultIndex) setPlaying(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [playing, open, index, resultIndex]);
  const select = (next: number) => { setPlaying(false); focusRequested.current = true; setIndex(next); };
  const freeze = () => {
    if (!latest) return;
    const captured = engine.explanation.explainEvent(latest.id);
    focusRequested.current = true;
    setPlaying(false);
    setSnapshot(captured);
    setIndex(Math.max(0, captured.length - 1));
  };
  useLayoutEffect(() => {
    if (focusRequested.current && event) {
      focusRequested.current = false;
      heading.current?.focus({ preventScroll: true });
    }
  }, [index, snapshot, event]);
  const location = (() => {
    if (!open || !event || !sameOrigin) return null;
    const path = event.key.split("/").slice(0, -1);
    const trail: string[] = [];
    let circuit = project.circuits[origin.root];
    for (const instance of path) {
      if (!circuit) return null;
      trail.push(circuit.id);
      const chip = circuit.parts.find((candidate) => candidate.id === instance && candidate.kind === "chip");
      circuit = project.circuits[String(chip?.props.circuit)];
    }
    return circuit?.id === event.circuit && circuit.parts.some((candidate) => candidate.id === event.part)
      ? { active: circuit.id, trail, instanceTrail: path, selection: [event.part] } : null;
  })();
  return <details className="cs-signal-history" open={open} onToggle={(toggle) => {
    if (toggle.target !== toggle.currentTarget) return;
    const expanded = toggle.currentTarget.open;
    if (!expanded) setPlaying(false);
    setOpen(expanded);
    if (expanded && eventId === undefined && !engine.explanation.enabled) { engine.explanation.start(); engine.notify(); }
  }}>
    <summary>{text("title")}</summary>
    {open && <>
      <p>{text("description")}</p>
      <div className="cs-signal-history-actions">
        <button type="button" className="btn" disabled={!latest} onClick={freeze}>{text(snapshot.length ? "refresh" : "freeze")}</button>
        <button type="button" className="btn ghost" aria-pressed={engine.explanation.enabled} onClick={() => {
          if (engine.explanation.enabled) engine.explanation.stop(); else engine.explanation.start();
          engine.notify();
        }}>{text(engine.explanation.enabled ? "stop" : "record")}</button>
      </div>
      {!latest && !snapshot.length && <p role="status">{text("waiting")}</p>}
      {event && <div className="cs-signal-history-capture" data-captured-evaluation={event.key}>
        <div className="cs-signal-history-caption"><strong>{text("captured")}</strong><span>{index + 1} / {snapshot.length}</span></div>
        {snapshot.length > 1 && <button type="button" className="btn" onClick={() => {
          if (index === resultIndex) setIndex(0);
          setPlaying(!playing);
        }}>{text(playing ? "pause" : "replay")}</button>}
        {snapshot.length > 1 && <label className="cs-signal-history-section">
          {text("scrub")}
          <input type="range" min={0} max={resultIndex} step={1} value={index}
            aria-label={text("scrub")} aria-valuetext={`${index + 1} / ${snapshot.length}: ${event.label}`}
            onChange={event => { setPlaying(false); setIndex(Number(event.target.value)); }} />
        </label>}
        <h5 ref={heading} tabIndex={-1}>{event.label}</h5>
        {event.path && <small>{event.path.join(" › ")}</small>}
        {event.inputs.length > 0 && <>
          <strong className="cs-signal-history-section">{text("inputs")}</strong>
          <ul className="cs-signal-history-inputs">{event.inputs.map((input, n) => {
            const causeIndex = input.cause === undefined ? -1 : snapshot.findIndex((candidate) => candidate.id === input.cause);
            const cause = causeIndex < 0 ? undefined : snapshot[causeIndex];
            const label = pinName(event, input.pin);
            const value = signalValueText(input.v, input.u, input.width, "binary");
            const contents = <><span><strong>{label}</strong>{cause && <small>{cause.label}</small>}</span><code data-tone={signalDisplay(input.v, input.u, input.width).tone}>{value}</code>{cause && <span aria-hidden="true">←</span>}</>;
            return <li key={n}>{cause
              ? <button type="button" className="cs-signal-history-input" title={text("follow", { pin: label })} aria-label={text("follow", { pin: label })} onClick={() => select(causeIndex)}>{contents}</button>
              : <div className="cs-signal-history-input">{contents}</div>}</li>;
          })}</ul>
        </>}
        <div className="cs-signal-history-output" role="group" aria-label={text("result")}>
          <strong className="cs-signal-history-section">{text("result")}</strong>
          {event.outputs.map((output, n) => <div key={n}><strong>{pinName(event, output.pin, true)}</strong><code data-tone={signalDisplay(output.v, output.u, output.width).tone}>{signalValueText(output.before.v, output.before.u, output.width, "binary")} → {signalValueText(output.v, output.u, output.width, "binary")}</code></div>)}
          {event.stored && <span>{text("stored")}</span>}
        </div>
        <small>{text("frozen")}</small>
        <div className="cs-signal-history-actions">
          <button type="button" className="btn" disabled={index === 0} onClick={() => select(index - 1)}>{text("previous")}</button>
          <button type="button" className="btn" disabled={index === resultIndex} onClick={() => select(index + 1)}>{text("next")}</button>
          {index !== resultIndex && <button type="button" className="btn ghost" onClick={() => select(resultIndex)}>{text("back")}</button>}
        </div>
        <button type="button" className="btn ghost" disabled={!location} title={!location ? text("unavailable") : undefined} onClick={() => {
          if (location) { editor.set(location); requestFit(); }
        }}>{text("locate")}</button>
        <details className="cs-signal-history-metadata">
          <summary>{text("details")}</summary>
          <small>{text("tick")} {event.tick} · {text("delta")} {event.delta}</small>
          <p>{text("logical")}</p>
        </details>
      </div>}
      {!event && <small>{text("logical")}</small>}
    </>}
  </details>;
}
