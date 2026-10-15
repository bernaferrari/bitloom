import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { tx } from "../i18n";
import {
  FIRST_PIXEL_COPY,
  FIRST_PIXEL_IDS,
  FIRST_PIXEL_STEPS,
  isFirstPixelProject,
  newFirstPixelWatch,
  observeFirstPixel,
} from "../game/firstPixel";
import { EXAMPLES } from "../game/examples";
import { editor, engine, loadProject } from "../state/editor";
import { recordFirstPixelCompleted } from "../state/firstPixelSession";
import { setUserInput } from "../state/inputInteraction";
import { signalView, toggleSignalView } from "../state/signalView";
import { useStore } from "../state/store";
import { openCircuitNavigator } from "./CircuitNavigator";
import { I } from "./icons";
import "./firstPixel.css";

export function FirstPixelPanel() {
  const project = useStore(editor, (s) => s.project);
  return isFirstPixelProject(project) ? <FirstPixelGuide key={project.id} /> : null;
}

function FirstPixelGuide() {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const signals = useStore(signalView, (s) => s.enabled);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const watch = useRef({ id: project.id, value: newFirstPixelWatch() });
  if (watch.current.id !== project.id)
    watch.current = { id: project.id, value: newFirstPixelWatch() };
  const guide = useRef<HTMLElement>(null);
  const [prediction, setPrediction] = useState<"stays" | "follows" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    setPrediction(null);
    setRevealed(false);
    setMinimized(false);
    setFinished(false);
  }, [project.id]);
  const isLesson = isFirstPixelProject(project) && active === project.main;
  const observation = isLesson
    ? observeFirstPixel(engine, project.circuits[active]!, watch.current.value)
    : null;
  const complete = observation?.stage === "complete";
  useEffect(() => {
    if (complete) {
      recordFirstPixelCompleted();
      setFinished(true);
    }
  }, [complete]);
  if (!observation) return null;
  const step = FIRST_PIXEL_STEPS.find((candidate) => candidate.id === observation.stage);
  const achieved = finished || complete;
  const copy = (en: string, pt: string) => (locale === "pt" ? pt : en);
  return (
    <section
      ref={guide}
      className={`cs-first-pixel${minimized ? " cs-first-pixel-mini" : ""}`}
      role="region"
      aria-label="First pixel"
      data-first-pixel-stage={observation.stage}
      data-first-pixel-painted={observation.painted}
    >
      <header>
        <div>
          <span className="cs-first-pixel-eyebrow">
            {copy("A small machine, built by you", "Uma pequena máquina, feita por você")}
          </span>
          <h2>
            {achieved
              ? tx(FIRST_PIXEL_COPY.complete, locale)
              : tx(step?.title ?? FIRST_PIXEL_COPY.name, locale)}
          </h2>
        </div>
        <button
          className="icon-btn"
          type="button"
          aria-expanded={!minimized}
          aria-label={minimized ? "Expand first pixel guide" : "Minimize first pixel guide"}
          onClick={() => setMinimized(!minimized)}
        >
          {minimized ? <I.plus size={17} /> : <I.minus size={17} />}
        </button>
      </header>
      {!minimized && (
        <>
          <ol
            className="cs-first-pixel-steps"
            aria-label={copy("Your discoveries", "Suas descobertas")}
          >
            {FIRST_PIXEL_STEPS.map((item, index) => (
              <li
                key={item.id}
                aria-current={observation.stage === item.id ? "step" : undefined}
                data-done={index < observation.completed}
              >
                <span aria-hidden="true">{index < observation.completed ? "✓" : index + 1}</span>
                {tx(item.title, locale)}
              </li>
            ))}
          </ol>
          <p className="cs-first-pixel-instruction" role="status">
            {achieved
              ? copy(
                  "Your screen has its first stored pixel. Try a prediction, then draw more.",
                  "Sua tela tem o primeiro pixel guardado. Faça uma previsão e depois desenhe mais.",
                )
              : tx(
                  !observation.writeConnected && observation.stage === "store"
                    ? {
                        en: "Reconnect WRITE to the screen’s clock input, then press WRITE.",
                        pt: "Reconecte WRITE à entrada de clock da tela e aperte WRITE.",
                      }
                    : step!.instruction,
                  locale,
                )}
          </p>
          {achieved ? (
            <>
              {!observation.writeConnected && (
                <p className="cs-first-pixel-learning" role="status">
                  {copy(
                    "WRITE is disconnected. Reconnect it to the clock input to store pixels on a button press.",
                    "WRITE está desconectado. Reconecte à entrada de clock para guardar pixels ao apertar o botão.",
                  )}
                </p>
              )}
              <div className="cs-first-pixel-result">
                <div
                  className="cs-first-pixel-display"
                  role="img"
                  aria-label={`${observation.painted} stored ${observation.painted === 1 ? "pixel" : "pixels"}`}
                  style={{ "--pixel-side": observation.size } as CSSProperties}
                >
                  {observation.pixels.slice(0, 256).map((value, index) => (
                    <span key={index} data-lit={value !== 0} />
                  ))}
                </div>
                <p>
                  {copy("This is the screen’s real memory.", "Esta é a memória real da tela.")}
                  <strong>
                    {observation.painted}{" "}
                    {copy(
                      observation.painted === 1 ? "pixel stored" : "pixels stored",
                      observation.painted === 1 ? "pixel guardado" : "pixels guardados",
                    )}
                  </strong>
                </p>
              </div>
              {!revealed && (
                <details className="cs-first-pixel-help">
                  <summary>{copy("Try a prediction", "Faça uma previsão")}</summary>
                  <fieldset className="cs-first-pixel-prediction">
                    <legend>
                      {copy(
                        "Before you try: turn SIGNAL off. What happens?",
                        "Antes de testar: desligue SIGNAL. O que acontece?",
                      )}
                    </legend>
                    <label>
                      <input
                        type="radio"
                        name={`pixel-prediction-${project.id}`}
                        checked={prediction === "stays"}
                        onChange={() => setPrediction("stays")}
                      />
                      {copy("The pixel stays", "O pixel fica")}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`pixel-prediction-${project.id}`}
                        checked={prediction === "follows"}
                        onChange={() => setPrediction("follows")}
                      />
                      {copy("The pixel turns off too", "O pixel também apaga")}
                    </label>
                    <button
                      type="button"
                      className="btn"
                      disabled={
                        !prediction ||
                        !observation.lightConnected ||
                        !observation.colorConnected ||
                        !observation.writeConnected
                      }
                      onClick={() => {
                        setUserInput(FIRST_PIXEL_IDS.signal, 0);
                        setRevealed(true);
                        if (guide.current) guide.current.scrollTop = 0;
                      }}
                    >
                      {copy("Try it on my circuit", "Testar no meu circuito")}
                    </button>
                  </fieldset>
                </details>
              )}
              {revealed && (
                <p className="cs-first-pixel-learning">
                  {copy(
                    "The light follows SIGNAL immediately. The stored pixel waits for WRITE. That difference is memory.",
                    "A luz segue SIGNAL imediatamente. O pixel guardado espera WRITE. Essa diferença é memória.",
                  )}
                </p>
              )}
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const example = EXAMPLES.find((entry) => entry.id === "gpu")!;
                  loadProject(example.build());
                  editor.set({ running: true, speed: example.speed ?? 250 });
                }}
              >
                {copy("Explore a pixel machine", "Explore uma máquina de pixels")}{" "}
                <I.arrowRight size={15} />
              </button>
            </>
          ) : (
            <p className="cs-first-pixel-learning">{tx(step!.learned, locale)}</p>
          )}
          <div className="cs-first-pixel-tools">
            <button type="button" className="btn ghost" onClick={openCircuitNavigator}>
              <I.layers size={15} />
              {copy("Connect with keyboard", "Conectar pelo teclado")}
            </button>
            {!signals && (
              <button type="button" className="btn ghost" onClick={toggleSignalView}>
                {copy("Show signals", "Mostrar sinais")}
              </button>
            )}
          </div>
          <details className="cs-first-pixel-help">
            <summary>{copy("How do I connect?", "Como conectar?")}</summary>
            <p>
              {copy(
                "Drag from SIGNAL’s output to LIGHT’s input. Later, drag from that same output to C on the screen. You can also connect ports in the Circuit navigator, in any view.",
                "Arraste da saída de SIGNAL até a entrada de LIGHT. Depois, arraste da mesma saída até C na tela. Você também pode conectar as portas no navegador de circuitos, em qualquer vista.",
              )}
            </p>
          </details>
        </>
      )}
    </section>
  );
}
