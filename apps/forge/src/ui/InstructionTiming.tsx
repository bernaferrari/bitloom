import { useLabText } from "./labText";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Project } from "../model/types";
import { pipelineWords, translateWord } from "../game/isaBridge";
import { issued } from "../game/pipelineSignals";

import { usePipelineTrace } from "./pipelineSelection";
import { I } from "./icons";

export function InstructionTiming({
  project,
  t,
  seek,
  backLabel = "Signals",
}: {
  backLabel?: string;
  project: Project;
  t: number;
  seek: (n: number) => void;
}) {
  const { say, data } = useLabText();
  const grid = useRef<HTMLDivElement>(null);
  const { frames, paths, view, selected, current, live, execution, origins } =
    usePipelineTrace(project);
  const { ex, names: stageNames, labels: stageLabels } = frames[0]!.layout;
  const words = pipelineWords(project);
  const index = selected ?? current(t) ?? 0;
  const first = Math.max(0, Math.min(index - 2, paths.length - 5));
  const group = paths.slice(first, first + 5);
  const start = group[0]?.[0]?.cycle ?? 0;
  const end = Math.max(start + 7, ...group.map((path) => path.at(-1)!.cycle));
  const count = end - start + 1;
  useLayoutEffect(() => {
    const el = grid.current;
    const cell = el?.querySelector<HTMLElement>('[data-cycle-heading][aria-current="step"]');
    if (!el || !cell) return;
    const x = cell.getBoundingClientRect().left - el.getBoundingClientRect().left;
    if (x < 170 || x + cell.offsetWidth > el.clientWidth)
      el.scrollLeft += x - (el.clientWidth + 164) / 2;
  }, [t, start, end]);
  const select = (i: number) => {
    const path = paths[i]!;
    view.set({ selected: i });
    if (!path.some((v) => v.cycle === t))
      seek((path.find((v) => v.stage === ex) ?? path[0]!).cycle);
  };
  return (
    <section data-scope="" data-instruction-timing="" aria-label={say("Instruction timing")}>
      <div data-time-head="">
        <button type="button" data-back-signals="" onClick={() => view.set({ timing: false })}>
          <I.arrowLeft size={13} /> {backLabel}
        </button>
        <strong>{say("Instruction timing")}</strong>
        <span>{say("Cycle {n}", { n: t })}</span>
        <button
          type="button"
          aria-label={say("Previous instruction")}
          disabled={!index}
          onClick={() => select(index - 1)}
        >
          <I.arrowLeft size={14} />
        </button>
        <button
          type="button"
          aria-label={say("Next instruction")}
          disabled={index >= paths.length - 1}
          onClick={() => select(index + 1)}
        >
          <I.arrowRight size={14} />
        </button>
      </div>
      <div ref={grid} data-time-grid="" style={{ "--columns": count } as CSSProperties}>
        <span data-time-pc="">
          PC <span>{say("Instruction")}</span>
        </span>
        {Array.from({ length: count }, (_, i) => start + i).map((c) => (
          <button
            type="button"
            data-cycle-heading=""
            key={c}
            disabled={c >= frames.length}
            aria-current={t === c ? "step" : undefined}
            aria-label={say("Go to cycle {n}", { n: c })}
            onClick={() => seek(c)}
          >
            {c}
          </button>
        ))}
        {group.map((path, i) => {
          const fetch = path[0]!,
            pc = frames[fetch.cycle]!.pc;
          const op = issued(fetch.word, frames[0]!.rv, frames[0]!.native);
          const decoded = op.mnemonic + " " + op.args;
          const arm = frames[0]!.rv || pc == null ? undefined : translateWord(words[pc] ?? 0);
          const name = arm?.word === fetch.word ? arm.text : decoded;
          const description = name === decoded ? name : name + " → " + decoded;
          const row = i + 2;
          return (
            <div key={fetch.cycle} data-time-row="" data-current={index === first + i || undefined}>
              <button
                type="button"
                data-time-name=""
                aria-pressed={index === first + i}
                title={say("{description} · fetched at cycle {cycle}", { description, cycle: fetch.cycle })}
                style={{ "--row": row } as CSSProperties}
                onClick={() => select(first + i)}
              >
                <span>{pc === null ? "?" : 4 * pc}</span>
                <code>{name}</code>
              </button>
              {path.map(({ cycle, stage, state }) => {
                const frame = frames[cycle]!;
                const action =
                  state === "flushed"
                    ? "Flushed by branch"
                    : state === "held"
                      ? frame.blocked
                        ? frame.storing
                          ? "Waiting for store"
                          : "Waiting for RAM"
                        : "Held for load"
                      : [data(frame.detail[stage]), ...(stage === ex ? frame.forwarding : [])].join(
                          " · ",
                        );
                const issue =
                  live?.diagnosis?.cycle === cycle && live.diagnosis.stage === stage
                    ? "Wrong input"
                    : live?.error?.cycle === cycle && live.error.stage === stage
                      ? "First difference"
                      : undefined;
                const producer =
                  stage === ex &&
                  execution?.inputs.some(
                    (input) =>
                      input.writer === first + i && origins?.get(input.writer)?.cycle === cycle,
                  );
                const cellLabel =
                  description +
                  " · " +
                  say("Cycle {n}", { n: cycle }) +
                  " · " +
                  data(stageNames[stage]) +
                  " · " +
                  data(action) +
                  (issue ? " · " + data(issue) : producer ? " · Input source" : "");
                return (
                  <button
                    key={cycle}
                    type="button"
                    data-cycle-cell={state}
                    data-producer={producer || undefined}
                    data-issue={issue}
                    aria-label={cellLabel}
                    title={cellLabel}
                    aria-current={cycle === t ? "step" : undefined}
                    style={{ "--row": row, "--col": cycle - start + 2 } as CSSProperties}
                    onClick={() => {
                      view.set({ selected: first + i });
                      seek(cycle);
                    }}
                  >
                    {state === "held" ? frame.blocked && stage === ex + 1 ? "RAM" : say("Hold") : state === "flushed" ? say("Flush") : data(stageLabels[stage])}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
