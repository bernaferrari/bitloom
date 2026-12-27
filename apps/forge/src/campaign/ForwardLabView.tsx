import { useEffect, useRef, useState } from "react";
import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { I } from "../ui/icons";
import { type ForwardLab, type ForwardChoice, wrapForwardProgram } from "./forwarding";
import type { ForwardReport, ForwardTrial } from "./forwardAssessment";
import { forwardWords } from "./forwardWords";
import { processorWords } from "./processorWords";
import { useExperiment } from "./useExperiment";
import "./forwardLab.css";

type Props = {
  wide: Project;
  lab: ForwardLab;
  locale: Locale;
  ready: boolean;
  edit?: (lab: ForwardLab) => void;
  open?: (p: Project) => void;
};

const sources = { raw: "RF", mem: "MEM", wb: "WB", "": "—" };
const bits = (index: number) => index.toString(2).padStart(3, "0");

function TrialTrace({ trial, locale }: { trial: ForwardTrial; locale: Locale }) {
  const w = forwardWords(locale),
    p = processorWords(locale);
  const { run, witness } = trial;
  const [index, seek] = useState(witness?.frame ?? 0);
  const frame = run.trace[index];
  if (!frame) return <p role="alert">{run.issue ?? p.error}</p>;
  return (
    <section className="cs-forward-trace" aria-label={w[trial.id]}>
      <div className="cs-rv-line">
        <b>
          {p.cycle} {frame.cycle} · PC {frame.pc ?? "—"} {frame.blocked ? " · " + w.hold : ""}
        </b>
        {witness && (
          <button className="btn" onClick={() => seek(witness.frame)}>
            {w.change} · {run.trace[witness.frame]!.cycle}
          </button>
        )}
      </div>
      <input
        type="range"
        aria-label={p.cycle}
        aria-valuetext={p.cycle + " " + frame.cycle}
        min={0}
        max={run.trace.length - 1}
        value={index}
        onChange={(e) => seek(+e.currentTarget.value)}
      />
      <div className="cs-rv-line" aria-live="polite">
        <code>{frame.instruction}</code>
        <code>
          MEM → x{frame.md}  WB → x{frame.wd}
        </code>
      </div>
      <div className="cs-forward-lanes">
        {(["a", "b"] as const).map((lane) => {
          const signal = frame[lane];
          const changed = witness?.frame === index && witness.lane === lane;
          return (
            <div key={lane} data-changed={changed || undefined}>
              <div className="cs-rv-line">
                <b>
                  {w.operand} {lane.toUpperCase()} · x{signal.src}
                </b>
                <code>
                  {w.row} {bits(signal.index)}
                </code>
              </div>
              <dl>
                {(["raw", "mem", "wb"] as const).map((key) => (
                  <div key={key} data-selected={key === signal.chosen || undefined}>
                    <dt>{sources[key]}</dt>
                    <dd>{signal[key] ?? "X"}</dd>
                  </div>
                ))}
              </dl>
              <strong>
                {sources[signal.chosen]} → {signal.value ?? "X"}
              </strong>
              {changed && (
                <p>
                  {w.control} · {witness.expected} → {w[trial.id]} · {witness.actual}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Measurements({ report, locale }: { report: ForwardReport; locale: Locale }) {
  const [trial, setTrial] = useState(0);
  const w = forwardWords(locale),
    p = processorWords(locale);
  const { trials, grade, problem } = report;
  const active = trials[trial];
  const message =
    problem === "repair" ||
    problem === "incomplete" ||
    problem === "operation" ||
    problem === "length" ||
    problem === "output"
      ? w[problem]
      : problem;
  return (
    <div className="cs-forward-measure" data-forward-result="">
      <div className="cs-rv-line">
        <h3>{w.checks}</h3>
        <strong role="status" data-good={grade.score === grade.results.length}>
          {grade.score} / {grade.results.length}
        </strong>
      </div>
      <div className="cs-forward-checks">
        {grade.results.map((item, i) => (
          <span key={item.id} data-good={item.passed}>
            {item.passed ? "✓" : "×"} {w.criteria[i]}
          </span>
        ))}
      </div>
      {message && <p role="alert">{message}</p>}
      {report.pipeline?.issue && (
        <p>
          {w.criteria[grade.results.findIndex((item) => item.id === "pipeline")]} ·{" "}
          {report.pipeline.issue}
        </p>
      )}
      {trials.length > 0 && (
        <>
          <h3>{w.store}</h3>
          <div className="cs-forward-trials">
            {trials.map((item, i) => {
              const seen = grade.results.some((check) => check.id === item.id && check.passed);
              const state =
                item.id === "control"
                  ? item.run.passed
                    ? p.match
                    : item.run.issue
                  : seen
                    ? w.expose
                    : item.stored === null
                      ? (item.run.issue ?? p.error)
                      : w.masked;
              return (
                <button key={item.id} onClick={() => setTrial(i)} aria-pressed={i === trial}>
                  <b>{w[item.id]}</b>
                  <code>{item.stored ?? "—"}</code>
                  <small>{state}</small>
                </button>
              );
            })}
          </div>
          {active && <TrialTrace key={active.id} {...{ trial: active, locale }} />}
        </>
      )}
    </div>
  );
}

export default function ForwardLabView({ lab, wide, locale, ready, edit, open }: Props) {
  const w = forwardWords(locale),
    p = processorWords(locale);
  const { run, cancel, busy, failed, report } = useExperiment(wide, lab.source, lab.choices);
  const [openFailed, setOpenFailed] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const patch = (changes: Partial<ForwardLab>) => edit?.({ ...lab, ...changes });
  const complete = !lab.choices.includes("");
  const setRow = (i: number, choice: ForwardChoice) =>
    patch({ choices: lab.choices.map((c, k) => (i === k ? choice : c)) });
  useEffect(() => {
    if (report) results.current?.scrollIntoView({ block: "nearest" });
  }, [report]);
  async function inspect() {
    try {
      const [{ buildForwardRV }, { forwardProgram }] = await Promise.all([
        import("./forwardHardware"),
        import("./forwardAssessment"),
      ]);
      open?.(buildForwardRV(wide, lab.choices, forwardProgram(lab.source)));
    } catch {
      setOpenFailed(true);
    }
  }
  return (
    <section className="cs-forward-lab" aria-label={w.goal}>
      <h2>{w.goal}</h2>
      <div className="cs-forward-split">
        <div>
          <h3>{w.table}</h3>
          <p>{w.brief}</p>
          <table>
            <thead>
              <tr>
                <th scope="col">{w.row}</th>
                <th scope="col">SRC = x0</th>
                <th scope="col">SRC = MEM</th>
                <th scope="col">SRC = WB</th>
                <th scope="col">{w.source}</th>
              </tr>
            </thead>
            <tbody>
              {lab.choices.map((choice, i) => (
                <tr key={i}>
                  <th scope="row">{bits(i)}</th>
                  {[4, 2, 1].map((mask) => (
                    <td data-on={(i & mask) !== 0 || undefined} key={mask}>
                      {i & mask ? 1 : 0}
                    </td>
                  ))}
                  <td>
                    {edit ? (
                      <select
                        aria-label={w.row + " " + bits(i) + " · " + w.source}
                        value={choice}
                        onChange={(e) => setRow(i, e.currentTarget.value as ForwardChoice)}
                      >
                        {(["", "raw", "mem", "wb"] as const).map((key) => (
                          <option key={key} value={key}>
                            {sources[key]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      sources[choice]
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h3>{w.program}</h3>
          <p>{w.rules}</p>
          <p>{w.faults}</p>
          {edit ? (
            <textarea
              rows={8}
              maxLength={1500}
              spellCheck={false}
              aria-label={p.source}
              className="cs-forward-source"
              value={lab.source}
              onChange={(e) => patch({ source: e.currentTarget.value })}
            />
          ) : (
            <pre tabIndex={0}>{lab.source}</pre>
          )}
          <details>
            <summary>{w.harness}</summary>
            <pre tabIndex={0}>{wrapForwardProgram(lab.source)}</pre>
          </details>
          <label>
            {w.predict}
            {edit ? (
              <textarea
                rows={2}
                value={lab.prediction}
                maxLength={500}
                onChange={(e) => patch({ prediction: e.currentTarget.value })}
              />
            ) : (
              <span>{lab.prediction || p.noResponse}</span>
            )}
          </label>
        </div>
      </div>
      {!ready && <p role="alert">{w.blocked}</p>}
      {ready && !complete && (
        <p>
          {w.incomplete} · {lab.choices.filter(Boolean).length} / 8
        </p>
      )}
      <div className="cs-rv-controls">
        <button
          className="btn primary"
          disabled={!ready || (!!edit && !complete)}
          onClick={busy ? cancel : run}
        >
          <I.play aria-hidden />
          {busy ? p.cancel : edit ? w.run : w.replay}
        </button>
        {open && !!report?.trials.length && (
          <button className="btn" disabled={busy} onClick={inspect}>
            <I.schematic aria-hidden />
            {p.cpu}
          </button>
        )}
        {busy && <span role="status">{p.running}</span>}
        {(failed || openFailed) && <p role="alert">{p.error}</p>}
      </div>
      <div ref={results}>{report && <Measurements {...{ report, locale }} />}</div>
      <label>
        {w.explain}
        {edit ? (
          <textarea
            rows={4}
            value={lab.explanation}
            maxLength={2000}
            onChange={(e) => patch({ explanation: e.currentTarget.value })}
          />
        ) : (
          <span>{lab.explanation || p.noResponse}</span>
        )}
      </label>
    </section>
  );
}
