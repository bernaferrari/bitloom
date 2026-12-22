import {wordText} from "../render/wordSignal";
import { useContext, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { LIBRARY, negatedInput, partGeom, partName, type PinSpec } from "../model/library";
import type { Part, PinRef } from "../model/types";
import { gateEquation, observedPinValue, signalDisplay } from "../render/signalPresentation";
import { signalValueText, type SignalValueFormat } from "../render/signalValueFormat";
import { editor, engine } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { signalInspectorText, signalRuleKey, type SignalInspectorCopyKey } from "./signalInspectorCopy";
import { usePartText } from "./useT";
import { InspectorNavigationContext } from "./inspectorNavigation";
import "./signalInspector.css";
import { SignalHistory } from "./SignalHistory";

interface Connection {
  part: Part;
  pin: PinSpec | undefined;
  ref: PinRef;
  sourceWidth: number;
  targetWidth: number;
}
interface Port { pin: PinSpec; connections: Connection[] }
let pendingFocus: string | null = null;
export function requestSignalInspectorFocus(partId: string) { pendingFocus = partId; }
/** Presentation follows signal navigation without entering the document's undo history. */
export const signalInspectorFormat = createStore<{ format: SignalValueFormat }>({ format: "auto" });

/** Observe the same circuit the canvas simulates; no rules are evaluated in this view. */
export function SignalInspector({ part, more, mode = "all" }: { part: Part; more?: ReactNode; mode?: "all" | "value" | "details" }) {
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const locale = useStore(editor, (state) => state.locale);
  const instancePath = useStore(editor, (state) => state.instanceTrail);
  const format = useStore(signalInspectorFormat, (state) => state.format);
  const navigateWithinInspector = useContext(InspectorNavigationContext);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const pt = usePartText();
  const circuit = project.circuits[active]!;
  const section = useRef<HTMLElement>(null);
  const title = useId();
  const fallbackHint = useId();
  const text = (key: SignalInspectorCopyKey, vars?: Record<string, string | number>) => signalInspectorText(locale, key, vars);
  const bitWord = (n: number) => (n === 1 ? text("bit") : text("bits", { n }));
  const nameOf = (component: Part) => component.label || (component.kind === "chip" ? partName(component, project) : pt.name(component.kind, LIBRARY[component.kind]?.name ?? component.kind));
  const pinName = (component: Part, pin: PinSpec | undefined, fallback: string) => {
    if (pin?.label) return pin.label;
    if (pin && signalRuleKey(component.kind, 2)) return pin.dir === "out" ? "Y" : String.fromCharCode(65 + Number(pin.id.slice(1)));
    return fallback === "o" ? text("output") : fallback === "i" ? text("input") : fallback;
  };

  // Topology changes with the document; high-frequency simulation ticks only read values.
  const ports = useMemo(() => {
    const result: Port[] = partGeom(part, project).pins.map((pin) => ({ pin, connections: [] }));
    const byId = new Map(result.map((port) => [port.pin.id, port]));
    const parts = new Map(circuit.parts.map((component) => [component.id, component]));
    const geometry = new Map<string, PinSpec[]>();
    const connect = (own: PinRef, other: PinRef, input: boolean) => {
      const port = byId.get(own.pin);
      const neighbor = parts.get(other.part);
      if (!port || !neighbor) return;
      let pins = geometry.get(neighbor.id);
      if (!pins) { pins = partGeom(neighbor, project).pins; geometry.set(neighbor.id, pins); }
      const pin = pins.find((candidate) => candidate.id === other.pin && candidate.dir === (input ? "out" : "in"));
      if (!pin) return;
      port.connections.push({
        part: neighbor, pin, ref: other,
        sourceWidth: input ? pin.width : port.pin.width,
        targetWidth: input ? port.pin.width : pin.width,
      });
    };
    for (const wire of circuit.wires) {
      if (wire.to.part === part.id) connect(wire.to, wire.from, true);
      if (wire.from.part === part.id) connect(wire.from, wire.to, false);
    }
    return result;
  }, [part, project, circuit]);

  useLayoutEffect(() => {
    if (mode !== "details" && pendingFocus === part.id) {
      pendingFocus = null;
      section.current?.focus({ preventScroll: true });
    }
  }, [part.id, mode]);

  const observed = ports.map((port) => {
    const value = observedPinValue(engine, part.id, port.pin);
    const word=value;
    const text=port.pin.width>32||word.z ? wordText(word,port.pin.width,format) : signalValueText(value.v, value.u, port.pin.width, format);
    return { ...port, value, display: signalDisplay(value.v, value.u, port.pin.width,word), text };
  });
  const inputs = observed.filter((port) => port.pin.dir === "in");
  const output = observed.find((port) => port.pin.dir === "out");
  const rule = signalRuleKey(part.kind, inputs.length);
  const equation = rule && output ? gateEquation(part.kind, inputs.map((port) => port.text), output.text, part.props.negate) : null;
  const hasBuses = observed.some((port) => port.pin.width > 1);
  const showsFallback = (format !== "auto" && format !== "binary") && observed.some((port) => (port.value.u !== 0 || !!port.value.highU) && port.pin.width > 1);
  const visiblePorts = observed.slice(0, 6);
  if (output && !visiblePorts.includes(output)) visiblePorts[visiblePorts.length - 1] = output;
  const visibleIds = new Set(visiblePorts.map((port) => port.pin.id));
  const morePorts = observed.filter((port) => !visibleIds.has(port.pin.id));
  const follow = (neighbor: Part) => {
    const latest = editor.get();
    if (latest.project.id !== project.id || latest.active !== active || !latest.project.circuits[active]?.parts.some((component) => component.id === neighbor.id)) return;
    pendingFocus = neighbor.id;
    if (navigateWithinInspector) {
      if (!navigateWithinInspector(neighbor.id)) pendingFocus = null;
    } else editor.set({ selection: [neighbor.id] });
  };
  const renderConnection = (connection: Connection, input: boolean, key: string) => {
    const neighborName = nameOf(connection.part);
    const neighborPort = pinName(connection.part, connection.pin, connection.ref.pin);
    return <li key={key}>
      <button type="button" className="cs-inspector-neighbor" aria-label={text("inspect", { name: neighborName, port: neighborPort })} onClick={() => follow(connection.part)}>
        <span aria-hidden="true">{input ? "←" : "→"}</span><span>{text(input ? "from" : "to", { name: neighborName, port: neighborPort })}</span>
      </button>
    </li>;
  };
  const portDescription = (port: typeof observed[number], includeDirection = true) => [
    includeDirection ? `${text(port.pin.dir === "in" ? "input" : "output")} · ${bitWord(port.pin.width)}` : bitWord(port.pin.width),
    port.pin.clock ? text("risingEdge") : null,
    port.pin.dir === "in" && !port.connections.length && port.pin.pull !== undefined
      ? text("defaultValue", { value: signalValueText(port.pin.pull, 0, port.pin.width, format) }) : null,
  ].filter(Boolean).join(" · ");
  const renderPort = (port: typeof observed[number]) => {
    const label = pinName(part, port.pin, port.pin.id);
    return <li key={port.pin.id} className="cs-inspector-port">
      <div className={`cs-inspector-port-heading${port.text.length > 16 ? " cs-inspector-port-wide" : ""}`}><span><strong>{label}</strong><small>{portDescription(port, label !== text(port.pin.dir === "in" ? "input" : "output"))}</small></span>{renderValue(port)}</div>
    </li>;
  };
  const renderValue = (port: typeof observed[number]) => <output aria-live="off" aria-label={text("value", { part: nameOf(part), port: pinName(part, port.pin, port.pin.id) })} aria-describedby={showsFallback && (port.value.u !== 0 || !!port.value.highU) && port.pin.width > 1 ? fallbackHint : undefined} data-signal-port-value={port.pin.id} data-tone={port.display.tone} title={port.display.binary}>{port.text}</output>;
  const renderOperand = (port: typeof observed[number]) => <span key={port.pin.id} className="cs-inspector-operand"><small>{pinName(part, port.pin, port.pin.id)}</small>{renderValue(port)}</span>;
  const operation = ["not", "buf"].includes(part.kind) ? null : part.kind.replace(/^n(and|or)$/, "$1").replace("xnor", "xor").toUpperCase();
  const inverted = ["nand", "nor", "xnor"].includes(part.kind);
  // Every input with nothing plugged in is listed once ("A, B, Cin · No source connected"), not one card each.
  const hiddenIssues = new Map<string, { labels: string[]; mismatch: boolean }>();
  const addIssue = (label: string, message: string, mismatch: boolean) => {
    const group = hiddenIssues.get(message);
    if (group) { if (!group.labels.includes(label)) group.labels.push(label); }
    else hiddenIssues.set(message, { labels: [label], mismatch });
  };
  const floating = (port: typeof observed[number]) => port.pin.dir === "in" && !port.connections.length && port.pin.pull === undefined;
  for (const port of [...(equation ? observed : visiblePorts), ...(equation ? [] : morePorts)])
    if (floating(port)) addIssue(pinName(part, port.pin, port.pin.id), text("unconnected"), false);
  if (!equation) for (const port of morePorts)
    for (const connection of port.connections) if (connection.sourceWidth !== connection.targetWidth) addIssue(pinName(part, port.pin, port.pin.id), text("mismatch", { from: bitWord(connection.sourceWidth), to: bitWord(connection.targetWidth) }), true);
  if (!ports.length) return null;
  const moreDetails = (
    <details className="cs-inspector-more">
      <summary>{text("more")}</summary>
      <div className="cs-inspector-more-body">
    <MoreSignals key={`ports:${part.id}`} label={text("portDetails")} className="cs-inspector-port-details">{() => <>
      <ul className="cs-inspector-port-metadata">{observed.map((port) => <li key={port.pin.id}><strong>{pinName(part, port.pin, port.pin.id)}</strong><span>{portDescription(port)}</span></li>)}</ul>
    </>}</MoreSignals>
    {observed.some((port) => port.connections.length > 0) && <MoreSignals className="cs-inspector-trace" key={`trace:${part.id}`} label={text("trace")}>
      {() => observed.filter((port) => port.connections.length > 0).map((port) => <div key={port.pin.id} className="cs-inspector-trace-port">
        <strong>{pinName(part, port.pin, port.pin.id)}</strong>
        <ul className="cs-inspector-connections">{port.connections.slice(0, 3).map((connection, index) => renderConnection(connection, port.pin.dir === "in", String(index)))}</ul>
        {port.connections.length > 3 && <MoreSignals label={text("moreConnections", { n: port.connections.length - 3 })}>{() => <ul className="cs-inspector-connections">{port.connections.slice(3).map((connection, index) => renderConnection(connection, port.pin.dir === "in", String(index)))}</ul>}</MoreSignals>}
      </div>)}
    </MoreSignals>}
        {more}
      </div>
    </details>
  );
  if (mode === "details") return moreDetails;
  return <section ref={section} className="insp-section cs-inspector-signals" tabIndex={-1} aria-labelledby={title}>
    <div className="cs-inspector-signal-header">
      <h4 id={title}>{text("title")}</h4>
      {hasBuses && <select className="field cs-inspector-format" aria-label={text("format")} value={format} onChange={(event) => signalInspectorFormat.set({ format: event.target.value as SignalValueFormat })}>
        {(["auto", "binary", "hex", "decimal", "signed", "octal", "ascii", "base64"] as const).map((choice) => <option key={choice} value={choice}>{text(choice)}</option>)}
      </select>}
    </div>
    {rule && !Number(part.props.negate) && <p className="cs-inspector-rule">{text(rule)}{hasBuses && <> {text("bitwise")}</>}</p>}
    {equation && output ? <div className="cs-inspector-equation" data-signal-observed-equation={equation} role="group" aria-label={equation}>
      {(inverted || part.kind === "not") && <span className="cs-inspector-operation">{inverted ? "NOT (" : "NOT"}</span>}
      {inputs.map((port, index) => <span key={port.pin.id} className="cs-inspector-expression">{index > 0 && operation && <span className="cs-inspector-operation">{operation}</span>}{!!negatedInput(part.props.negate,index) && <span className="cs-inspector-operation">NOT</span>}{renderOperand(port)}</span>)}
      {inverted && <span className="cs-inspector-operation">)</span>}<span className="cs-inspector-operation" aria-hidden="true">→</span>{renderOperand(output)}
    </div> : <>
      <ul className="cs-inspector-ports">{visiblePorts.map(renderPort)}</ul>
      {morePorts.length > 0 && <MoreSignals key={part.id} label={text("morePorts", { n: morePorts.length })}>{() => <ul className="cs-inspector-ports">{morePorts.map(renderPort)}</ul>}</MoreSignals>}
    </>}
    {(equation ? observed : visiblePorts).map((port) => {
      const mismatches = port.connections.filter((connection) => connection.sourceWidth !== connection.targetWidth);
      return mismatches.length ? <div key={port.pin.id} className="cs-inspector-port-issue"><strong>{pinName(part, port.pin, port.pin.id)}</strong>
        {mismatches.map((connection, index) => <p key={index} className="cs-inspector-width-hint" data-signal-width-mismatch>{text("mismatch", { from: bitWord(connection.sourceWidth), to: bitWord(connection.targetWidth) })}</p>)}
      </div> : null;
    })}
    {[...hiddenIssues].map(([message, issue]) => <div key={message} className="cs-inspector-port-issue"><strong>{issue.labels.join(", ")}</strong><p className={issue.mismatch ? "cs-inspector-width-hint" : "cs-inspector-unconnected"} data-signal-width-mismatch={issue.mismatch ? "" : undefined}>{message}</p></div>)}
    {observed.some((port) => port.value.u !== 0) && <p className="cs-inspector-signal-note">{text("unknown")}</p>}
    {showsFallback && <p className="cs-inspector-signal-note" id={fallbackHint}>{text("unknownFormat")}</p>}
    <SignalHistory key={`${project.id}:${active}:${instancePath.join("/")}:${part.id}`} part={part} />
    {mode === "all" && moreDetails}
  </section>;
}

function MoreSignals({ label, children, className = "" }: { label: string; children: () => ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return <details className={`cs-inspector-signal-details${className ? ` ${className}` : ""}`} onToggle={(event) => setOpen(event.currentTarget.open)}><summary>{label}</summary>{open && children()}</details>;
}
