import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { partLabel } from "../i18n";
import { LIBRARY, partGeom, partName, mask } from "../model/library";
import type { Part, PinRef } from "../model/types";
import { commit, connect, editor, engine, undo, redo } from "../state/editor";
import { setUserInput } from "../state/inputInteraction";
import { createStore, useStore } from "../state/store";
import { observedPinValue } from "../render/signalPresentation";
import { signalDisplay } from "../render/signalPresentation";
import { useModalDialog } from "./useModalDialog";
import { I } from "./icons";
import { navigatorText } from "./circuitNavigatorCopy";
import "./circuitNavigator.css";
import { assessConnection, resolveConnectionPort } from "../model/connection";
import { connectionMessage, connectionPinLabel } from "./connectionCopy";

const navigation = createStore({ open: false });
export const openCircuitNavigator = () => navigation.set({ open: true });
export function CircuitNavigatorButton() {
  const locale = useStore(editor, (s) => s.locale);
  return (
    <button
      type="button"
      className="icon-btn tip cs-navigator-trigger"
      aria-label={navigatorText(locale, "title")}
      aria-haspopup="dialog"
      data-tip={navigatorText(locale, "trigger")}
      onClick={openCircuitNavigator}
    >
      <I.layers size={17} />
    </button>
  );
}

/** A native-control path to the same selection, input and wiring actions as the canvas. */
export function CircuitNavigator() {
  const open = useStore(navigation, (s) => s.open);
  return open ? <CircuitNavigatorContent /> : null;
}

