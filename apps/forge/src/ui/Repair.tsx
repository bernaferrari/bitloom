import { tx } from "../i18n";
import { machineText } from "./machineText";
import { openMachine, machineTitle, updateConsole } from "../state/consoleSession";
import { useEffect, useMemo, useRef, useState } from "react";
import { repairProject, repairRows, type RepairGate } from "../game/repairAdder";
import { editor, engine, loadProject } from "../state/editor";
import { useStore } from "../state/store";
import { openStarter } from "../state/starter";
import { I } from "./icons";
import { levelById } from "../game/levels";
import { startLevel } from "../state/startLevel";
import { repairCopy } from "./repairCopy";
import "./repair.css";

const gates: RepairGate[] = ["or", "and", "xor", "nor", "nand", "xnor"];
const alphabet = "abcdef";
const segments = ["abcdef", "bc", "abdeg", "abcdg"];
function Digit({ value }: { value: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 42 72">
      {["M8 5H34", "M37 9V32", "M37 40V63", "M8 67H34", "M5 40V63", "M5 9V32", "M8 36H34"].map(
        (d, i) => (
          <path
            key={d}
            d={d}
            stroke="currentColor"
            strokeWidth={6.5}
            strokeLinecap="square"
            opacity={segments[value]?.includes("abcdefg"[i]!) ? 1 : 0.075}
          />
        ),
      )}
    </svg>
  );
}

function Gate({ gate }: { gate: RepairGate }) {
  const and = gate.endsWith("and"),
    invert = gate.startsWith("n") || gate === "xnor";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
    >
      <path d="M0 17H22M0 43H22M67 30H88" />
      <path
        fill="var(--gate-face)"
        d={and ? "M16 4H42A26 26 0 0 1 42 56H16Z" : "M12 4Q35 30 12 56Q56 56 70 30Q56 4 12 4Z"}
      />
      {gate.startsWith("x") && <path d="M5 4Q28 30 5 56" />}
      {invert && <circle cx="74" cy="30" r="5" fill="var(--gate-face)" />}
    </svg>
  );
}

