import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CpuCycle, CpuRun } from "./harness";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { programUi } from "./programCopy";

/**
 * Views of a CPU harness run: a small "screen" that ticks through the program as it ran on your
 * circuit (PC, instruction, outputs), and the cycle-by-cycle trace that points at the first cycle
 * that went wrong.
 */

const hex2 = (v: number | "X") => (v === "X" ? "X" : v.toString(16).toUpperCase().padStart(2, "0"));

/** Outputs your circuit had written after `upto` cycles. */
const outputsUpTo = (run: CpuRun, upto: number) => run.cycles.slice(0, upto).filter((c) => c.outen === 1 && c.out !== "X").map((c) => c.out as number);

/** Plays a run back: PC, instruction and outputs ticking. `ms` is the whole playback's length. */
export function CpuTicker({ run, ms = 1200, onDone, label }: { run: CpuRun; ms?: number; onDone?: () => void; label?: string }) {
  const locale = useStore(editor, (st) => st.locale);
  const total = run.cycles.length;
  const [i, setI] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    setI(0);
    const frames = Math.max(1, Math.round(ms / 40));
    const stepBy = Math.max(1, Math.ceil(total / frames));
    let k = 0;
    const iv = setInterval(() => {
      k = Math.min(total, k + stepBy);
      setI(k);
      if (k >= total) {
        clearInterval(iv);
        done.current?.();
      }
    }, Math.max(16, ms / Math.max(1, Math.ceil(total / stepBy))));
    return () => clearInterval(iv);
  }, [run, ms, total]);
  const c: CpuCycle | undefined = run.cycles[Math.max(0, i - 1)];
  const outs = outputsUpTo(run, i);
  const finished = i >= total;
  const bad = finished && !run.pass;
  return (
    <div className={`cpu-ticker${bad ? " bad" : finished ? " ok" : ""}`} role="status" aria-live="off">
      <div className="cpu-ticker-head">
        <span className="cpu-led" />
        <b>{label ?? run.name}</b>
        {run.inputs.length > 0 && <small>{programUi(locale, "input")} {run.inputs.join(" ")}</small>}
        <span className="cpu-grow" />
        <small className="mono">{programUi(locale, "cycle", { n: c?.n ?? 0 })}</small>
      </div>
      <div className="cpu-screen">
        <div className="cpu-pc">
          <small>PC</small>
          <b className="mono">{c ? hex2(c.pc) : "00"}</b>
        </div>
        <div className="cpu-instr mono">{c?.text ?? "reset"}</div>
      </div>
      <div className="cpu-outs">
        <small>OUT</small>
        {outs.length ? outs.map((v, k) => <i key={k} className={run.expect[k] === v ? "" : "bad"}>{v}</i>) : <em>…</em>}
      </div>
    </div>
  );
}

/** Every run as a chip, and the chosen run's cycles, with the first wrong one highlighted. */
export function CpuTrace({ runs }: { runs: CpuRun[] }) {
  const locale = useStore(editor, (st) => st.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) => programUi(locale, key, vars);
  const firstBad = Math.max(0, runs.findIndex((r) => !r.pass));
  const [pick, setPick] = useState(firstBad);
  useEffect(() => {
    setPick(firstBad);
  }, [runs, firstBad]);
  const run = runs[pick] ?? runs[0];
  const badRow = useRef<HTMLTableRowElement>(null);
  useLayoutEffect(() => {
    // (scrollIntoView may return a promise in newer browsers: never hand it back to React)
    void badRow.current?.scrollIntoView({ block: "nearest" });
  }, [run]);
  if (!run) return null;
  const failAt = run.failure?.at ?? -1;
  return (
    <div className="cpu-trace">
      <div className="cpu-runs">
        {runs.map((r, k) => (
          <button key={k} className={`cpu-run${k === pick ? " on" : ""}${r.pass ? " ok" : " bad"}`} onClick={() => setPick(k)} title={r.inputs.length ? `${u("input")} ${r.inputs.join(", ")}` : undefined}>
            {r.pass ? "✓" : "✗"} {r.name}
            {runs.filter((x) => x.name === r.name).length > 1 && r.inputs.length ? <small> ({r.inputs.join(",")})</small> : null}
          </button>
        ))}
      </div>
      {run.failure ? (
        <p className="cpu-fail">
          {run.failure.message}
          {run.failure.cause && <span> {run.failure.cause}</span>}
        </p>
      ) : (
        <p className="cpu-pass">
          {u("traceMatch", { list: run.got.join(", ") || u("nothing"), n: run.cycles.length })}
        </p>
      )}
      <div className="cpu-table scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>PC</th>
              <th>{u("traceInstr")}</th>
              <th>IN</th>
              <th>OUT</th>
              <th>{u("traceNextPc")}</th>
            </tr>
          </thead>
          <tbody>
            {run.cycles.map((c, k) => {
              const bad = k === failAt;
              const outWrong = bad && (c.want.out !== undefined ? c.outen !== 1 || c.out !== c.want.out : c.outen === 1);
              const pcWrong = bad && !outWrong && c.nextPc !== c.want.nextPc;
              return (
                <tr key={k} ref={bad ? badRow : undefined} className={bad ? "bad" : ""}>
                  <td>{c.n}</td>
                  <td>{c.pc}</td>
                  <td className="cpu-asm">{c.text}</td>
                  <td>{c.inrd === 1 ? c.input ?? "·" : "·"}</td>
                  <td>
                    {c.outen === 1 ? c.out : "·"}
                    {outWrong && <span className="cpu-want"> {u("traceWant", { v: c.want.out ?? u("traceNone") })}</span>}
                  </td>
                  <td>
                    {c.nextPc}
                    {pcWrong && <span className="cpu-want"> {u("traceWant", { v: c.want.nextPc })}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {run.cycles.length === 0 && run.failure && <p className="cpu-empty">{u("traceEmpty")}</p>}
      </div>
    </div>
  );
}