function CircuitNavigatorContent() {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const selection = useStore(editor, (s) => s.selection);
  const locale = useStore(editor, (s) => s.locale);
  const past = useStore(editor, (s) => s.past.length);
  const future = useStore(editor, (s) => s.future.length);
  const copy = (key: Parameters<typeof navigatorText>[1], vars?: Record<string, string | number>) => navigatorText(locale, key, vars);
  const widthLabel = (width: number) => copy(width === 1 ? "bit" : "bits", { n: width });
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const circuit = project.circuits[active]!;
  const [source, setSource] = useState<PinRef | null>(null);
  const [message, setMessage] = useState("");
  const close = () => navigation.set({ open: false });
  const modal = useModalDialog(true, close);
  const id = useId();
  const componentSelect = useRef<HTMLSelectElement>(null);
  const focusComponent = () => componentSelect.current?.focus();
  useEffect(() => {
    setSource(null);
    setMessage("");
  }, [project.id, active]);
  const part = circuit.parts.find((candidate) => candidate.id === selection[0]) ?? circuit.parts[0];
  const pins = part ? partGeom(part, project).pins : [];
  const sourcePort = source && resolveConnectionPort(project, circuit, source);
  const sourcePin = sourcePort?.pin.dir === "out" ? sourcePort.pin : undefined;
  const numberWidth = pins.find((pin) => pin.dir === "out")?.width ?? 1;
  const widthMismatch = !!sourcePin && pins.some((pin) => pin.dir === "in" && pin.width !== sourcePin.width);
  const typeOf = (component: Part) => component.kind === "chip"
    ? copy("chip")
    : partLabel(locale, component.kind, LIBRARY[component.kind]?.name ?? component.kind);
  const nameOf = (partId: string) => {
    const component = circuit.parts.find((candidate) => candidate.id === partId);
    return (
      component?.label ||
      (component && (component.kind === "chip" ? partName(component, project) : typeOf(component))) ||
      partId
    );
  };
  const sourceName = sourcePort && `${nameOf(sourcePort.part.id)} · ${connectionPinLabel(locale, sourcePort)}`;
  return (
    <dialog
      ref={modal}
      className="scrim cs-native-modal"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section className="dialog cs-navigator-dialog">
        <header className="cs-navigator-heading">
          <h2 id={`${id}-title`}>{copy("title")}</h2>
          <button
            type="button"
            className="icon-btn"
            aria-label={copy("close")}
            onClick={close}
          >
            <I.x size={18} />
          </button>
        </header>
        <p className="hint">
          {copy("instructions")}
        </p>
        <label htmlFor={`${id}-part`}>{copy("component")}</label>
        <select
          id={`${id}-part`}
          ref={componentSelect}
          className="field"
          data-modal-autofocus
          value={part?.id ?? ""}
          onChange={(event) => editor.set({ selection: [event.target.value] })}
        >
          {!circuit.parts.length && <option value="">{copy("empty")}</option>}
          {circuit.parts.map((component, index) => (
            <option value={component.id} key={component.id}>
              {index + 1}. {nameOf(component.id)} ·{" "}
              {typeOf(component)}
            </option>
          ))}
        </select>
        {part && (
          <>
            {engine.inputIsDriven(part.id) && <p className="hint">{copy("driven")}</p>}
            {(part.kind === "switch" || part.kind === "button") && !engine.inputIsDriven(part.id) && (
              <button
                type="button"
                className="btn cs-navigator-input"
                onClick={() => {
                  if (part.kind === "button") {
                    setUserInput(part.id, 1);
                    setUserInput(part.id, 0);
                    setMessage(copy("pulsed", { part: nameOf(part.id) }));
                  } else setUserInput(part.id, engine.getInput(part.id) ? 0 : 1);
                }}
              >
                {copy(part.kind === "button" ? "pulse" : "toggle")} {nameOf(part.id)} ·{" "}
                {engine.getInput(part.id) ?? 0}
              </button>
            )}
            {part.kind === "number" && !engine.inputIsDriven(part.id) && (
              <label className="cs-navigator-number">
                {copy("inputValue")}
                <input
                  className="field"
                  type="number"
                  min={0}
                  max={mask(numberWidth)}
                  value={engine.getInput(part.id) ?? 0}
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    if (Number.isFinite(value))
                      setUserInput(
                        part.id,
                        Math.max(0, Math.min(mask(numberWidth), Math.trunc(value))),
                      );
                  }}
                />
              </label>
            )}
            {sourcePin && (
              <div className="cs-navigator-source">
                <span>
                  {copy("wireFrom")} <strong>{sourceName}</strong> · {widthLabel(sourcePin.width)}
                </span>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    setSource(null);
                    focusComponent();
                  }}
                >
                  {copy("cancelWire")}
                </button>
              </div>
            )}
            {widthMismatch && (
              <p id={`${id}-width-hint`} className="hint cs-navigator-width-hint">
                {copy("widthHint", { width: widthLabel(sourcePin!.width) })}
              </p>
            )}
            <ul className="cs-navigator-ports">
              {pins.map((pin, pinIndex) => {
                const value = observedPinValue(engine, part.id, pin);
                const display = signalDisplay(value.v, value.u, pin.width);
                const wire =
                  pin.dir === "in"
                    ? circuit.wires.find(
                        (candidate) => candidate.to.part === part.id && candidate.to.pin === pin.id,
                      )
                    : undefined;
                const assessment = source && pin.dir === "in" ? assessConnection(project, circuit, source, { part: part.id, pin: pin.id }) : null;
                const compatible = !!assessment?.ok;
                const alreadyConnected = assessment?.status === "already-connected";
                const connectionHint = assessment && assessment.status !== "connect" ? connectionMessage(locale, assessment,
                  assessment.replaces.flatMap((wire) => {
                    const port = resolveConnectionPort(project, circuit, wire.from);
                    return port ? [port] : [];
                  }),
                ) : null;
                const connectionHintId = `${id}-connection-${pinIndex}`;
                const visiblePort = assessment?.b ?? resolveConnectionPort(project, circuit, { part: part.id, pin: pin.id });
                const portLabel = visiblePort ? connectionPinLabel(locale, visiblePort) : pin.label || pin.id;
                const driverPort = wire && resolveConnectionPort(project, circuit, wire.from);
                return (
                  <li key={pin.id}>
                    <div>
                      <strong>{portLabel}</strong>
                      <span>
                        {copy(pin.dir === "in" ? "input" : "output")} · {widthLabel(pin.width)}
                      </span>
                      {wire && (
                        <small>
                          {copy("from", { part: nameOf(wire.from.part), pin: driverPort ? connectionPinLabel(locale, driverPort) : wire.from.pin })}
                        </small>
                      )}
                      {connectionHint && <small id={connectionHintId}>{connectionHint}</small>}
                    </div>
                    <output
                      aria-live="off"
                      aria-label={copy("valueLabel", { part: nameOf(part.id), pin: portLabel })}
                    >
                      {display.text}
                    </output>
                    {pin.dir === "out" ? (
                      <button
                        type="button"
                        className="btn"
                        aria-label={copy("startAt", { part: nameOf(part.id), pin: portLabel })}
                        onClick={() => {
                          setSource({ part: part.id, pin: pin.id });
                          setMessage(
                            copy("chooseDestination"),
                          );
                          focusComponent();
                        }}
                      >
                        {copy("startWire")}
                      </button>
                    ) : (
                      <>
                        {sourcePin && (
                          <button
                            type="button"
                            className="btn"
                            disabled={!compatible || alreadyConnected}
                            aria-describedby={[
                              assessment?.status === "width-mismatch" ? `${id}-width-hint` : null,
                              connectionHint ? connectionHintId : null,
                            ].filter(Boolean).join(" ") || undefined}
                            aria-label={copy(alreadyConnected ? "alreadyTo" : wire ? "replaceTo" : "connectTo", { part: nameOf(part.id), pin: portLabel })}
                            onClick={() => {
                              if (!source || !compatible || alreadyConnected) return;
                              const latest = editor.get();
                              const current = latest.project.circuits[latest.active];
                              if (!current || latest.project.id !== project.id || latest.active !== active) {
                                setSource(null);
                                setMessage(copy("changed"));
                                focusComponent();
                                return;
                              }
                              const checked = assessConnection(latest.project, current, source, { part: part.id, pin: pin.id });
                              if (!checked.ok || checked.status === "already-connected") {
                                setMessage(connectionMessage(locale, checked));
                                if (!checked.a || checked.a.pin.dir !== "out" || checked.status === "already-connected") setSource(null);
                                focusComponent();
                                return;
                              }
                              if (
                                connect(
                                  { ...source, dir: "out" },
                                  { part: part.id, pin: pin.id, dir: "in" },
                                )
                              ) {
                                setMessage(
                                  copy("connected", { source: sourceName || "", part: nameOf(part.id), pin: connectionPinLabel(locale, checked.to!) }),
                                );
                                setSource(null);
                                focusComponent();
                              } else setMessage(copy("failed"));
                            }}
                          >
                            {copy(alreadyConnected ? "connectedState" : wire ? "replaceConnection" : "connectHere")}
                          </button>
                        )}
                        {wire && !sourcePin && (
                          <button
                            type="button"
                            className="btn ghost"
                            aria-label={copy("disconnectLabel", { part: nameOf(part.id), pin: portLabel })}
                            onClick={() => {
                              commit((current) => ({
                                ...current,
                                wires: current.wires.filter(
                                  (candidate) => candidate.id !== wire.id,
                                ),
                              }));
                              setMessage(
                                copy("disconnected", { part: nameOf(part.id), pin: portLabel }),
                              );
                              focusComponent();
                            }}
                          >
                            {copy("disconnect")}
                          </button>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="hint cs-navigator-message" role="status">
          {message ||
            copy("liveHint")}
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn ghost"
            disabled={!past}
            onClick={() => {
              undo();
              setMessage(copy("undid"));
            }}
          >
            {copy("undo")}
          </button>
          <button
            type="button"
            className="btn ghost"
            disabled={!future}
            onClick={() => {
              redo();
              setMessage(copy("redid"));
            }}
          >
            {copy("redo")}
          </button>
          <button type="button" className="btn primary" onClick={close}>
            {copy("back")}
          </button>
        </div>
      </section>
    </dialog>
  );
}