export default function Repair() {
  const run = useStore(editor, (s) => s.repairRun);
  return <Bench key={run} run={run} />;
}
function Bench({ run }: { run?: string }) {
  const locale = useStore(editor, (s) => s.locale);
  const t = repairCopy(locale);
  const initial = run
    ? Array.from(run.slice(1), (v) => gates[alphabet.indexOf(v)]!)
    : ["or" as const];
  const [history, setHistory] = useState<RepairGate[]>(initial);
  const [step, moveStep] = useState(initial.length - 1);
  const [editing, setEditing] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  function setStep(next: number) {
    moveStep(next);
    setEditing(false);
    setHint(false);
    setAnswer(null);
  }
  const [index, showRow] = useState(Number(run?.[0] ?? 3));
  function setIndex(next: number) {
    showRow(next);
    setAnswer(null);
  }
  const [trace, setTrace] = useState<"sum" | "carry" | null>(null);
  const [hint, setHint] = useState(false);
  const [link, setLink] = useState("");
  const [menuLink, setMenuLink] = useState(false);
  const [copied, setCopied] = useState("");
  const gate = history[step]!;
  const project = useMemo(() => repairProject(gate, locale), [gate, locale]);
  const rows = useMemo(() => repairRows(project), [project]);
  // Preview a single output bit without changing either the document or the undo history.
  const previews = useMemo(
    () =>
      new Map(
        gates.map(
          (candidate) =>
            [candidate, repairRows(repairProject(candidate, locale)).map((r) => r.sum)] as const,
        ),
      ),
    [locale],
  );
  const row = rows[index]!;
  const passes = rows.filter((r) => r.pass).length;
  const isExtra = gates.indexOf(gate) >= 3;
  const choices = advanced || isExtra ? gates : gates.slice(0, 3);
  const changed = history.length > 1;
  const previous = history[step - 1];
  const solved = passes === 4;
  // Alternate B and A to visit every input pair, changing one switch at a time.
  const flip = row.a === row.b ? 1 : 2;
  const target = rows[index ^ flip]!;
  const predicting = solved && !editing;
  const question = t.flip.replace("{pin}", flip === 1 ? "B" : "A");
  const offline = location.protocol === "file:";
  const machine = useStore(editor, (s) => s.machineMode === "repair");
  useEffect(() => {
    if (solved && !run) updateConsole({ fixed: true });
  }, [solved, run]);
  const sumKey = useRef<HTMLButtonElement>(null);
  const prediction = useRef<HTMLDivElement>(null);
  function focusPrediction() {
    requestAnimationFrame(() => prediction.current?.querySelector("button")?.focus());
  }
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(""), 2000);
    return () => clearTimeout(id);
  }, [copied]);
  function change(g: RepairGate) {
    if (g === gate) return;
    const next = [...history.slice(0, step + 1), g].slice(-64);
    setHistory(next);
    setStep(next.length - 1);
    setTrace("sum");
  }
  function reset() {
    setAdvanced(false);
    setHistory(["or"]);
    setIndex(3);
    setStep(0);
    setTrace(null);
    setHint(false);
    setLink("");
    setCopied("");
  }
  async function share(replay: boolean) {
    const url = new URL(location.href);
    url.hash =
      "/repair" +
      (replay
        ? "/" +
          index +
          history
            .slice(0, step + 1)
            .map((g) => alphabet[gates.indexOf(g)])
            .join("")
        : "");
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(replay ? "run" : "start");
      setLink("");
    } catch {
      setLink(url.href);
      setMenuLink(!replay || machine);
    }
  }
  function buildPower() {
    updateConsole({ fixed: true });
    startLevel(levelById("wire")!, true);
  }
  function edit() {
    loadProject(project);
    engine.setInput("repair-a", row.a);
    engine.setInput("repair-b", row.b);
  }
  const showTrace = () => {
    setTrace("sum");
    if (solved) {
      setEditing(true);
      setAnswer(null);
      setHint(false);
    }
    requestAnimationFrame(() => sumKey.current?.focus({ preventScroll: true }));
  };
  const traceText = row.pass ? t.correct : row.sum ? t.wrong : t.missing;
  return (
    <main data-repair="" data-solved={solved}>
      <header>
        {machine && solved ? (
          <span data-repair-complete="">
            <I.check size={18} />
            4/4 {t.passed}
          </span>
        ) : (
          <button type="button" onClick={machine ? openMachine : openStarter}>
            <I.arrowLeft size={18} />
            {machine ? machineTitle[locale] : t.back}
          </button>
        )}
        <b>Bitloom</b>
        <button type="button" popoverTarget="repair-tools" aria-label={t.tools} title={t.tools}>
          <I.more size={22} />
        </button>
        <div id="repair-tools" popover="auto" data-repair-tools="">
          <button type="button" onClick={edit}>
            <I.chip />
            {t.open}
          </button>
          <button
            type="button"
            popoverTarget="repair-tools"
            popoverTargetAction="hide"
            onClick={reset}
          >
            <I.reset />
            {t.reset}
          </button>
          {!offline && (
            <button type="button" onClick={() => share(false)}>
              <I.share size={17} />
              {copied === "start" ? t.copied : t.share}
            </button>
          )}
          {!offline && solved && machine && (
            <button type="button" onClick={() => share(true)}>
              <I.share />
              {copied === "run" ? t.copied : t.replay}
            </button>
          )}
          {link && menuLink && (
            <label data-copy="">
              {t.copy}
              <input value={link} readOnly onFocus={(e) => e.target.select()} />
            </label>
          )}
        </div>
      </header>
      <section data-workspace="">
        <div data-heading="" aria-live="polite">
          <h1>{solved ? t.solved : t.title}</h1>
          <p data-reserve={solved ? t.prompt : t.success}>
            <span>{solved ? t.success : t.prompt}</span>
          </p>
        </div>
        <div data-bench="">
          <section data-calc="" aria-label={t.cases}>
            <div data-brand="">
              <b>Bitloom</b>
              <span aria-hidden="true" />
            </div>
            <button
              type="button"
              data-display=""
              data-trace-key=""
              aria-pressed={!!trace}
              onClick={() => setTrace(trace ? null : "sum")}
              aria-label={row.a + " + " + row.b + " = " + row.actual + ". " + t.trace}
            >
              <span>
                <Digit value={row.a} />+<Digit value={row.b} />=
                <strong data-pass={row.pass}>
                  <Digit value={row.actual} />
                </strong>
              </span>
              <small>
                <I.route />
                {t.trace}
              </small>
            </button>
            <div data-legend="">
              {t.cases}
              <span>
                {passes}/4 {t.passed}
              </span>
            </div>
            <div data-keys="">
              {rows.map((r, i) => (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === index}
                  data-pass={r.pass}
                  onClick={() => setIndex(i)}
                >
                  {r.a} + {r.b}
                  <span>{r.pass ? "✓" : "×"}</span>
                </button>
              ))}
            </div>
          </section>
          <section data-board="">
            <div data-bar="">
              <h2>{t.inside}</h2>
              {changed && (
                <div data-gate-history="">
                  <button
                    type="button"
                    title={t.undo}
                    aria-label={t.undo}
                    disabled={!step}
                    onClick={() => setStep(step - 1)}
                  >
                    <I.undo size={17} />
                  </button>
                  <label title={t.history}>
                    {previous && <span>{previous.toUpperCase()} → </span>}
                    <b>{gate.toUpperCase()}</b>
                    <I.chevronDown size={14} />
                    <select
                      aria-label={t.history}
                      value={step}
                      onChange={(e) => {
                        setStep(Number(e.target.value));
                        setTrace("sum");
                      }}
                    >
                      {history.map((item, i) => {
                        const correct = previews
                          .get(item)!
                          .filter(
                            (sum, j) => sum + 2 * rows[j]!.carry === rows[j]!.expected,
                          ).length;
                        return (
                          <option key={i} value={i}>
                            {i + 1} · {item.toUpperCase()} · {correct}/4 {t.passed}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  {step < history.length - 1 && (
                    <button
                      type="button"
                      title={t.redo}
                      aria-label={t.redo}
                      onClick={() => setStep(step + 1)}
                    >
                      <I.redo size={17} />
                    </button>
                  )}
                </div>
              )}
            </div>
            <div data-wiring="" data-traced={trace}>
              <svg
                viewBox="0 0 520 188"
                aria-hidden="true"
                fill="none"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <g data-on={row.a}>
                  <path d="M57 44H140V31H218M140 44V131H218" />
                  <circle cx="140" cy="44" r="3.5" />
                </g>
                <g data-on={row.b}>
                  <path d="M57 144H112V57H218M112 144V157H218" />
                  <circle cx="112" cy="144" r="3.5" />
                </g>
                <path data-on={row.sum} d="M304 44H464" />
                <path data-on={row.carry} d="M304 144H464" />
                {trace && (
                  <g key={trace + index + gate} data-path="" stroke="var(--blue)">
                    <path
                      d={
                        trace === "sum"
                          ? "M464 44H304 M218 31H140V44H57 M218 57H112V144H57"
                          : "M464 144H304 M218 131H140V44H57 M218 157H112V144H57"
                      }
                    />
                  </g>
                )}
              </svg>
              {[row.a, row.b].map((v, i) => (
                <button
                  key={i}
                  type="button"
                  data-source={i}
                  data-bit={v}
                  aria-label={(i ? "B" : "A") + " = " + v}
                  aria-pressed={!!v}
                  onClick={() => setIndex(index ^ (i ? 1 : 2))}
                >
                  {i ? "B" : "A"}
                  <b>{v}</b>
                </button>
              ))}
              <button
                type="button"
                data-chip="0"
                onClick={showTrace}
                title={predicting ? t.edit : t.replace}
                aria-label={predicting ? t.edit : t.replace + " " + gate.toUpperCase()}
              >
                <Gate gate={gate} />
                <b>{gate.toUpperCase()}</b>
              </button>
              <div data-chip="1">
                <Gate gate="and" />
                <b>AND</b>
              </div>
              {[row.sum, row.carry].map((v, i) => (
                <button
                  key={i}
                  type="button"
                  data-light={i}
                  data-bit={v}
                  aria-pressed={trace === (i ? "carry" : "sum")}
                  onClick={() => {
                    setHint(false);
                    setTrace(i ? "carry" : "sum");
                  }}
                >
                  <b>{v}</b>
                  <span>{i ? t.carry : t.sum}</span>
                </button>
              ))}
            </div>
            <div data-readout="" role="status">
              <span>
                {trace ? (
                  <>
                    {t.carry} {row.carry} × 2 + {t.sum} {row.sum} = <b>{row.actual}</b>
                  </>
                ) : (
                  <>
                    {row.a} + {row.b} = {row.actual} · {t.expected} {row.expected}
                  </>
                )}
              </span>
              <strong data-pass={row.pass}>{traceText}</strong>
            </div>
            <div data-repair-choice="">
              {predicting ? (
                <div data-prediction="" ref={prediction}>
                  <div role="status" aria-atomic="true">
                    {answer === null ? (
                      <>
                        <h2>{question}</h2>
                        <strong>
                          {target.a} XOR {target.b} → ?
                        </strong>
                      </>
                    ) : (
                      <>
                        <strong data-hit={answer === row.sum}>
                          {answer === row.sum ? (
                            "✓ "
                          ) : (
                            <span>
                              {t.chose} {answer}
                            </span>
                          )}
                          <span>
                            {row.a} XOR {row.b} → {row.sum}
                          </span>
                        </strong>
                        <p>{row.sum ? t.different : t.equal}</p>
                      </>
                    )}
                  </div>
                  {answer === null ? (
                    <div role="group" aria-label={question}>
                      {[0, 1].map((bit) => (
                        <button
                          key={bit}
                          type="button"
                          data-predict-bit={bit}
                          aria-label={t.sum + " " + bit}
                          onClick={(event) => {
                            if (!event.detail) focusPrediction();
                            setAnswer(bit);
                            showRow(index ^ flip);
                            setTrace("sum");
                          }}
                        >
                          {bit}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(event) => {
                        if (!event.detail) focusPrediction();
                        setAnswer(null);
                      }}
                    >
                      {t.again}
                      <I.arrowRight size={16} />
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div data-pick="">
                    <h2>{t.replace}</h2>
                    <button type="button" onClick={() => setHint(!hint)} aria-expanded={hint}>
                      {t.hint}
                    </button>
                  </div>
                  <div
                    data-tray=""
                    data-expanded={choices.length === gates.length}
                    role="group"
                    aria-label={t.replace}
                    aria-description={t.preview}
                  >
                    {choices.map((g) => (
                      <button
                        key={g}
                        data-choice={g}
                        ref={gate === g ? sumKey : undefined}
                        type="button"
                        aria-pressed={gate === g}
                        aria-description={t.sum + " " + previews.get(g)![index] + ". " + t[g]}
                        onClick={(event) => {
                          if (g === "xor" && !event.detail && !solved) focusPrediction();
                          change(g);
                        }}
                      >
                        <Gate gate={g} />
                        <span data-preview-label="">
                          {g.toUpperCase()}
                          <span data-preview={previews.get(g)![index]} aria-hidden="true">
                            → {previews.get(g)![index]}
                          </span>
                        </span>
                      </button>
                    ))}
                    {choices.length < gates.length && (
                      <button
                        type="button"
                        data-more-gates=""
                        aria-label={t.more}
                        title={t.more}
                        onClick={() => setAdvanced(true)}
                      >
                        <I.more />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
            <div data-repair-note="">
              <p data-rule="" aria-live="polite">
                {hint ? (
                  t.help
                ) : trace === "carry" ? (
                  t.and
                ) : solved ? (
                  <span data-compare="">
                    <span>
                      {row.a} OR {row.b} → {previews.get("or")![index]}
                    </span>
                    <strong>
                      {row.a} XOR {row.b} → {row.sum}
                    </strong>
                  </span>
                ) : (
                  t[gate]
                )}
              </p>
              {solved && editing && (
                <button
                  type="button"
                  onClick={(event) => {
                    if (!event.detail) focusPrediction();
                    setEditing(false);
                    setHint(false);
                    setTrace("sum");
                    setAnswer(null);
                  }}
                >
                  {t.predict}
                </button>
              )}
            </div>
          </section>
        </div>
        <footer data-power-next={machine && solved}>
          {solved && (
            <button type="button" onClick={openMachine}>
              <I.chip />
              {machineTitle[locale]}
            </button>
          )}
          {solved ? (
            offline || machine ? null : (
              <button
                type="button"
                data-primary={machine ? undefined : ""}
                onClick={() => share(true)}
              >
                <I.share />
                {copied === "run" ? t.copied : t.replay}
              </button>
            )
          ) : row.pass ? (
            <button
              type="button"
              data-primary=""
              onClick={() => setIndex(rows.findIndex((r) => !r.pass))}
            >
              {t.next}
              <I.arrowRight />
            </button>
          ) : null}
          {machine && solved && (
            <button type="button" data-primary="" data-build-power="" onClick={buildPower}>
              {machineText(locale).next} · {tx(levelById("wire")!.title, locale)}
              <I.arrowRight size={18} />
            </button>
          )}
        </footer>
        {link && !menuLink && (
          <label data-copy="">
            {t.copy}
            <input value={link} readOnly onFocus={(e) => e.target.select()} />
          </label>
        )}
      </section>
    </main>
  );
}
