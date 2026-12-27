import { useLabText } from "./labText";
import { Fragment, useState } from "react";
import type { Execution } from "../game/rvOrigins";
import { rvLine } from "../game/rvProgram";
import type { Project } from "../model/types";
import { usePipelineTrace } from "./pipelineSelection";
import { I } from "./icons";

type Step = { cycle: number; stage: number; index: number };
export function RVValueTrace({
  project,
  cycle,
  follow,
  edit,
}: {
  project: Project;
  cycle: number;
  follow: (cycle: number, stage: number) => void;
  edit?: (pc: number) => void;
}) {
  const { say, rich } = useLabText();
  const { execution, origins, frames, view, route, selected } = usePipelineTrace(project);
  const [history, setHistory] = useState<{ project: Project; index: number; trail: Step[] }>();
  const trail = history?.project === project && history.index === selected ? history.trail : [];
  const [format, setFormat] = useState("Decimal");
  if (!origins || selected == null) return null;
  const ex = frames[0]!.layout.ex;
  const value = (v: number | null) =>
    v == null
      ? "X"
      : format === "Hex"
        ? "0x" + v.toString(16).padStart(8, "0")
        : String(format === "Signed" ? v | 0 : v);
  const back = trail.at(-1);
  const active = route?.find((v) => v.cycle === cycle);
  const result = execution?.result;
  return (
    <section data-value-trace="" aria-label={say("Value trace")}>
      <div data-trace-head="">
        {back ? (
          <button
            type="button"
            data-design-link=""
            onClick={() => {
              setHistory({ project, index: back.index, trail: trail.slice(0, -1) });
              follow(back.cycle, back.stage);
            }}
          >
            <I.arrowLeft size={13} />{say("Back to cycle {n}", { n: back.cycle })}</button>
        ) : (
          <h3>{say("Value trace")}</h3>
        )}
        <button
          type="button"
          aria-label={say("Close value trace")}
          onClick={() => {
            setHistory(undefined);
            view.set({ selected: null, timing: false });
          }}
        >
          <I.x size={14} />
        </button>
      </div>
      {!execution ? (
        <p>
          {route?.some((v) => v.state === "flushed") ? say("Flushed before Execute. No value was written.") : say("No completed Execute step in this trace.")}
        </p>
      ) : (
        <>
          <div data-trace-head="">
            <span>{say("PC {pc} · Pass {pass}", { pc: execution.pc, pass: execution.pass })}</span>
            <select
              aria-label={say("Value format")}
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option>{say("Decimal")}</option>
              <option>{say("Signed")}</option>
              <option>{say("Hex")}</option>
            </select>
          </div>
          <button
            type="button"
            data-design-link=""
            aria-current={cycle === execution.cycle ? "step" : undefined}
            onClick={() => follow(execution.cycle, ex)}
          >
            <code>{rvLine(execution.word)}</code>
            <span>{say("Cycle {n}", { n: execution.cycle })}</span>
          </button>
          {format === "Decimal" && execution.expression && (
            <code data-equation="">{execution.expression}</code>
          )}
          <div data-trace-inputs="">
            {execution.inputs.map((input, i) => {
              const previous = input.writer == null ? undefined : origins.get(input.writer);
              const mismatch = input.latest != null && input.latest !== input.value;
              const label = input.label + " = " + value(input.value);
              if (!previous)
                return (
                  <div key={i}>
                    <code>{label}</code>
                    <span>{input.label === "x0" ? say("Constant") : say("No prior write")}</span>
                  </div>
                );
              const committed = input.committed == null ? undefined : origins.get(input.committed);
              const sourceButton = (writer: Execution, text: string, kind?: string) => (
                <button
                  type="button"
                  data-stale={kind === "Used" || undefined}
                  aria-label={say("Trace {label} to PC {pc} at cycle {cycle}", { label: input.label, pc: writer.pc, cycle: writer.cycle })}
                  onClick={() => {
                    setHistory({
                      project,
                      index: writer.index,
                      trail: [
                        ...trail,
                        {
                          index: execution.index,
                          cycle: active?.cycle ?? execution.cycle,
                          stage: active?.stage ?? ex,
                        },
                      ],
                    });
                    follow(writer.cycle, ex);
                  }}
                >
                  <span>
                    {kind && kind + " "}
                    <code>{text}</code>
                  </span>
                  <span>{say("Cycle {n}", { n: writer.cycle })}{" "}<I.chevron size={13} />
                  </span>
                </button>
              );
              if (!mismatch) return <Fragment key={i}>{sourceButton(previous, label)}</Fragment>;
              return (
                <Fragment key={i}>
                  {committed ? (
                    sourceButton(committed, label, "Used")
                  ) : (
                    <div data-stale="">
                      <span>{rich("Used {part}", { part: <code>{label}</code> })}</span>
                    </div>
                  )}
                  {sourceButton(previous, input.label + " = " + value(input.latest!), "Newer")}
                </Fragment>
              );
            })}
          </div>
          {result && (
            <button
              type="button"
              data-design-link=""
              aria-current={cycle === result.cycle ? "step" : undefined}
              onClick={() => follow(result.cycle, result.stage)}
            >
              <code>
                {result.label} ← {value(result.value)}
              </code>
              <span>{say("Cycle {n}", { n: result.cycle })}</span>
            </button>
          )}
          {edit && (
            <button type="button" data-design-link="" onClick={() => edit(execution.pc)}>{say("Edit this instruction")}{" "}<I.chevron size={14} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
