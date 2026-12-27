import { useMemo, useState } from "react";
import type { Locale } from "../i18n";
import { samePin } from "../model/connection";
import { partGeom, partName } from "../model/library";
import type { Circuit, PinRef, Project, Wire } from "../model/types";
import { previewWire } from "../model/wireEdit";
import { activeCircuit, connect, reconnectWire } from "../state/editor";
import { connectionMessage, connectionPortDescription, connectionText } from "./connectionCopy";

const keyOf = (ref: PinRef) => JSON.stringify([ref.part, ref.pin]);

interface Props {
  project: Project;
  circuit: Circuit;
  wire?: Wire;
  locale: Locale;
  selection?: readonly string[];
  onClose?: () => void;
}

function portOptions({ project, circuit, locale }: Props) {
  const labels = new Map<string, number>();
  const ports = circuit.parts.flatMap((part) =>
    partGeom(part, project).pins.map((pin) => {
      const ref = { part: part.id, pin: pin.id };
      const label = connectionPortDescription(locale, {
        ref,
        part,
        pin,
        partName: part.label || partName(part, project),
        pinName: pin.label || pin.id,
      });
      const ordinal = (labels.get(label) ?? 0) + 1;
      labels.set(label, ordinal);
      return { ref, pin, label, ordinal, key: keyOf(ref) };
    }),
  );
  // Repeated, unnamed gates still need distinguishable options.
  return new Map(
    ports.map((port) => [
      port.key,
      {
        ...port,
        label: labels.get(port.label)! > 1 ? port.label + " · #" + port.ordinal : port.label,
      },
    ]),
  );
}

/** The inspector edits a selected cable. The keyboard dialog can also start a new one. */
export function WireConnections(props: Props) {
  const { circuit, wire, locale, project, onClose } = props;
  const [chosen, choose] = useState(wire?.id ?? "");
  const options = useMemo(
    () => portOptions({ project, circuit, locale }),
    [project, circuit, locale],
  );
  const current = onClose ? circuit.wires.find((w) => w.id === chosen) : wire;
  const fields = <WireFields {...props} key={current?.id ?? ""} wire={current} options={options} />;
  if (!onClose)
    return (
      <section
        className="insp-section"
        data-wire-ports=""
        aria-label={connectionText(locale, "connections")}
      >
        <h4>{connectionText(locale, "connections")}</h4>
        {fields}
      </section>
    );
  const label = (pin: PinRef) => options.get(keyOf(pin))?.label ?? pin.part + " · " + pin.pin;
  return (
    <>
      {!!circuit.wires.length && (
        <label className="cs-modal-label">
          {connectionText(locale, "region")}
          <select className="field" value={chosen} onChange={(event) => choose(event.target.value)}>
            <option value="">{connectionText(locale, "newWire")}</option>
            {circuit.wires.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label ? w.label + " · " : ""}
                {label(w.from)} → {label(w.to)}
              </option>
            ))}
          </select>
        </label>
      )}
      {fields}
    </>
  );
}

function WireFields({
  project,
  circuit,
  wire,
  locale,
  options,
  selection,
  onClose,
}: Props & { options: ReturnType<typeof portOptions> }) {
  const ports = [...options.values()];
  const outputs = ports.filter((p) => p.pin.dir === "out");
  const inputs = ports.filter((p) => p.pin.dir === "in");
  const [from, setFrom] = useState(
    () => wire?.from ?? (outputs.find((p) => selection?.includes(p.ref.part)) ?? outputs[0])?.ref,
  );
  const [to, setTo] = useState(() => {
    if (wire) return wire.to;
    const busy = new Set(circuit.wires.map((w) => keyOf(w.to)));
    const available = inputs.filter((p) => !busy.has(p.key) && p.ref.part !== from?.part);
    return (
      available.find((p) => selection?.includes(p.ref.part)) ??
      available.find((p) => from && p.pin.width === options.get(keyOf(from))?.pin.width) ??
      available[0] ??
      inputs[0]
    )?.ref;
  });
  const reset = () => {
    if (onClose) return onClose();
    if (wire) {
      setFrom(wire.from);
      setTo(wire.to);
    }
  };
  if (!from || !to)
    return (
      <>
        <p className="hint" role="status">
          {connectionText(locale, "needPorts")}
        </p>
        <div className="actions">
          <button type="button" className="btn" onClick={reset}>
            {connectionText(locale, "discard")}
          </button>
        </div>
      </>
    );
  const { assessment, replacedDrivers } = previewWire(
    project,
    circuit,
    from,
    to,
    wire && { wire: wire.id, end: "to" },
  );
  if (!assessment) return null;
  const changed = !wire || !samePin(from, wire.from) || !samePin(to, wire.to);
  const replacing = assessment.status === "replace";
  const apply = () => {
    if (activeCircuit() !== circuit) return;
    const ok = wire ? reconnectWire(wire.id, from, to) : connect(from, to);
    if (ok) onClose?.();
  };
  return (
    <div
      data-wire-fields=""
      onKeyDown={(event) => {
        if (event.key === "Escape" && changed) {
          event.stopPropagation();
          reset();
        }
      }}
    >
      {(["from", "to"] as const).map((end) => {
        const source = end === "from";
        const current = keyOf(source ? from : to);
        return (
          <label className={onClose ? "cs-modal-label" : "row cs-insp-field"} key={end}>
            <span>{connectionText(locale, source ? "source" : "destination")}</span>
            <select
              className="field"
              value={current}
              onChange={(event) => {
                const port = options.get(event.target.value);
                if (port) (source ? setFrom : setTo)(port.ref);
              }}
            >
              {!options.has(current) && (
                <option value={current} disabled>
                  {connectionText(locale, "missing")}
                </option>
              )}
              {(source ? outputs : inputs).map((port) => (
                <option key={port.key} value={port.key}>
                  {port.label}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      {(changed || onClose) && (
        <>
          {changed &&
            (!assessment.ok || replacing || assessment.status === "already-connected") && (
              <p className="hint" role="status">
                {connectionMessage(locale, assessment, replacedDrivers)}
              </p>
            )}
          <div className="actions">
            <button
              type="button"
              className="btn primary"
              disabled={
                !changed || !assessment.ok || (!wire && assessment.status === "already-connected")
              }
              onClick={apply}
            >
              {connectionText(locale, replacing ? "applyReplace" : wire ? "apply" : "connect")}
            </button>
            <button type="button" className="btn" onClick={reset}>
              {connectionText(locale, "discard")}
            </button>
          </div>
        </>
      )}
      {changed && !onClose && <p className="hint">{connectionText(locale, "moveHint")}</p>}
    </div>
  );
}
