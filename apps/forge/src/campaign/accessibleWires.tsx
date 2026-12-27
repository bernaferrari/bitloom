import { useEffect, useRef, useState } from "react";
import { partGeom } from "../model/library";
import type { Wire } from "../model/types";
import type { Engine } from "../sim/engine";
import { pinName, pinValue } from "./Board";
import { address, kits } from "./hardware";
import type { PathProject, Stage } from "./path";
import type { Words } from "./words";

const preference = "forge:path:wire-list";
export function useWireList() {
  const [active, setActive] = useState(() => {
    try {
      return sessionStorage.getItem(preference) === "1";
    } catch {
      return false;
    }
  });
  function switchView() {
    setActive(!active);
    try {
      sessionStorage.setItem(preference, active ? "0" : "1");
    } catch {
      // The alternate editor also works without permission to store preferences.
    }
  }
  return [active, switchView] as const;
}

type Pin = { key: string; name: string; width: number; value: string };

function WireInput({
  input,
  outputs,
  connected,
  highlighted,
  choose,
  disconnect,
  words,
}: {
  input: Pin;
  outputs: Pin[];
  connected?: Pin;
  highlighted: boolean;
  choose(key: string, first?: string): void;
  disconnect(): void;
  words: Words;
}) {
  // Arrow keys should explore possible sources without changing the circuit or its history.
  const [pending, setPending] = useState<string>();
  const select = useRef<HTMLSelectElement>(null);
  const source = pending ?? connected?.key ?? "";
  const remove = source === connected?.key;
  const action = remove ? words("remove") : connected ? words("rewire") : words("connect");
  const label = "source-" + input.key;
  const current = "current-" + input.key;
  useEffect(() => {
    // A history change or tracing a failure restores the installed source.
    setPending(undefined);
  }, [connected?.key, highlighted]);
  useEffect(() => {
    if (highlighted) select.current?.focus();
  }, [highlighted]);
  return (
    <li data-highlight={highlighted || undefined}>
      <div>
        <label htmlFor={label}>
          {input.name} · {input.width} bit
        </label>
        <small id={current}>
          {connected
            ? words("live") + " · " + connected.name + " = " + input.value
            : words("disconnected")}
        </small>
      </div>
      <select
        id={label}
        ref={select}
        aria-describedby={highlighted ? current + " path-guidance" : current}
        value={source}
        onChange={(e) => setPending(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setPending(undefined);
        }}
      >
        {!connected && <option value="">{words("listSource")}…</option>}
        {outputs
          .filter((pin) => pin.width === input.width)
          .map((pin) => (
            <option key={pin.key} value={pin.key}>
              {pin.name} = {pin.value}
            </option>
          ))}
      </select>
      <button
        className="btn"
        disabled={!source}
        aria-label={action + " · " + input.name}
        onClick={() => {
          if (remove) disconnect();
          else choose(input.key, source);
          setPending(undefined);
          select.current?.focus();
        }}
      >
        {action}
      </button>
    </li>
  );
}

export function WireList({
  project,
  id,
  engine,
  words,
  choose,
  toggle,
  revisit,
  disconnect,
  highlight,
  identify,
  running,
}: {
  project: PathProject;
  id: Stage;
  engine: Engine;
  words: Words;
  choose(key: string, first?: string): void;
  toggle(label: string): void;
  revisit(id: Stage): void;
  disconnect(wire: Wire): void;
  highlight?: string;
  identify: boolean;
  running: boolean;
}) {
  const circuit = project.circuits[id]!;
  const { leads, circuit: fixed } = kits[id];
  const editable = new Set(leads.map((lead) => address(lead.to)));
  const pins = new Map<string, Pin>();
  const outputs: Pin[] = [];
  const inputs: Pin[] = [];
  for (const part of circuit.parts) {
    for (const pin of partGeom(part, project).pins) {
      if (pin.pull !== undefined || (part.kind === "counter" && pin.id === "c")) continue;
      const key = part.id + "." + pin.id;
      const entry = {
        key,
        name: pinName(project, id, key),
        width: pin.width,
        value: pinValue(engine, part, pin),
      };
      pins.set(key, entry);
      if (pin.dir === "out") outputs.push(entry);
      else if (editable.has(key)) inputs.push(entry);
    }
  }
  const switches = circuit.parts.filter((part) => part.kind === "switch" || part.kind === "number");
  const probes = circuit.parts.filter((part) => part.kind === "probe");
  const chips = circuit.parts.filter((part) => part.kind === "chip");
  const canDrive = id !== "pipeline" && id !== "cpu";
  return (
    <section className="cs-path-list" aria-label={words("wireList")}>
      <p>{words("listGuide")}</p>
      <fieldset disabled={identify}>
        <legend>
          {words("in")} ← {words("listSource")}
        </legend>
        <ul>
          {inputs.map((input) => {
            const wire = circuit.wires.find((w) => address(w.to) === input.key);
            return (
              <WireInput
                key={input.key}
                {...{ input, outputs, choose, words }}
                connected={wire && pins.get(address(wire.from))}
                disconnect={() => wire && disconnect(wire)}
                highlighted={input.key === highlight}
              />
            );
          })}
        </ul>
      </fieldset>
      {switches.length > 0 && (
        <div className="cs-path-signals">
          <b>{words("in")}</b>
          {switches.map((part) => {
            const pin = pins.get(part.id + ".o")!;
            const signal = pin.name + " = " + pin.value;
            return canDrive ? (
              <button className="btn" key={pin.key} onClick={() => toggle(pin.name)}>
                {signal}
              </button>
            ) : (
              <span key={pin.key}>{signal}</span>
            );
          })}
        </div>
      )}
      <div className="cs-path-signals" aria-live={running ? "off" : "polite"} aria-atomic="true">
        <b>{words("out")}</b>
        {probes.map((part) => {
          const pin = pins.get(part.id + ".i")!;
          const signal = pin.name + " = " + pin.value;
          return identify ? (
            <button className="btn" key={pin.key} onClick={() => choose(pin.key)}>
              {signal}
            </button>
          ) : (
            <span key={pin.key}>{signal}</span>
          );
        })}
      </div>
      {fixed.wires.length > 0 && (
        <details>
          <summary>
            {words("fixedWires")} · {fixed.wires.length}
          </summary>
          <ul>
            {fixed.wires.map((wire) => {
              const from = pins.get(address(wire.from))!;
              const to = pins.get(address(wire.to))!;
              return (
                <li key={wire.id}>
                  {from.name} = {from.value} → {to.name} · {from.width} bit
                </li>
              );
            })}
          </ul>
        </details>
      )}
      {chips.length > 0 && (
        <details>
          <summary>
            {words("current")} · {chips.length}
          </summary>
          <div className="cs-path-signals">
            {chips.map((part) => (
              <button
                className="btn"
                key={part.id}
                onClick={() => revisit(part.props.circuit as Stage)}
              >
                {part.label}
              </button>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
