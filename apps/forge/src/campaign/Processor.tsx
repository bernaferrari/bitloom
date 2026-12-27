import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { editor, loadProject } from "../state/editor";
import { uid } from "../state/store";
import { useStore } from "../state/store";
import type { Project } from "../model/types";
import type { PathProject } from "./path";
import type { Words } from "./words";
import { I } from "../ui/icons";
import { SaveStatus } from "../ui/SaveStatus";
import { downloadEvidence } from "./record";
import { buildWide, checkWide, hex32, sourcesFor, type ProcessorLab } from "./wide";
import { studentRVSource, buildStudentRV } from "./rvBridge";
import { exportAdderHDL } from "./hdl";
import { forwardingLabel } from "./forwarding";
import { processorWords } from "./processorWords";
import { Trace, Summary } from "./ProcessorTrace";
import { useExperiment } from "./useExperiment";
import "./processor.css";

const ForwardLabView = lazy(() => import("./ForwardLabView"));
type Props = {
  project: PathProject;
  words: Words;
  save(p: PathProject): void;
  forwarding: boolean;
  openForwarding(): void;
  openProcessor(): void;
};
const initialLab: ProcessorLab = {
  chain: ["cin", "s0", "", "s2", "", "s4", "", ""],
  source: studentRVSource,
  explanation: "",
};
function openCopy(project: Project) {
  loadProject({ ...project, id: uid("p_"), updatedAt: Date.now() });
}
function saveHDL(wide: Project) {
  const link = document.createElement("a");
  link.download = "bitloom-adder.v";
  link.href = URL.createObjectURL(new Blob([exportAdderHDL(wide)], { type: "text/plain" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function CarryChain({
  lab,
  wide,
  checks,
  change,
  next,
}: {
  lab: ProcessorLab;
  wide: Project;
  checks: ReturnType<typeof checkWide>;
  change(chain: string[]): void;
  next(): void;
}) {
  const w = processorWords(useStore(editor, (s) => s.locale));
  const [past, setPast] = useState<string[][]>([]);
  const [sample, select] = useState(2);
  const [error, setError] = useState("");
  function edit(chain: string[]) {
    setPast([...past.slice(-30), lab.chain]);
    setError("");
    change(chain);
  }
  const row = checks.first ?? checks.rows[sample]!;
  const show = (n: number | "X") => (typeof n === "number" ? hex32(n) : "X");
  const mismatch = row.mismatch;
  return (
    <section className="cs-rv-chain">
      <div className="cs-rv-line">
        <h2>{w.checks}</h2>
        <span data-good={checks.pass}>
          {checks.passed} / {checks.total} {w.vectors}
        </span>
      </div>
      <p>{w.intro}</p>
      <div className="cs-rv-slices">
        {lab.chain.map((src, i) => {
          const name = w.slice + " " + i;
          return (
            <label key={i} data-open={!src || undefined}>
              <b>{name}</b>
              <code>
                [{i * 4 + 3} : {i * 4}]
              </code>
              <span>{w.carryFrom}</span>
              <select
                value={src}
                aria-label={name + " · " + w.carryFrom}
                onChange={(e) => edit(lab.chain.map((old, k) => (i === k ? e.target.value : old)))}
              >
                {sourcesFor(i).map((key) => (
                  <option value={key} key={key}>
                    {!key ? w.open : key === "cin" ? "Cin" : w.slice + " " + key.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>
      <div className="cs-rv-line">
        <div className="cs-rv-controls">
          <button
            className="btn"
            disabled={!past.length}
            onClick={() => {
              change(past.at(-1)!);
              setPast(past.slice(0, -1));
            }}
          >
            <I.undo />
            {w.restore}
          </button>
          <button className="btn" onClick={() => edit(initialLab.chain)}>
            <I.reset />
            {w.reset}
          </button>
        </div>
        <div className="cs-rv-controls">
          <button className="btn" onClick={() => openCopy(wide)}>
            <I.schematic />
            {w.inspect}
          </button>
          <button
            className="btn"
            disabled={lab.chain.includes("")}
            onClick={() => {
              try {
                saveHDL(wide);
              } catch {
                setError(w.error);
              }
            }}
          >
            <I.download />
            {w.verilog}
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="cs-rv-result" data-good={checks.pass}>
        <div className="cs-rv-line">
          <strong role="status">
            {checks.pass ? w.okay : w.wrong + " · " + (mismatch?.label ?? "X")}
          </strong>
          {checks.pass && (
            <label>
              {w.sample}{" "}
              <select value={sample} onChange={(e) => select(Number(e.target.value))}>
                {checks.rows.map((_, i) => (
                  <option key={i} value={i}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <code>
          {hex32(row.input.A)} + {hex32(row.input.B)} + {row.input.Cin}
        </code>
        <table>
          <thead>
            <tr>
              <th />
              <th>Sum</th>
              <th>Carry</th>
              <th>Overflow</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{w.expected}</th>
              <td>{hex32(row.expected.Sum)}</td>
              <td>{row.expected.Carry}</td>
              <td>{row.expected.Overflow}</td>
            </tr>
            <tr>
              <th scope="row">{w.measured}</th>
              {["Sum", "Carry", "Overflow"].map((k) => (
                <td key={k} data-wrong={k === mismatch?.label || undefined}>
                  {k === "Sum" ? show(row.got[k]!) : row.got[k]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="cs-rv-line">
        <small>{w.proof}</small>
        <button className="btn primary" disabled={!checks.pass} onClick={next}>
          {w.next}
          <I.arrowRight />
        </button>
      </div>
    </section>
  );
}

export default function Processor({
  project,
  words,
  save,
  forwarding,
  openForwarding,
  openProcessor,
}: Props) {
  const locale = useStore(editor, (s) => s.locale);
  const w = processorWords(locale);
  const journal = project.computerPath;
  const lab = journal.processor ?? initialLab;
  const wide = useMemo(() => buildWide(project, lab.chain), [project.circuits, lab.chain]);
  const checks = useMemo(() => checkWide(wide), [wide]);
  const [phase, setPhase] = useState(checks.pass ? 1 : 0);
  const step = forwarding && checks.pass ? 3 : phase;
  function setStep(next: number) {
    if (next === 3) {
      openForwarding();
      return;
    }
    if (forwarding) openProcessor();
    setPhase(next);
  }
  const guess = lab.prediction;
  const title = useRef<HTMLHeadingElement>(null);
  const { report, busy, run, cancel, failed } = useExperiment(wide, lab.source);
  const update = (patch: Partial<ProcessorLab>) => {
    save({
      ...project,
      computerPath: { ...journal, inProcessor: true, processor: { ...lab, ...patch } },
    });
  };
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.closest(".cs-path")?.scrollTo(0, 0);
    const rail = document.querySelector(".cs-path-rail nav");
    if (rail && rail.scrollWidth > rail.clientWidth) rail.scrollLeft = rail.scrollWidth;
  }, [step]);
  const canRun = !!guess && !busy && checks.pass;
  const [openError, setOpenError] = useState(false);
  function runExperiment() {
    if (!canRun) return;
    if (!lab.predictionLocked) update({ predictionLocked: true });
    run();
  }
  return (
    <main className="cs-path-main cs-processor">
      <header className="cs-path-heading">
        <div>
          <p>{w.lab} · RV32I</p>
          <h1 ref={title} tabIndex={-1}>
            {step === 3 ? forwardingLabel(locale) : words("processor")}
          </h1>
        </div>
        <SaveStatus project={project} />
        <button className="btn" onClick={() => downloadEvidence(project)}>
          <I.download />
          {words("evidence")}
        </button>
      </header>
      <nav className="cs-rv-steps" aria-label={w.lab}>
        {[w.bits, w.program, w.trace, forwardingLabel(locale)].map((label, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            aria-current={step === i ? "step" : undefined}
            disabled={i === 1 || i === 3 ? !checks.pass : i === 2 && !report?.passed}
          >
            <span>{(i === 0 && checks.pass) || (i === 1 && report?.goal) ? "✓" : i + 1}</span>{" "}
            {label}
          </button>
        ))}
      </nav>
      <div hidden={step !== 0}>
        <CarryChain
          lab={lab}
          wide={wide}
          checks={checks}
          change={(chain) => update({ chain })}
          next={() => setStep(1)}
        />
      </div>
      {step === 1 && (
        <section className="cs-rv-program">
          <div>
            <div className="cs-rv-line">
              <label htmlFor="rv-source">
                <b>{w.source}</b>
              </label>
              <button
                className="btn"
                disabled={lab.source === studentRVSource || busy}
                onClick={() => {
                  if (window.confirm(w.sourceChanged)) update({ source: studentRVSource });
                }}
              >
                <I.reset />
                {w.original}
              </button>
            </div>
            <textarea
              id="rv-source"
              readOnly={busy}
              spellCheck={false}
              rows={15}
              maxLength={4000}
              value={lab.source}
              onChange={(e) => update({ source: e.target.value })}
            />
            <div className="cs-rv-controls">
              {busy ? (
                <button className="btn" onClick={cancel}>
                  {w.cancel}
                </button>
              ) : (
                <button className="btn primary" disabled={!canRun} onClick={runExperiment}>
                  <I.play />
                  {w.run}
                </button>
              )}
              <button
                className="btn"
                disabled={!report?.passed}
                onClick={() => {
                  try {
                    openCopy(buildStudentRV(wide, lab.source));
                  } catch {
                    setOpenError(true);
                  }
                }}
              >
                <I.schematic />
                {w.cpu}
              </button>
            </div>
          </div>
          <div>
            <h2>{w.goalLabel}</h2>
            <p>{w.goal}</p>
            <p>{w.tip}</p>
            <fieldset>
              <legend>{w.predict}</legend>
              {(["4", "16", "same"] as const).map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="cache-guess"
                    checked={guess === key}
                    disabled={!!lab.predictionLocked}
                    onChange={() => update({ prediction: key })}
                  />
                  {key === "same" ? w.same : key + " " + w.lines}
                </label>
              ))}
            </fieldset>
            {!guess && <small>{w.runHint}</small>}
            {busy && <p role="status">{w.running}</p>}
            {(failed || openError) && <p role="alert">{w.error}</p>}
            {report && <Summary report={report} w={w} />}
            {report?.passed && (
              <button className="btn primary" onClick={() => setStep(2)}>
                {w.show}
                <I.arrowRight />
              </button>
            )}
          </div>
        </section>
      )}
      {step === 2 && report && (
        <section className="cs-rv-analysis">
          <Summary report={report} w={w} />
          <Trace report={report} w={w} />
          <label>
            <b>{w.evidence}</b>
            <textarea
              maxLength={1500}
              rows={3}
              value={lab.explanation}
              onChange={(e) => update({ explanation: e.target.value })}
            />
          </label>
          <div className="cs-rv-line">
            <small>{w.review}</small>
            <button className="btn primary" onClick={() => downloadEvidence(project)}>
              <I.download />
              {words("evidence")}
            </button>
          </div>
          <button className="btn" onClick={openForwarding}>
            {forwardingLabel(locale)}
            <I.arrowRight aria-hidden />
          </button>
        </section>
      )}
      {step === 3 && lab.forwarding && (
        <Suspense fallback={<p role="status">{w.running}</p>}>
          <ForwardLabView
            {...{ wide, locale }}
            lab={lab.forwarding}
            ready={checks.pass}
            edit={(next) => update({ forwarding: next })}
            open={openCopy}
          />
          <div className="cs-rv-line">
            <small>{w.review}</small>
            <button className="btn primary" onClick={() => downloadEvidence(project)}>
              <I.download aria-hidden />
              {words("evidence")}
            </button>
          </div>
        </Suspense>
      )}
    </main>
  );
}
