import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { tx } from "../i18n";
import {
  FIRST_PIXEL_COPY,
  FIRST_PIXEL_IDS,
  FIRST_PIXEL_STEPS,
  isFirstPixelProject,
  newFirstPixelWatch,
  observeFirstPixel,
} from "../game/firstPixel";
import { firstPixelText } from "../game/firstPixelCopy";
import { pictureText } from "../game/pictureCopy";
import { editor, engine, enterChip, undo } from "../state/editor";
import { startPictureActivity } from "../state/pictureActivity";
import { introduceFirstPixelDisplay, recordFirstPixelCompleted, FIRST_CONTROLLER_IDS, isFirstControllerProject, packageFirstController, startFirstController } from "../state/firstPixelSession";
import { ShareButton } from "./share/SharePopover";
import { startPlacing } from "./game/placing";
import { setUserInput } from "../state/inputInteraction";
import { signalView, toggleSignalView } from "../state/signalView";
import { useStore } from "../state/store";
import { openCircuitNavigator } from "./CircuitNavigator";
import { rememberModalOpener } from "./useModalDialog";
import { I } from "./icons";
import { PinPulse, PressPulse, partWorld, pinWorld } from "./game/TutorialPulse";
import { useT } from "./useT";
import "./game/gameClear.css";
import "./firstPixel.css";

export function FirstPixelPanel() {
  const project = useStore(editor, (s) => s.project);
  return isFirstPixelProject(project) ? <FirstPixelGuide key={project.id} /> : isFirstControllerProject(project) ? <FirstControllerGuide key={project.id} /> : null;
}

