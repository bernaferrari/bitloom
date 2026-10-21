import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { partGeom } from "../model/library";
import type { Part } from "../model/types";
import type { EvaluationEvent } from "../sim/explanation";
import { RGB } from "../render/PartBody";
import { signalValueText } from "../render/signalValueFormat";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { SignalHistory } from "./SignalHistory";
import { pixelInspectorText } from "./pixelInspectorCopy";
import "./pixelInspector.css";

/** Inspect display memory without confusing current signals with the inputs that wrote it. */
export function PixelInspector({ part }: { part: Part }) {
  const projectId = useStore(editor, (state) => state.project.id);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const active = useStore(editor, (state) => state.active);
  return part.kind === "screen" ? <ScreenPixels key={`${projectId}:${active}:${engine.root.circuit.id}:${instances.join("/")}:${part.id}`} part={part} /> : null;
}

function ScreenPixels({ part }: { part: Part }) {
  const project = useStore(editor, (state) => state.project);
  const locale = useStore(editor, (state) => state.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const [capturedWrite, setCapturedWrite] = useState<EvaluationEvent | null>(null);
  const [capturedEvents, setCapturedEvents] = useState<EvaluationEvent[]>([]);
  const [armed, setArmed] = useState<{ project: string; root: string; key: string; index: number; after: number; ownsRecording: boolean } | null>(null);
  const armedRef = useRef(armed);
  armedRef.current = armed;
  const coordinateId = useId();
  const t = (key: Parameters<typeof pixelInspectorText>[1]) => pixelInspectorText(locale, key);
  const node = engine.nodeAt(part.id), fb = node?.state.fb;
  const size = fb ? Math.sqrt(fb.length) : 1;
  const index = Math.min(selected, (fb?.length ?? 1) - 1);
  const x = index % size, y = Math.floor(index / size);
  const known = !!node?.state.fbWritten?.[index], touched = !!node?.state.fbTouched?.[index];
  const latest = [...engine.explanation.events].reverse().find((event) => event.key === node?.key && event.pixel?.index === index);
  const pins = partGeom(part, project).pins.filter((pin) => pin.dir === "in" && ["x", "y", "c"].includes(pin.id));
  useEffect(() => () => {
    if (armedRef.current?.ownsRecording) engine.explanation.stop();
  }, []);
  useEffect(() => {
    if (!armed) return;
    const unsubscribe = engine.subscribe(() => {
      if (armedRef.current !== armed) return;
      if (editor.get().project.id !== armed.project || engine.root.circuit.id !== armed.root) {
        if (armed.ownsRecording) engine.explanation.stop();
        armedRef.current = null;
        setArmed(null);
        return;
      }
      const write = [...engine.explanation.events].reverse().find((event) => event.id > armed.after && event.key === armed.key && event.pixel?.index === armed.index);
      if (!write) return;
      // Capture synchronously: a fast clock may otherwise evict this write before React renders.
      const captured = engine.explanation.explainEvent(write.id);
      if (armed.ownsRecording) engine.explanation.stop();
      armedRef.current = null;
      setArmed(null);
      setCapturedWrite(write);
      setCapturedEvents(captured);
      editor.set({ running: false });
    });
    return () => { unsubscribe(); };
  }, [armed]);
  const cancel = () => {
    if (armed?.ownsRecording) engine.explanation.stop();
    armedRef.current = null;
    setArmed(null);
  };
  const select = (next: number) => {
    cancel();
    setSelected(Math.max(0, Math.min((fb?.length ?? 1) - 1, next)));
    setCapturedWrite(null);
    setCapturedEvents([]);
  };
  const paths = Array.from({ length: part.props.color === "mono" ? 2 : 8 }, () => "");
  if (open && fb) for (let i = 0; i < fb.length; i++) {
    const color = fb[i]! % paths.length;
    paths[color] += `M${i % size} ${Math.floor(i / size)}h1v1h-1z`;
  }
  return <details className="cs-pixel-inspector" open={open} onToggle={(event) => {
    setOpen(event.currentTarget.open);
    if (!event.currentTarget.open) cancel();
  }}>
    <summary>{t("title")}</summary>
    {open && fb && <>
      <p>{t("hint")}</p>
      <button type="button" className="cs-pixel-map" aria-label={`${t("map")} X=${x}, Y=${y}`} onClick={(event) => {
        if (!event.detail) return;
        const bounds = event.currentTarget.querySelector("svg")!.getBoundingClientRect();
        const px = Math.min(size - 1, Math.max(0, Math.floor((event.clientX - bounds.left) / bounds.width * size)));
        const py = Math.min(size - 1, Math.max(0, Math.floor((event.clientY - bounds.top) / bounds.height * size)));
        select(py * size + px);
      }} onKeyDown={(event) => {
        const next = event.key === "ArrowLeft" ? y * size + Math.max(0, x - 1) : event.key === "ArrowRight" ? y * size + Math.min(size - 1, x + 1) : event.key === "ArrowUp" ? Math.max(0, y - 1) * size + x : event.key === "ArrowDown" ? Math.min(size - 1, y + 1) * size + x : event.key === "Home" ? y * size : event.key === "End" ? y * size + size - 1 : null;
        if (next !== null) { event.preventDefault(); select(next); }
      }}>
        <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">{paths.map((path, color) => <path key={color} d={path} fill={part.props.color === "mono" ? color ? RGB[7] : RGB[0] : RGB[color]} />)}<rect x={x} y={y} width={1} height={1} fill="none" className="cs-pixel-selection-outer" strokeWidth={0.24} /><rect x={x} y={y} width={1} height={1} fill="none" className="cs-pixel-selection-inner" strokeWidth={0.12} /></svg>
      </button>
      <div className="cs-pixel-coordinates">
        <label htmlFor={`${coordinateId}-x`}>X<input id={`${coordinateId}-x`} type="number" min={0} max={size - 1} value={x} onChange={(event) => select(y * size + Math.min(size - 1, Math.max(0, Math.trunc(Number(event.target.value) || 0))))} /></label>
        <label htmlFor={`${coordinateId}-y`}>Y<input id={`${coordinateId}-y`} type="number" min={0} max={size - 1} value={y} onChange={(event) => select(Math.min(size - 1, Math.max(0, Math.trunc(Number(event.target.value) || 0))) * size + x)} /></label>
      </div>
      <dl className="cs-pixel-values"><div><dt>{t("stored")} ({x}, {y})</dt><dd data-pixel-stored={index}>{known ? signalValueText(fb[index]!, 0, part.props.color === "mono" ? 1 : 3, "binary") : t(touched ? "unknown" : "untouched")}</dd></div></dl>
      <strong>{t("now")}</strong>
      <dl className="cs-pixel-values">{pins.map((pin) => {
        const value = engine.value(engine.netAt(part.id, pin.id, "in"), pin.width);
        return <div key={pin.id}><dt>{pin.label || pin.id}</dt><dd>{signalValueText(value.v, value.u, pin.width, "binary")}</dd></div>;
      })}</dl>
      <p>{t("memory")}</p>
      {latest && !capturedWrite && <button type="button" className="btn" onClick={() => { setCapturedWrite(latest); setCapturedEvents(engine.explanation.explainEvent(latest.id)); }}>{t("explain")}</button>}
      {!latest && !capturedWrite && <p>{t("missing")}</p>}
      {armed ? <><p role="status">{t("waiting")}</p><button type="button" className="btn ghost" onClick={cancel}>{t("cancel")}</button></> : <button type="button" className="btn ghost" onClick={() => {
        if (!node) return;
        const ownsRecording = !engine.explanation.enabled;
        if (ownsRecording) engine.explanation.start();
        const next = { project: project.id, root: engine.root.circuit.id, key: node.key, index, after: engine.explanation.events.at(-1)?.id ?? 0, ownsRecording };
        armedRef.current = next;
        setArmed(next); setCapturedWrite(null); setCapturedEvents([]); engine.notify();
      }}>{t("capture")}</button>}
      {capturedWrite && <>
        <strong>{t("historical")}</strong>
        <dl className="cs-pixel-values" data-pixel-write={capturedWrite.id}>{capturedWrite.inputs.map((input) => <div key={input.pin}><dt>{input.pin}</dt><dd>{signalValueText(input.v, input.u, input.width, "binary")}</dd></div>)}</dl>
        <SignalHistory key={capturedWrite.id} part={part} eventId={capturedWrite.id} initialEvents={capturedEvents} />
      </>}
    </>}
  </details>;
}
