import { useMemo, useState } from "react";
import type { Locale } from "../i18n";
import { assessConnection, resolveConnectionPort, samePin } from "../model/connection";
import { partGeom, partName } from "../model/library";
import type { Circuit, PinRef, Project, Wire } from "../model/types";
import { reconnectWire } from "../state/editor";
import { connectionMessage, connectionPortDescription, connectionText } from "./connectionCopy";

const keyOf = (ref: PinRef) => JSON.stringify([ref.part, ref.pin]);

/** Explicit alternative to endpoint dragging, shared by all canvas projections. */
export function WireConnections({ project, circuit, wire, locale }: { project: Project; circuit: Circuit; wire: Wire; locale: Locale }) {
  const [from, setFrom] = useState(wire.from), [to, setTo] = useState(wire.to);
  const ports = useMemo(() => circuit.parts.flatMap(part => partGeom(part, project).pins.map(pin => ({
    ref: { part: part.id, pin: pin.id }, part, pin, partName: part.label || partName(part, project), pinName: pin.label || pin.id,
  }))), [circuit.parts, project]);
  const assessment = assessConnection(project, circuit, from, to, { ignoreWireId: wire.id });
  const changed = !samePin(from, wire.from) || !samePin(to, wire.to);
  const replacing = assessment.status === "replace";
  const reset = () => { setFrom(wire.from); setTo(wire.to); };
  const drivers = assessment.replaces.flatMap(w => {
    const port = resolveConnectionPort(project, circuit, w.from);
    return port ? [port] : [];
  });
  return <section className="insp-section" data-wire-ports="" aria-label={connectionText(locale, "connections")} onKeyDown={event => { if (event.key === "Escape" && changed) { event.stopPropagation(); reset(); } }}>
    <h4>{connectionText(locale, "connections")}</h4>
    {(["from", "to"] as const).map(end => <label className="row cs-insp-field" key={end}>
      <span>{connectionText(locale, end === "from" ? "source" : "destination")}</span>
      <select className="field" value={keyOf(end === "from" ? from : to)} onChange={event => {
        const port = ports.find(port => keyOf(port.ref) === event.target.value);
        if (port) (end === "from" ? setFrom : setTo)(port.ref);
      }}>
        {ports.filter(port => port.pin.dir === (end === "from" ? "out" : "in")).map(port => <option key={keyOf(port.ref)} value={keyOf(port.ref)}>{connectionPortDescription(locale, port)}</option>)}
      </select>
    </label>)}
    {changed && <>
      {(!assessment.ok || replacing) && <p className="hint" role="status">{connectionMessage(locale, assessment, drivers)}</p>}
      <div className="actions">
        <button type="button" className="btn primary" disabled={!assessment.ok} onClick={() => reconnectWire(wire.id, from, to)}>{connectionText(locale, replacing ? "applyReplace" : "apply")}</button>
        <button type="button" className="btn" onClick={reset}>{connectionText(locale, "discard")}</button>
      </div>
    </>}
    {changed && <p className="hint">{connectionText(locale, "moveHint")}</p>}
  </section>;
}