function FirstPixelGuide() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const signals = useStore(signalView, (s) => s.enabled);
  const canUndo = useStore(editor, (s) => s.past.length > 0);
  const view = useStore(editor, (s) => s.view);
  const placing = useStore(editor, (s) => !!s.placing);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const watch = useRef({ id: project.id, value: newFirstPixelWatch() });
  if (watch.current.id !== project.id)
    watch.current = { id: project.id, value: newFirstPixelWatch() };
  const guide = useRef<HTMLElement>(null);
  const navigatorButton = useRef<HTMLButtonElement>(null);
  const detailsId = useId();
  const [prediction, setPrediction] = useState<"stays" | "follows" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [predictionPixels, setPredictionPixels] = useState<number[] | null>(null);
  const [predictionChanged, setPredictionChanged] = useState(false);
  // Begin with one task on every screen; supporting explanations remain available.
  const [minimized, setMinimized] = useState(true);
  const [finished, setFinished] = useState(false);
  const [launchError, setLaunchError] = useState(false);
  useEffect(() => {
    setPrediction(null);
    setRevealed(false);
    setPredictionPixels(null);
    setPredictionChanged(false);
    setMinimized(true);
    setFinished(false);
    setLaunchError(false);
  }, [project.id]);
  const isLesson = isFirstPixelProject(project) && active === project.main;
  const observation = isLesson
    ? observeFirstPixel(engine, project.circuits[active]!, watch.current.value)
    : null;
  const complete = observation?.stage === "complete";
  useEffect(() => {
    if (!predictionPixels || !observation) return;
    if (observation.repair || !observation.lightConnected || !observation.colorConnected || !observation.writeConnected) {
      setPredictionPixels(null);
      return;
    }
    if (observation.lightLit || observation.color !== 0) return;
    const retained = predictionPixels.length === observation.pixels.length && predictionPixels.every((value, index) => value === observation.pixels[index]);
    setRevealed(retained);
    setPredictionChanged(!retained);
    setPredictionPixels(null);
  }, [predictionPixels, observation]);
  const instructionKey = `${observation?.stage}:${JSON.stringify(observation?.repair)}`;
  useEffect(() => {
    // Keep the next instruction visible after returning from wiring, without moving keyboard focus.
    if (guide.current) guide.current.scrollTop = 0;
  }, [instructionKey]);
  useEffect(() => {
    if (complete) {
      recordFirstPixelCompleted();
      setFinished(true);
    }
  }, [complete]);
  if (!observation) return null;
  const step = FIRST_PIXEL_STEPS.find((candidate) => candidate.id === observation.stage);
  const achieved = finished || complete;
  const text = (key: Parameters<typeof firstPixelText>[1], vars?: Record<string, string | number>) => firstPixelText(locale, key, vars);
  const repair = observation.repair;
  const predictionReady = !repair && observation.painted > 0 && observation.lightLit && observation.colorConnected && observation.writeConnected;
  const predictionHint = predictionPixels ? text("predictionPending") : predictionChanged ? text("predictionChanged") : observation.painted === 0 ? text("preparePixel") : !observation.lightLit ? text("prepareSignal") : null;
  const repairText = repair
    ? repair.kind === "missing" ? text("repairMissing", { name: repair.name })
      : repair.kind === "address" ? text("repairAddress", { pin: repair.pin, bits: repair.bits })
      : text(repair.kind === "write" ? "repairWrite" : repair.kind === "enable" ? "repairEnable" : "repairColor")
    : null;
  const connection = !repair && !achieved && observation.stage === "light" && !observation.lightConnected
    ? { from: "SIGNAL", to: "LIGHT" }
    : !repair && !achieved && observation.stage === "branch" ? { from: "SIGNAL", to: "PIXELS · C" }
    : null;
  // Show, don't tell: the exact pin to drag from pulses on the board, the drop pin is ringed.
  const hop = connection && view === "2d" && !placing
    ? {
        from: pinWorld(project, { part: FIRST_PIXEL_IDS.signal, pin: "o" }),
        to: pinWorld(project, observation.stage === "light" ? { part: FIRST_PIXEL_IDS.light, pin: "i" } : { part: FIRST_PIXEL_IDS.screen, pin: "c" }),
      }
    : null;
  // The last discovery is a press, not a wire: point at WRITE the same way.
  const press = !repair && !achieved && observation.stage === "store" && view === "2d" && !placing ? partWorld(project, FIRST_PIXEL_IDS.write) : null;
  const inspectRepair = () => {
    if (!repair || repair.kind === "missing") return;
    const current = editor.get();
    // Do not navigate a stale guide after another project has opened.
    if (current.project.id !== project.id || current.active !== active || !current.project.circuits[active]?.parts.some((part) => part.id === repair.part)) return;
    editor.set({ selection: [repair.part] });
    // The repair action disappears once fixed; return to the guide’s durable wiring control.
    rememberModalOpener(navigatorButton.current);
    openCircuitNavigator();
  };
  return (
    <>
    {hop?.from && hop.to && <PinPulse from={hop.from} to={hop.to} />}
    {press && <PressPulse box={press} label={t("tutorial.pressWrite")} />}
    <section
      ref={guide}
      className={`cs-first-pixel${minimized ? " cs-first-pixel-mini" : ""}`}
      role="region"
      aria-label={text("region")}
      data-first-pixel-stage={observation.stage}
      data-first-pixel-painted={observation.painted}
    >
      <header>
        <div>
          <span className="cs-first-pixel-eyebrow">
            {text("progress", { n: achieved ? observation.total : Math.min(observation.completed + 1, observation.total), total: observation.total })}
          </span>
          <h2>
            {achieved
              ? tx(FIRST_PIXEL_COPY.complete, locale)
              : observation.stage === "extend" ? text("lightSuccess")
              : tx(step?.title ?? FIRST_PIXEL_COPY.name, locale)}
          </h2>
        </div>
        <button
          className="icon-btn cs-first-pixel-details-toggle"
          type="button"
          aria-expanded={!minimized}
          aria-controls={detailsId}
          aria-label={text(minimized ? "expand" : "minimize")}
          title={text(minimized ? "expand" : "minimize")}
          onClick={() => setMinimized(!minimized)}
        >
          <I.chevronDown size={18} aria-hidden="true" />
        </button>
      </header>
          <p className="cs-first-pixel-instruction" role="status">
            {repairText ?? (achieved && observation.stage === "complete"
              ? text("achieved")
              : observation.stage === "extend" ? text("extendInstruction")
              : observation.stage === "light" && observation.lightConnected ? text("turnSignalOn")
              : tx(step?.instruction ?? FIRST_PIXEL_COPY.explore, locale))}
          </p>
      {connection && (
        <div className="cs-first-pixel-connection">
          <div role="group" aria-label={text("connection", connection)}>
            <strong>{connection.from}</strong>
            <I.arrowRight size={16} aria-hidden="true" />
            <strong>{connection.to}</strong>
          </div>
        </div>
      )}
          {repair && (
            <div className="cs-first-pixel-tools">
              {repair.kind === "missing" || repair.kind === "color" ? canUndo && (
                <button type="button" className="btn" onClick={() => { undo(); navigatorButton.current?.focus(); }}>{text("undo")}</button>
              ) : (
                <button type="button" className="btn" onClick={inspectRepair}>
                  {text("inspect", { name: "PIXELS" })}
                </button>
              )}
            </div>
          )}
      {achieved && (
              <div className="cs-first-pixel-result">
                <div
                  className="cs-first-pixel-display"
                  role="img"
                  aria-label={text(observation.painted === 1 ? "oneStored" : "manyStored", { n: observation.painted })}
                  style={{ "--pixel-side": observation.size, "--pixel-gap": observation.size > 8 ? "1px" : "3px" } as CSSProperties}
                >
                  {observation.pixels.map((value, index) => (
                    <span key={index} data-lit={value !== 0} />
                  ))}
                </div>
                <p>
                  {text("memory")}
                  <strong>
                    {text(observation.painted === 1 ? "oneStored" : "manyStored", { n: observation.painted })}
                  </strong>
                </p>
              </div>
      )}
      <div className="cs-first-pixel-actions">
        {observation.stage === "extend" && !repair && (
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (introduceFirstPixelDisplay(project.id)) navigatorButton.current?.focus();
            }}
          >
            {text("continueScreen")} <I.arrowRight size={15} aria-hidden="true" />
          </button>
        )}
        {achieved && (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setLaunchError(!startPictureActivity());
                }}
              >
                {pictureText(locale, "title")}{" "}
                <I.arrowRight size={15} aria-hidden="true" />
              </button>
        )}
        {achieved && (
          <button type="button" className="btn" onClick={() => setLaunchError(!startFirstController(project.id))}>
            {text("makeLock")}
          </button>
        )}
        {/* Only while a wire is the task: once you only press or explore, it is noise. */}
        {(connection || repair) && (
          <button
            ref={navigatorButton}
            type="button"
            className="btn ghost cs-first-pixel-keys"
            aria-haspopup="dialog"
            onClick={openCircuitNavigator}
          >
            <I.layers size={15} aria-hidden="true" /> {text("keyboard")}
          </button>
        )}
      </div>
      {launchError && <p className="cs-first-pixel-learning" role="alert">{pictureText(locale, "storage")}</p>}
      {achieved && (
        <>
              {!revealed && (
                <details className="cs-first-pixel-help">
                  <summary>{text("predict")}</summary>
                  <fieldset className="cs-first-pixel-prediction">
                    <legend>
                      {text("question")}
                    </legend>
                    {predictionHint && <p className="cs-first-pixel-learning" id={`prediction-hint-${project.id}`} role="status">{predictionHint}</p>}
                    <label>
                      <input
                        type="radio"
                        name={`pixel-prediction-${project.id}`}
                        checked={prediction === "stays"}
                        onChange={() => setPrediction("stays")}
                      />
                      {text("stays")}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`pixel-prediction-${project.id}`}
                        checked={prediction === "follows"}
                        onChange={() => setPrediction("follows")}
                      />
                      {text("follows")}
                    </label>
                    <button
                      type="button"
                      className="btn"
                      disabled={!prediction || !predictionReady || !!predictionPixels}
                      aria-describedby={predictionHint ? `prediction-hint-${project.id}` : undefined}
                      onClick={() => {
                        const current = editor.get();
                        if (current.project.id !== project.id || current.active !== active || !prediction) return;
                        const live = observeFirstPixel(engine, current.project.circuits[active]!, watch.current.value);
                        if (live.repair || !live.lightLit || live.painted === 0 || !live.colorConnected || !live.writeConnected) return;
                        setPredictionPixels(live.pixels);
                        setPredictionChanged(false);
                        setUserInput(FIRST_PIXEL_IDS.signal, 0);
                        if (guide.current) guide.current.scrollTop = 0;
                      }}
                    >
                      {text("tryCircuit")}
                    </button>
                  </fieldset>
                </details>
              )}
              {revealed && (
                <p className="cs-first-pixel-learning">
                  {text("reveal")}
                </p>
              )}
        </>
      )}
      <div id={detailsId} className="cs-first-pixel-details" hidden={minimized}>
          <ol
            className="cs-first-pixel-steps"
            aria-label={text("discoveries")}
          >
            {FIRST_PIXEL_STEPS.filter((_, index) => achieved || index <= observation.completed).map((item, index) => (
              <li
                key={item.id}
                aria-current={!achieved && observation.stage === item.id ? "step" : undefined}
                data-done={achieved || index < observation.completed}
              >
                <span aria-hidden="true">{achieved || index < observation.completed ? "✓" : index + 1}</span>
                {tx(item.title, locale)}
              </li>
            ))}
          </ol>
        {!achieved && (
          <details className="cs-first-pixel-help">
            <summary>{text("why")}</summary>
            <p className="cs-first-pixel-learning">{tx(step?.learned ?? (observation.stage === "extend" ? FIRST_PIXEL_STEPS[0]!.learned : FIRST_PIXEL_COPY.explore), locale)}</p>
          </details>
        )}
        {!signals && (
          <button type="button" className="btn ghost" onClick={toggleSignalView}>{text("showSignals")}</button>
        )}
          <details className="cs-first-pixel-help">
            <summary>{text("howConnect")}</summary>
            <p>
              {text("connectionHelp")}
            </p>
          </details>
      </div>
    </section>
    </>
  );
}


