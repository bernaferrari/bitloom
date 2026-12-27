import { useState, useEffect } from "react";
import { electricalRevision, type ElectricalRevision } from "../sim/electrics";
import type { Project } from "../model/types";
import { runRVCheck, rvChecks } from "../game/rvChecks";
import { I } from "./icons";

type Result = ReturnType<typeof runRVCheck>;
const reports = new WeakMap<ElectricalRevision, Result[]>();

export function RVChecks({
  p,
  openTest,
  dirty,
}: {
  p: Project;
  openTest: (source: string) => void;
  dirty: boolean;
}) {
  const revision = electricalRevision(p);
  const [enabled, enable] = useState(() => reports.has(revision));
  const [report, update] = useState<{ revision: ElectricalRevision; rows: Result[] }>();
  const rows = report?.revision === revision ? report.rows : (reports.get(revision) ?? []);
  const passed = rows.filter((r) => r.passed).length;
  const done = rows.length === rvChecks.length;
  useEffect(() => {
    if (!enabled || reports.has(revision)) return;
    // Yield to the editor between ROMs. A design change cancels the old run.
    const checks: Result[] = [];
    function run() {
      checks.push(runRVCheck(revision.source, rvChecks[checks.length]!));
      update({ revision, rows: checks.slice() });
      if (checks.length < rvChecks.length) timer = window.setTimeout(run, 0);
      else reports.set(revision, checks);
    }
    let timer = window.setTimeout(run, 0);
    return () => clearTimeout(timer);
  }, [revision, enabled]);
  return (
    <section data-rv-checks="">
      <button
        type="button"
        data-design-link=""
        aria-expanded={enabled}
        onClick={() => enable(!enabled)}
      >
        {enabled ? "CPU checks" : "Run CPU checks"}
        {enabled ? <I.chevronDown size={14} /> : <span>{rvChecks.length} programs</span>}
      </button>
      {enabled && (
        <>
          <p role="status">
            {done
              ? passed + " of " + rows.length + " passed"
              : "Running " + (rows.length + 1) + " of " + rvChecks.length}
          </p>
          <p>
            Each program runs on a copy of this CPU. The reference checks execution order, writes
            and how the program stops.
          </p>
          <div>
            {rows.map((r, i) => {
              const test = rvChecks[i]!;
              return (
                <div key={test.name} data-check-row="">
                  <div>
                    <span>{test.name}</span>
                    <b>{r.passed ? "Pass" : "Check"}</b>
                  </div>
                  {r.issue && <p>{r.issue}</p>}
                  {!r.passed && (
                    <button
                      type="button"
                      data-design-link=""
                      disabled={dirty}
                      onClick={() => openTest(test.source)}
                    >
                      Load {test.name}
                      <I.chevron size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {passed < rows.length && (
            <p>
              {dirty
                ? "Assemble or discard your draft before loading a test."
                : "Load a failed test to debug it. You can return to your program with the hardware changes."}
            </p>
          )}
        </>
      )}
    </section>
  );
}
