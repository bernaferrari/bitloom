import { useContext, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { LIBRARY, partGeom, partName, type PinSpec } from "../model/library";
import type { Part, PinRef } from "../model/types";
import { gateEquation, observedPinValue, signalDisplay } from "../render/signalPresentation";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { signalInspectorText, signalRuleKey, type SignalInspectorCopyKey } from "./signalInspectorCopy";
import { usePartText } from "./useT";
import { InspectorNavigationContext } from "./inspectorNavigation";
import "./signalInspector.css";

interface Connection {
  part: Part;
  pin: PinSpec | undefined;
  ref: PinRef;
  sourceWidth: number;
  targetWidth: number;
}
interface Port { pin: PinSpec; connections: Connection[] }
let pendingFocus: string | null = null;

/** Observe the same circuit the canvas simulates; no rules are evaluated in this view. */
export function SignalInspector({ part }: { part: Part }) {
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const locale = useStore(editor, (state) => state.locale);
  const navigateWithinInspector = useContext(InspectorNavigationContext);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const pt = usePartText();
  const circuit = project.circuits[active]!;
  const section = useRef<HTMLElement>(null);
  const title = useId();
  const text = (key: SignalInspectorCopyKey, vars?: Record<string, string | number>) => signalInspectorText(locale, key, vars);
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
    if (pendingFocus === part.id) {
      pendingFocus = null;
      section.current?.focus({ preventScroll: true });
    }
  }, [part.id]);

  const observed = ports.map((port) => {
    const value = observedPinValue(engine, part.id, port.pin);
    return { ...port, value, display: signalDisplay(value.v, value.u, port.pin.width) };
  });
  const inputs = observed.filter((port) => port.pin.dir === "in");
  const output = observed.find((port) => port.pin.dir === "out");
  const rule = signalRuleKey(part.kind, inputs.length);
  const equation = rule && output ? gateEquation(part.kind, inputs.map((port) => port.display.text), output.display.text) : null;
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
    const mismatch = connection.sourceWidth !== connection.targetWidth;
    return <li key={key}>
      <button type="button" className="cs-inspector-neighbor" aria-label={text("inspect", { name: neighborName, port: neighborPort })} onClick={() => follow(connection.part)}>
        <span aria-hidden="true">{input ? "←" : "→"}</span><span>{text(input ? "from" : "to", { name: neighborName, port: neighborPort })}</span>
      </button>
      {mismatch && <p className="cs-inspector-width-hint" data-signal-width-mismatch>{text("mismatch", { from: connection.sourceWidth, to: connection.targetWidth })}</p>}
    </li>;
  };
  const renderPort = (port: typeof observed[number]) => {
    const label = pinName(part, port.pin, port.pin.id);
    const input = port.pin.dir === "in";
    return <li key={port.pin.id} className="cs-inspector-port">
      <div className="cs-inspector-port-heading"><span><strong>{label}</strong><small>{text(input ? "input" : "output")} · {port.pin.width === 1 ? text("bit") : text("bits", { n: port.pin.width })}</small></span>
        <output aria-live="off" aria-label={text("value", { part: nameOf(part), port: label })} data-signal-port-value={port.pin.id} data-tone={port.display.tone} title={port.display.text}>{port.display.binary}</output>
      </div>
      {port.connections.length ? <>
        <ul className="cs-inspector-connections">{port.connections.slice(0, 3).map((connection, index) => renderConnection(connection, input, String(index)))}</ul>
        {port.connections.length > 3 && <MoreSignals key={`${part.id}:${port.pin.id}`} label={text("moreConnections", { n: port.connections.length - 3 })}>
          {() => <ul className="cs-inspector-connections">{port.connections.slice(3).map((connection, index) => renderConnection(connection, input, String(index)))}</ul>}
        </MoreSignals>}
      </> : <p className="cs-inspector-unconnected">{text(input ? port.pin.pull === undefined ? "unconnected" : "defaultInput" : "unused")}</p>}
    </li>;
  };
  if (!ports.length) return null;
  return <section ref={section} className="insp-section cs-inspector-signals" tabIndex={-1} aria-labelledby={title}>
    <h4 id={title}>{text("title")}</h4>
    {rule && <p className="cs-inspector-rule">{text(rule)}</p>}
    {rule && ports.some((port) => port.pin.width > 1) && <p className="cs-inspector-signal-note">{text("bitwise")}</p>}
    {equation && <code className="cs-inspector-equation" data-signal-observed-equation>{equation}</code>}
    <ul className="cs-inspector-ports">{visiblePorts.map(renderPort)}</ul>
    {morePorts.length > 0 && <MoreSignals key={part.id} label={text("morePorts", { n: morePorts.length })}>{() => <ul className="cs-inspector-ports">{morePorts.map(renderPort)}</ul>}</MoreSignals>}
    {observed.some((port) => port.value.u !== 0) && <p className="cs-inspector-signal-note">{text("unknown")}</p>}
  </section>;
}

function MoreSignals({ label, children }: { label: string; children: () => ReactNode }) {
  const [open, setOpen] = useState(false);
  return <details className="cs-inspector-signal-details" onToggle={(event) => setOpen(event.currentTarget.open)}><summary>{label}</summary>{open && children()}</details>;
}
