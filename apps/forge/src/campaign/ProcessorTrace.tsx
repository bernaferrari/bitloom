import { useState } from "react";
import { type Comparison, storedResult } from "./experiment";
import type { processorWords } from "./processorWords";
import { I } from "../ui/icons";

type Copy = ReturnType<typeof processorWords>;
type ResultsProps = { report: Comparison; w: Copy };

export function Summary({ report, w }: ResultsProps) {
  const [small, large] = report.reports;
  const fields: [string, number | null, number | null][] = [
    [w.actual, storedResult(small), storedResult(large)],
    [w.cycles, small.cycles, large.cycles],
    [w.hits, small.dataHits, large.dataHits],
    [w.misses, small.dataMisses, large.dataMisses],
    [w.fetch, small.fetchMisses, large.fetchMisses],
    [w.wait, small.waitCycles, large.waitCycles],
  ];
  if (!report.passed) return <p role="alert">{small.issue ?? large.issue ?? w.error}</p>;
  return (
    <div className="cs-rv-summary">
      <p role="status" data-good={report.goal}>
        {report.goal ? "✓ " + w.achieved : w.match + " · " + w.goalLeft}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">{w.cache}</th>
            <th scope="col">4 {w.lines}</th>
            <th scope="col">16 {w.lines}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(([key, a, b]) => (
            <tr key={key}>
              <th scope="row">{key}</th>
              <td>{a ?? "—"}</td>
              <td>{b ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>{w.timing}</small>
    </div>
  );
}

export function Trace({ report, w }: ResultsProps) {
  const [which, setWhich] = useState(0);
  const active = report.reports[which]!;
  const firstMiss = active.trace.find((r) => r.data && !r.data.hit && !r.data.store);
  const [cycle, seek] = useState(firstMiss?.cycle ?? 0);
  const row = active.trace[Math.min(cycle, active.trace.length - 1)];
  if (!row) return null;
  const data = row.data;
  const next = active.trace.find((r) => r.cycle > row.cycle && r.data);
  return (
    <section className="cs-rv-trace" aria-label={w.trace}>
      <div className="cs-rv-line">
        <div className="cs-rv-controls">
          {report.reports.map((r, i) => (
            <button
              key={i}
              className="btn"
              aria-pressed={i === which}
              onClick={() => {
                setWhich(i);
                seek(r.trace.find((t) => t.data && !t.data.store)?.cycle ?? 0);
              }}
            >
              {r.lines} {w.lines}
            </button>
          ))}
        </div>
        <div className="cs-rv-controls">
          <button className="btn" disabled={!firstMiss} onClick={() => seek(firstMiss!.cycle)}>
            {firstMiss ? w.conflict : w.noMiss}
          </button>
          <button className="btn" disabled={!next} onClick={() => seek(next!.cycle)}>
            {w.nextRequest}
            <I.arrowRight />
          </button>
        </div>
      </div>
      <label>
        <b>
          {w.cycle} {row.cycle} / {active.cycles}
        </b>
        <input
          type="range"
          min="0"
          max={active.trace.length - 1}
          aria-label={w.cycle}
          value={row.cycle}
          onChange={(e) => seek(Number(e.target.value))}
        />
      </label>
      <dl>
        <div>
          <dt>{w.pc}</dt>
          <dd>{row.pc ?? "—"}</dd>
        </div>
        <div>
          <dt>{w.execute}</dt>
          <dd>{row.instruction || "—"}</dd>
        </div>
        <div>
          <dt>{w.effect}</dt>
          <dd>{row.effect || "—"}</dd>
        </div>
      </dl>
      <small>{w.older}</small>
      {data && (
        <dl className="cs-rv-data">
          <div>
            <dt>{w.addr}</dt>
            <dd>{data.address}</dd>
          </div>
          <div>
            <dt>{w.line}</dt>
            <dd>{data.line}</dd>
          </div>
          <div>
            <dt>{w.resident}</dt>
            <dd>{data.resident ?? w.empty}</dd>
          </div>
          <div>
            <dt>{w.cache}</dt>
            <dd>{data.store ? w.store : data.hit ? w.hit : w.miss}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