/** The same board, now used to invent a reusable device rather than pass another check. */
function FirstControllerGuide() {
  const project = useStore(editor, state => state.project);
  const active = useStore(editor, state => state.active);
  const locale = useStore(editor, state => state.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  if (active !== project.main) return null;
  const text = (key: Parameters<typeof firstPixelText>[1]) => firstPixelText(locale, key);
  const circuit = project.circuits[active]!;
  const chip = circuit.parts.find(part => part.kind === "chip" && project.circuits[String(part.props.circuit)]?.parts.some(inner => inner.id === FIRST_CONTROLLER_IDS.gate));
  const definition = chip ? project.circuits[String(chip.props.circuit)] : undefined;
  const output = engine.value(engine.netAt(FIRST_CONTROLLER_IDS.output, "i", "in"), 1);
  const unlocked = !output.u && output.v === 1;
  return <section className="cs-first-pixel cs-first-pixel-mini" aria-label={text("lockTitle")}>
    <header><div><span className="cs-first-pixel-eyebrow">{text("lockOptional")}</span><h2>{text("lockTitle")}</h2></div></header>
    <p className="cs-first-pixel-instruction" role="status">{text(chip ? "lockPackaged" : unlocked ? "lockWorking" : "lockTry")}</p>
    <div className="cs-first-pixel-actions">
      {!chip && <button type="button" className="btn primary" disabled={!unlocked} onClick={() => packageFirstController(project.id)}>{text("packageLock")}</button>}
      {chip && definition && <>
        <button type="button" className="btn primary" onClick={() => startPlacing({ kind: "chip", chip: definition })}>{text("placeAnother")}</button>
        <button type="button" className="btn" onClick={() => enterChip(chip.id)}>{text("lookInside")}</button>
        <ShareButton />
      </>}
    </div>
  </section>;
}
