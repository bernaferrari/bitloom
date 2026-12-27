import { useLabText } from "./labText";
import { pipelineDrafts as drafts } from "./machineDrafts";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { isRV } from "../game/rvProgram";
import { designExamples, lessons, measurePipeline } from "../game/architecture";
import { changeDepth, depths, setFlush, stageLayout } from "../game/depth";
import { programSource, pipelineWords, programPipeline, translateWord } from "../game/isaBridge";
import { instruction } from "../game/mips";
import { cpuLine } from "../game/pixelProgram";
import { hardwareTrace } from "../game/pipelineSignals";
import { electricalRevision, type ElectricalRevision } from "../sim/electrics";
import type { Project } from "../model/types";
import { clockCycles, commit, editor, engine, enterChip, requestFit } from "../state/editor";
import { I } from "./icons";
import "./pipelineDesign.css";

type Mode = "Live state" | "Program" | "Design";
const tabs = new WeakMap<ElectricalRevision, Mode>();
export const initialTab = (p: Project) =>
  tabs.get(electricalRevision(p)) ?? (isRV(p) || designExamples.has(p) ? "Design" : "Live state");
export function rememberTab(p: Project, mode: Mode) {
  tabs.set(electricalRevision(p), mode);
}

export function PipelineDesign({
  project: p,
  seek,
  close,
  follow,
}: {
  project: Project;
  seek: (cycle: number) => void;
  close?: () => void;
  follow: (cycle: number, stage?: number) => void;
}) {
  const { say, rich, data } = useLabText();
  const [message, setMessage] = useState("");
  const [, update] = useState(0);
  const count = stageLayout(p.circuits[p.main]!).ids.length;
  const { groups, actual, reference, error, escaped, complete } = measurePipeline(p);
    const buffers = count - 5;
  const writes = actual.writes.length;
  const stores = actual.stores.length;
  const trace = hardwareTrace(p);
  const words = useMemo(() => pipelineWords(p), [p]);
  const rom = useMemo(() => programSource(p, words), [p, words]);
  const code = useRef<HTMLTextAreaElement>(null);
  function editCode() {
    code.current?.focus({ preventScroll: true });
    code.current?.scrollIntoView({ block: "center" });
  }
  const summary = useRef<HTMLElement>(null);
  const last = actual.stores.at(-1);
  const value = last && trace[last.cycle]?.value;

  const source = drafts.get(p) ?? rom;
  const lesson = lessons.find((t) => t.source === source);
  const current = lessons.find((t) => t.source === rom);
  const firstArm = words.findIndex((w) => translateWord(w));
  const active = trace[0]!.clearBuffers;
  const [selectedPc, setSelectedPc] = useState<number>();
  const pcs = Array.from(groups.keys());
  const focus =
    selectedPc != null && groups.has(selectedPc)
      ? selectedPc
      : groups.has(firstArm)
        ? firstArm
        : (pcs.find((pc) => groups.get(pc)!.length > 1) ?? pcs[0]);
  const passes = focus == null ? [] : (groups.get(focus) ?? []);
  const run = passes[0];
  const time = clockCycles();
  const raw = focus == null ? 0 : (words[focus] ?? 0);
  const translated = translateWord(raw);
  const arm = translated?.word === run?.word ? translated : undefined;
  const jump = trace.findIndex((f) => f.events.includes("redirect"));
  const delta = actual.cycles - reference.cycles;
  const max = Math.max(1, actual.cycles, reference.cycles);
  function draft(s: string) {
    drafts.set(p, s);
    update((n) => n + 1);
    setMessage("");
  }
  function apply(edit: () => Project, assemble = false) {
    try {
      const next = edit();
      if (next === p) return;
      editor.set({ running: false, slowmo: false });
      commit(() => next);
      const live = editor.get().project;
      if (live === p) return;
      rememberTab(live, "Design");
      if (assemble) setSelectedPc(undefined);
      if (!assemble && source !== rom) drafts.set(live, source);
      setMessage("");
      engine.reset();
      const frames = hardwareTrace(live);
      const fault = measurePipeline(live).error;
      const witness = frames.findIndex((f) => f.events.includes("redirect"));
      seek(fault?.cycle ?? (witness < 0 ? Math.min(4, frames.length - 1) : witness));
      requestFit();
      if (assemble) summary.current?.scrollIntoView({ block: "nearest" });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : say("Check the circuit."));
    }
  }
  function open(path: string[], cycle?: number) {
    editor.set({ running: false, slowmo: false });
    if (cycle !== undefined && cycle >= 0) seek(cycle);
    close?.();
    for (const part of path) enterChip(part);
  }
  return (
    <div data-pipeline-design="">
      <div data-program-chooser="">
        <select
          className="field"
          aria-label={say("Experiment")}
          value={lesson?.name ?? ""}
          onChange={(e) => {
            draft(lessons.find((t) => t.name === e.target.value)!.source);
            editCode();
          }}
        >
          <option value="" disabled>{say("Custom program")}</option>
          {lessons.map((t) => (
            <option key={t.name}>{data(t.name)}</option>
          ))}
        </select>
        <button type="button" data-design-link="" onClick={editCode}>
          {source !== rom ? say("Draft") : say("Edit")} <I.chevron size={13} />
        </button>
      </div>
      <section>
        <h3>{say("Pipeline depth")}{" "}<small>{say("Stages")}</small>
        </h3>
        <div data-stage-count="" role="group" aria-label={say("Pipeline depth")}>
          {depths.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === count}
              aria-label={say("{n} stages", { n })}
              onClick={() => apply(() => changeDepth(p, n))}
            >
              {n}
            </button>
          ))}
        </div>
        <p>
          {count === 5 ? say("Add a buffer between Fetch and Decode. It holds an instruction and its address for one clock.") : count === 6 ? say("B1 delays decoding by 1 cycle. A taken branch must clear 3 earlier stages.") : say("B1–B{buffers} delay decoding by {buffers2} cycles. A taken branch must clear {n} earlier stages.", { buffers, buffers2: buffers, n: (count - 3) })}
        </p>
        {count > 5 && (
          <>
            <button type="button" data-design-link="" onClick={() => open(["fetchBuffer1"], jump)}>{say("Open buffer registers")}{" "}<I.chevron size={14} />
            </button>
            <label data-flush-control="">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => apply(() => setFlush(p, e.target.checked))}
              />{say("Flush buffers on branch")}</label>
          </>
        )}
      </section>
      <section ref={summary} aria-live="polite">
        <h3>{say("Same program")}{" "}<small>{complete ? say("Cycles") : say("Trace incomplete")}</small>
        </h3>
        {(
          [
            [say("{n} stages", { n: 5 }), reference.cycles],
            [say("Yours"), actual.cycles],
          ] as const
        ).map(([label, value]) => (
          <div
            key={label}
            data-design-bar=""
            style={{ "--length": (value / max) * 100 + "%" } as CSSProperties}
          >
            <span>{label}</span>
            <i />
            <b>{value}</b>
          </div>
        ))}
        {error ? (
          <>
            <strong>{say("First difference · cycle {n}", { n: error.cycle })}</strong>
            <div data-compare-effects="">
              <span>{say("Expected")}</span>
              <code>{error.expected}</code>
              <span>{say("Observed")}</span>
              <code>{error.actual}</code>
            </div>
            <button
              data-design-link=""
              type="button"
              onClick={() => follow(error.cycle, error.stage)}
            >{say("Trace the difference")}<I.route size={14} />
            </button>
            {escaped && (
              <>
                <p>{say("At cycle {cycle}, PC {pc} advanced from {n} despite a taken branch.", { cycle: escaped.cycle, pc: escaped.pc, n: trace[0]!.layout.names[escaped.stage] })}</p>
                <button
                  data-design-link=""
                  type="button"
                  onClick={() => follow(escaped.cycle, escaped.stage)}
                >{say("Rewind to the missed flush")}<I.route size={14} />
                </button>
              </>
            )}
          </>
        ) : complete ? (
          <>
            <strong>{say("All results match · {writes} register writes · {stores} stores", { writes, stores })}</strong>
            {last && (
              <button type="button" data-design-link="" onClick={() => seek(last.cycle)}>{rich("Last store {part}", { part: <code>{last.text}</code> })}</button>
            )}
            {value != null && value > 0x7fffffff && (
              <p>{say("Signed {n} · 0x{n2}", { n: value | 0, n2: value.toString(16).toUpperCase() })}</p>
            )}
            {delta > 0 && current && active && delta === (count - 5) * (actual.branches + 1) && (
              <p>{say("+{delta} cycles. Each buffer costs one cycle to fill and one per taken branch ({branches}).", { delta, branches: actual.branches })}</p>
            )}
          </>
        ) : (
          <p>{say("Check for unknown signals or add a final beq $0, $0, -1. The trace stops at 255 cycles.")}</p>
        )}
        {jump >= 0 && (
          <button
            type="button"
            data-design-link=""
            onClick={() => follow(jump, trace[0]!.layout.ex)}
          >{say("Follow a taken branch")}<I.route size={14} />
          </button>
        )}
      </section>
      {run && focus != null && (
        <section>
          <h3>
            {pcs.length > 1 ? (
              <select
                aria-label={say("Arithmetic instruction")}
                className="field"
                value={focus}
                onChange={(e) => setSelectedPc(Number(e.target.value))}
              >
                {pcs.map((pc) => (
                  <option value={pc} key={pc}>
                    PC {4 * pc}
                  </option>
                ))}
              </select>
            ) : (
              "PC " + 4 * focus
            )}{" "}
            <small>
              {passes.length === 1 ? say("1 pass") : say("{n} passes", { n: passes.length })}
            </small>
          </h3>
          <code data-source-op="">{arm?.text ?? cpuLine(run.word)}</code>
          {arm && (
            <p>{say("Decoded as {n}. R{rd} shares register ${rd2}.", { n: cpuLine(arm.word), rd: instruction(run.word).rd, rd2: instruction(run.word).rd })}</p>
          )}
          <div data-execute-passes="">
            {passes.map(({ cycle, expression }) => (
              <button
                type="button"
                key={cycle}
                aria-current={time === cycle ? "step" : undefined}
                onClick={() => follow(cycle, trace[0]!.layout.ex)}
              >
                <span>{say("Cycle {n}", { n: cycle })}</span>
                <code>{expression}</code>
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h3>{say("Program")}{" "}<small>{source !== rom ? say("Draft") : say("In ROM")}</small>
        </h3>
        {lesson && <p>{data(lesson.goal)}</p>}
        <textarea
          ref={code}
          aria-label={say("Pipeline assembly")}
          className="field"
          spellCheck={false}
          wrap="off"
          rows={7}
          value={source}
          onChange={(e) => draft(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              apply(() => programPipeline(p, source), true);
            }
          }}
        />
        <button
          data-assemble=""
          type="button"
          onClick={() => apply(() => programPipeline(p, source), true)}
        >{say("Assemble and run")}<I.play size={13} />
        </button>
        {firstArm >= 0 && (
          <button
            data-design-link=""
            type="button"
            onClick={() =>
              open(
                ["ifetch", "adapter"],
                trace.findIndex((f) => f.pc === firstArm),
              )
            }
          >{say("Inspect A32 adapter")}<I.chevron size={14} />
          </button>
        )}

        <details>
          <summary>{say("Instructions and registers")}</summary>
          <p>{say("Use addiu, addu, subu, and, or, xor, lw, sw, beq or bne with $0–$31. Branch offsets count words. Start a comment with a semicolon.")}</p>
          <p>{say("Use arm.add, arm.sub, arm.eor, arm.and or arm.orr with three registers. R1–R12 share $1–$12. The adapter accepts unconditional A32 operations without shifts or flag writes.")}</p>
        </details>
        <p>{say("Changes reset the CPU. Undo restores the previous circuit or program.")}</p>
      </section>
      {message && <p role="alert">{data(message)}</p>}
    </div>
  );
}
