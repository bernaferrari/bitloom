import { useMemo, useRef, useState, type CSSProperties } from "react";
import { isRV } from "../game/rvProgram";
import { designExamples, lessons, measurePipeline } from "../game/architecture";
import { changeDepth, depths, setFlush, stageLayout } from "../game/depth";
import { programSource, pipelineWords, programPipeline, translateWord } from "../game/isaBridge";
import { instruction } from "../game/mips";
import { cpuLine } from "../game/pixelProgram";
import { hardwareTrace } from "../game/pipelineSignals";
import type { Project } from "../model/types";
import { clockCycles, commit, editor, engine, enterChip, requestFit } from "../state/editor";
import { I } from "./icons";
import "./pipelineDesign.css";

type Mode = "Live state" | "Program" | "Design";
const tabs = new WeakMap<Project, Mode>();
const drafts = new WeakMap<Project, string>();
export const initialTab = (p: Project) =>
  tabs.get(p) ?? (isRV(p) || designExamples.has(p) ? "Design" : "Live state");
export function rememberTab(p: Project, mode: Mode) {
  tabs.set(p, mode);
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
  const [message, setMessage] = useState("");
  const [, update] = useState(0);
  const count = stageLayout(p.circuits[p.main]!).ids.length;
  const { groups, actual, reference, error, escaped, complete } = measurePipeline(p);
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
      setMessage(e instanceof Error ? e.message : "Check the circuit.");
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
          aria-label="Experiment"
          value={lesson?.name ?? ""}
          onChange={(e) => {
            draft(lessons.find((t) => t.name === e.target.value)!.source);
            editCode();
          }}
        >
          <option value="" disabled>
            Custom program
          </option>
          {lessons.map((t) => (
            <option key={t.name}>{t.name}</option>
          ))}
        </select>
        <button type="button" data-design-link="" onClick={editCode}>
          {source !== rom ? "Draft" : "Edit"} <I.chevron size={13} />
        </button>
      </div>
      <section>
        <h3>
          Pipeline depth <small>Stages</small>
        </h3>
        <div data-stage-count="" role="group" aria-label="Pipeline depth">
          {depths.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === count}
              aria-label={n + " stages"}
              onClick={() => apply(() => changeDepth(p, n))}
            >
              {n}
            </button>
          ))}
        </div>
        <p>
          {count === 5
            ? "Add a buffer between Fetch and Decode. It holds an instruction and its address for one clock."
            : "B1" +
              (count > 6 ? "–B" + (count - 5) : "") +
              (count === 6 ? " delays decoding by " : " delay decoding by ") +
              (count - 5) +
              " cycle" +
              (count > 6 ? "s" : "") +
              ". A taken branch must clear " +
              (count - 3) +
              " earlier stages."}
        </p>
        {count > 5 && (
          <>
            <button type="button" data-design-link="" onClick={() => open(["fetchBuffer1"], jump)}>
              Open buffer registers <I.chevron size={14} />
            </button>
            <label data-flush-control="">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => apply(() => setFlush(p, e.target.checked))}
              />
              Flush buffers on branch
            </label>
          </>
        )}
      </section>
      <section ref={summary} aria-live="polite">
        <h3>
          Same program <small>{complete ? "Cycles" : "Trace incomplete"}</small>
        </h3>
        {(
          [
            ["5 stages", reference.cycles],
            ["Yours", actual.cycles],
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
            <strong>First difference · cycle {error.cycle}</strong>
            <div data-compare-effects="">
              <span>Expected</span>
              <code>{error.expected}</code>
              <span>Observed</span>
              <code>{error.actual}</code>
            </div>
            <button
              data-design-link=""
              type="button"
              onClick={() => follow(error.cycle, error.stage)}
            >
              Trace the difference
              <I.route size={14} />
            </button>
            {escaped && (
              <>
                <p>
                  At cycle {escaped.cycle}, PC {escaped.pc} advanced from{" "}
                  {trace[0]!.layout.names[escaped.stage]} despite a taken branch.
                </p>
                <button
                  data-design-link=""
                  type="button"
                  onClick={() => follow(escaped.cycle, escaped.stage)}
                >
                  Rewind to the missed flush
                  <I.route size={14} />
                </button>
              </>
            )}
          </>
        ) : complete ? (
          <>
            <strong>
              {actual.writes.length} register {actual.writes.length === 1 ? "write" : "writes"} and{" "}
              {actual.stores.length} {actual.stores.length === 1 ? "store" : "stores"} match
            </strong>
            {last && (
              <button type="button" data-design-link="" onClick={() => seek(last.cycle)}>
                Last store <code>{last.text}</code>
              </button>
            )}
            {value != null && value > 0x7fffffff && (
              <p>
                Signed {value | 0} · 0x{value.toString(16).toUpperCase()}
              </p>
            )}
            {delta > 0 && current && active && delta === (count - 5) * (actual.branches + 1) && (
              <p>
                +{delta} cycles. Each buffer costs one cycle to fill and one per taken branch (
                {actual.branches}).
              </p>
            )}
          </>
        ) : (
          <p>
            Check for unknown signals or add a final beq $0, $0, -1. The trace stops at 255 cycles.
          </p>
        )}
        {jump >= 0 && (
          <button
            type="button"
            data-design-link=""
            onClick={() => follow(jump, trace[0]!.layout.ex)}
          >
            Follow a taken branch
            <I.route size={14} />
          </button>
        )}
      </section>
      {run && focus != null && (
        <section>
          <h3>
            {pcs.length > 1 ? (
              <select
                aria-label="Arithmetic instruction"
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
              {passes.length} {passes.length === 1 ? "pass" : "passes"}
            </small>
          </h3>
          <code data-source-op="">{arm?.text ?? cpuLine(run.word)}</code>
          {arm && (
            <p>
              Decoded as {cpuLine(arm.word)}. R{instruction(run.word).rd} shares register $
              {instruction(run.word).rd}.
            </p>
          )}
          <div data-execute-passes="">
            {passes.map(({ cycle, expression }) => (
              <button
                type="button"
                key={cycle}
                aria-current={time === cycle ? "step" : undefined}
                onClick={() => follow(cycle, trace[0]!.layout.ex)}
              >
                <span>Cycle {cycle}</span>
                <code>{expression}</code>
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h3>
          Program <small>{source !== rom ? "Draft" : "In ROM"}</small>
        </h3>
        {lesson && <p>{lesson.goal}</p>}
        <textarea
          ref={code}
          aria-label="Pipeline assembly"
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
        >
          Assemble and run
          <I.play size={13} />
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
          >
            Inspect A32 adapter
            <I.chevron size={14} />
          </button>
        )}

        <details>
          <summary>Instructions and registers</summary>
          <p>
            Use addiu, addu, subu, and, or, xor, lw, sw, beq or bne with $0–$31. Branch offsets
            count words. Start a comment with a semicolon.
          </p>
          <p>
            Use arm.add, arm.sub, arm.eor, arm.and or arm.orr with three registers. R1–R12 share
            $1–$12. The adapter accepts unconditional A32 operations without shifts or flag writes.
          </p>
        </details>
        <p>Changes reset the CPU. Undo restores the previous circuit or program.</p>
      </section>
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
