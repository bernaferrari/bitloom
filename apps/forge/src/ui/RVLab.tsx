import { useLabText } from "./labText";
import { RVChecks } from "./RVChecks";
import { RVValueTrace } from "./RVValueTrace";
import { compareRepair } from "./pipelineSelection";
import { pipelineDrafts as drafts } from "./machineDrafts";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { changeDepth, depths, stageLayout } from "../game/depth";
import { buildRVGraphics } from "../game/rvGpu";
import { renderFrame } from "../game/pixelTrace";
import { flushPendingSave } from "../state/storage";
import { rvExperiment } from "../game/rvExperiment";
import type { PipelineFrame } from "../game/pipelineSignals";
import { configureRV, settings } from "../game/rvHardware";
import { timings } from "../game/rvMemory";
import { programRV, rvSource, rvLessons, rvLine, rvSourceLine } from "../game/rvProgram";
import type { Project } from "../model/types";
import {
  editor,
  engine,
  loadProject,
  commit,
  enterChip,
  requestFit,
  clockCycles,
} from "../state/editor";
import { rememberTab } from "./PipelineDesign";
import { I } from "./icons";
import "./rvLab.css";

const originalProgram = new WeakMap<PipelineFrame[], string>();
const repairs = new WeakMap<PipelineFrame[], NonNullable<ReturnType<typeof compareRepair>>>();
export function RVLab({
  project: p,
  seek,
  follow,
  close,
}: {
  project: Project;
  seek: (t: number) => void;
  follow: (t: number, stage: number) => void;
  close?: () => void;
}) {
  const { say, rich, data } = useLabText();
  const { live, rows, bad } = rvExperiment(p);
  const repair = repairs.get(live.trace);
  const original = originalProgram.get(live.trace);
  const { forward, timing } = settings(p);
  const preset = timings.find(
    (x) => x.fetch === timing?.fetch && x.load === timing.load && x.store === timing.store,
  );
  const lastWrite = live.actual.writes.at(-1);
  const stop = live.stop;
  const stopPC = live.trap === "End of ROM" ? 1024 : 4 * (stop?.executing ?? 0);
  const stopWord = stop?.words[stop.layout.ex];
  const { error, diagnosis: cause, misses, transactions: bus, actual } = live;
  const depth = stageLayout(p.circuits[p.main]!).ids.length;
  const t = clockCycles();
  const calls = live.calls;
  const activeCall = calls
    .filter((c) => c.cycle <= t && (c.returned == null || c.returned >= t))
    .at(-1);
  const [editing, setEditing] = useState(false);
  const [message, report] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const program = useMemo(() => rvSource(p), [p]);
  const [, refreshDraft] = useState(0);
  const source = drafts.get(p) ?? program;
  const lesson = rvLessons.find((l) => l.source === program);
  const last = actual.stores.at(-1);
  const at = bus.find((v) => v.cycle <= t && t <= v.cycle + v.delay);
  const fill = misses.find((v) => v.cycle === t);
  const canCompare = live.complete && bad < 0;
  function update(code: string) {
    report("");
    drafts.set(p, code);
    refreshDraft((n) => n + 1);
  }
  function editInstruction(pc: number) {
    const line = rvSourceLine(program, pc);
    if (!line) return;
    setEditing(true);
    requestAnimationFrame(() => {
      const el = input.current;
      if (!el) return;
      const lines = program.split("\n");
      const start = lines.slice(0, line - 1).reduce((n, v) => n + v.length + 1, 0);
      el.focus();
      el.setSelectionRange(start, start + lines[line - 1]!.length);
      el.scrollTop = (line - 1) * parseFloat(getComputedStyle(el).lineHeight) - el.clientHeight / 2;
      el.scrollIntoView({ block: "nearest" });
    });
  }
  function apply(fn: () => Project, load = false, restore = original) {
    try {
      const edited = fn();
      if (edited === p) return;
      editor.set({ running: false, slowmo: false });
      commit(() => edited);
      const next = editor.get().project;
      if (next === p) return;
      if (!load && source !== program) drafts.set(next, source);
      rememberTab(next, "Design");
      report("");
      setEditing(false);
      engine.reset();
      const result = rvExperiment(next).live;
      if (restore !== undefined && restore !== rvSource(next)) originalProgram.set(result.trace, restore);
      const comparison = !load && error ? compareRepair(p, next) : undefined;
      if (comparison) repairs.set(result.trace, comparison);
      const event =
        (comparison && t === cause?.cycle ? comparison.after.cycle : comparison?.cycle) ??
        result.error?.cycle ??
        result.calls.find((c) => c.to != null && c.to !== c.pc + 4)?.returned ??
        result.calls[0]?.cycle ??
        (result.trap ? result.cycles - 2 : undefined) ??
        result.transactions.find((v) => !v.store)?.cycle ??
        result.trace.findIndex((f) => f.forwarding.length);
      seek(Math.max(0, event));
      requestFit();
    } catch (e) {
      report(e instanceof Error ? e.message : "Check the board.");
    }
  }
  function withGraphics() {
    try {
      if (!flushPendingSave()) throw Error("Save your CPU before making a copy.");
      const system = buildRVGraphics(64, p);
      editor.set({ running: false, slowmo: false });
      close?.();
      loadProject(system);
      renderFrame(system, engine);
    } catch (e) {
      report(e instanceof Error ? e.message : "Check the CPU memory port.");
    }
  }
  function open(...path: string[]) {
    editor.set({ running: false, slowmo: false });
    close?.();
    for (const id of path) enterChip(id);
  }
  function nextEvent(items: { cycle: number }[]) {
    const next = items.find((item) => item.cycle > t) ?? items[0];
    if (next) seek(next.cycle);
  }
  const forwardingControl = (
    <label data-flush-control="">
      <input
        type="checkbox"
        checked={forward}
        onChange={(e) => apply(() => configureRV(p, { forward: e.target.checked }))}
      />{say("Forward from Memory")}</label>
  );
  return (
    <div data-pipeline-design="" data-rv-lab="">
      <div ref={panel} data-program-chooser="">
        <select
          className="field"
          disabled={source !== program}
          aria-label={say("Experiment")}
          value={lesson?.name ?? ""}
          onChange={(e) => {
            const entry = rvLessons.find((x) => x.name === e.target.value);
            if (entry) apply(() => programRV(p, entry.source), true);
          }}
        >
          {!lesson && (
            <option value="" disabled>{say("Custom program")}</option>
          )}
          {rvLessons.map((l) => (
            <option key={l.name}>{data(l.name)}</option>
          ))}
        </select>
        <button
          data-design-link=""
          type="button"
          aria-expanded={editing}
          onClick={() => {
            setEditing(!editing);
            if (!editing) requestAnimationFrame(() => input.current?.focus());
          }}
        >
          {editing ? say("Close") : source !== program ? say("Draft") : say("Edit")} <I.chevron size={13} />
        </button>
      </div>
      {original && (
        <button
          type="button"
          data-design-link=""
          disabled={source !== program}
          onClick={() => apply(() => programRV(p, original), true)}
        >{say("Return to my program")}{" "}<I.arrowLeft size={13} />
        </button>
      )}
      {editing && (
        <section>
          <textarea
            className="field"
            aria-label={say("RISC-V assembly")}
            spellCheck={false}
            wrap="off"
            ref={input}
            rows={10}
            value={source}
            onChange={(e) => update(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                apply(() => programRV(p, source), true);
              }
            }}
          />
          <button
            type="button"
            data-assemble=""
            onClick={() => apply(() => programRV(p, source), true)}
          >{say("Assemble and run")}{" "}<I.play size={14} />
          </button>
          {source !== program && (
            <button type="button" data-design-link="" onClick={() => update(program)}>{say("Discard draft")}</button>
          )}
          <p>{say("{n} Use labels for branches and # for comments.", { n: timing ? say("RV32I · Use x0–x31 or names like sp and a0. End with halt or ebreak.") : say("Original ten-instruction decoder. End with halt.") })}</p>
          {timing && (
            <details data-rv-help="">
              <summary>{say("Instruction reference")}</summary>
              <p>{say("Registers · add sub sll slt sltu xor srl sra or and")}</p>
              <p>{say("Immediate · addi slti sltiu xori ori andi slli srli srai lui auipc")}</p>
              <p>{say("Memory · lb lbu lh lhu lw sb sh sw fence")}</p>
              <p>{say("Control · beq bne blt bge bltu bgeu jal jalr ecall ebreak")}</p>
              <p>{rich("Example · {part} reads an unsigned byte. {part2} calls a label. Use {part3} to return.", { part: <code>lbu a0, 3(sp)</code>, part2: <code>jal ra, sum</code>, part3: <code>ret</code> })}</p>
            </details>
          )}
        </section>
      )}
      {message && <p role="alert">{data(message)}</p>}
      <section aria-live="polite">
        {live.trap && (
          <div data-rv-error="">
            <h3>
              {live.trap}
              <small>PC {stopPC}</small>
            </h3>
            <button
              type="button"
              data-design-link=""
              onClick={() => follow(live.cycles - 2, stop!.layout.ex)}
            >
              {stopWord != null ? rvLine(stopWord) : say("Inspect instruction")}{" "}
              <span>{say("Cycle {n}", { n: live.cycles - 2 })}</span>
            </button>
            {live.trap === "Invalid data address" && (
              <p>{say("Byte {n} is outside RAM or misaligned. Use bytes 0–1023. Halfwords need an even address and words a multiple of four.", { n: stop?.result })}</p>
            )}
            {live.trap === "Invalid jump target" && (
              <p>{say("Target a multiple of four between bytes 0 and 1020. JALR clears bit zero first.")}</p>
            )}
            {live.trap === "End of ROM" && (
              <p>{say("Execution passed the last ROM word. Add a return, jump or halt before byte 1024.")}</p>
            )}
            {live.trap === "Illegal instruction" && (
              <p>{say("Check the ROM at byte {n}. End the program before it reaches an empty location.", { n: stopPC })}</p>
            )}
            {live.trap === "Environment call" && (
              <p>{say("This board has no operating system. Inspect the argument registers here.")}</p>
            )}
          </div>
        )}
        {bad >= 0 ? (
          <p role="alert">{say("Unsupported word at PC {n}. Edit the ROM to run this instruction set.", { n: bad * 4 })}</p>
        ) : live.invalid >= 0 ? (
          <button data-design-link="" onClick={() => seek(live.invalid)}>{say("Check the address at cycle {n}. Use aligned bytes 0–1020.", { n: live.invalid })}</button>
        ) : error ? (
          <div data-rv-error="">
            <h3>{say("First difference")}{" "}<small>{say("Cycle {n}", { n: error.cycle })}</small>
            </h3>
            <div data-compare-effects="">
              <span>{say("Expected")}</span>
              <code>{error.expected}</code>
              <span>{say("Observed")}</span>
              <code>{error.observed}</code>
            </div>
            <button
              type="button"
              data-design-link=""
              onClick={() =>
                error.stage == null ? seek(error.cycle) : follow(error.cycle, error.stage)
              }
            >{say("Show difference")}{" "}<I.route size={14} />
            </button>
            {cause && (
              <>
                <p>{say("At PC {pc}, Execute read {n} for x{reg} on input {lane}. {n2}", { pc: cause.pc, n: cause.found ?? "X", reg: cause.reg, lane: cause.lane, n2: cause.producer ? say("{producer} already had {needed}.", { producer: cause.producer, needed: cause.needed }) : say("It needed {n}.", { n: cause.needed }) })}</p>
                <button
                  type="button"
                  data-design-link=""
                  onClick={() => follow(cause.cycle, cause.stage)}
                >{say("Rewind to cycle {n}", { n: cause.cycle })}{" "}<I.route size={14} />
                </button>
                <button
                  type="button"
                  data-design-link=""
                  onClick={() => {
                    seek(cause.cycle);
                    open("alu", "forward" + cause.lane);
                  }}
                >{say("Inspect Forward {n}", { n: cause.lane })}{" "}<I.chevron size={14} />
                </button>
                {forwardingControl}
              </>
            )}
          </div>
        ) : !canCompare ? (!live.trap && (
            <p>{say("Check unknown signals and end with halt within {n} cycles.", { n: timing ? 2048 : 255 })}</p>
          )) : (
          <>
            <h3>{say("{n} cycles", { n: live.cycles })}{" "}<small>{say("Writes match reference")}</small>
            </h3>
            {repair && (
              <button
                type="button"
                data-design-link=""
                data-repair-result=""
                onClick={() => follow(repair.cycle, repair.after.result!.stage)}
              >
                <span>{say("PC {pc} · Pass {pass}", { pc: repair.after.pc, pass: repair.after.pass })}</span>
                <code>
                  {repair.after.result!.label} · {repair.before.result!.value ?? "X"} →{" "}
                  {repair.after.result!.value}
                </code>
              </button>
            )}
            {lastWrite && (!last || lastWrite.cycle > last.cycle) && (
              <button
                data-design-link=""
                type="button"
                onClick={() => follow(lastWrite.cycle, lastWrite.stage)}
              >{rich("Last register {part}", { part: <code>{lastWrite.value}</code> })}</button>
            )}
            {last && (
              <button
                data-design-link=""
                type="button"
                onClick={() => follow(last.cycle, last.stage)}
              >{rich("Last store {part}", { part: <code>{last.value}</code> })}</button>
            )}
            {!forward && rows.some((row) => row.error) ? (
              <p>{say("The extra fetch stalls hide a forwarding fault here. Select a row marked Check to see the first wrong value.")}</p>
            ) : (!repair && lesson && source === program && <p>{data(lesson.goal)}</p>)}
          </>
        )}
      </section>
      <RVValueTrace
        project={p}
        cycle={t}
        follow={follow}
        edit={source === program ? editInstruction : undefined}
      />
      {timing && (
        <RVChecks
          p={p}
          dirty={source !== program}
          openTest={(code) => {
            if (program === code && error?.stage != null) follow(error.cycle, error.stage);
            else apply(() => programRV(p, code), true, original ?? program);
            input.current?.blur();
            panel.current?.scrollIntoView({ block: "nearest" });
          }}
        />
      )}
      {calls.length > 0 && (
        <section>
          <h3>{say("Function calls")}{" "}<small>{say("Calls {length} · Depth {n}", { length: calls.length, n: Math.max(...calls.map((c) => c.depth)) + 1 })}</small>
          </h3>
          <div data-rv-calls="">
            {calls.map((c, i) => (
              <div key={c.cycle} data-current={c === activeCall || undefined}>
                <button
                  type="button"
                  style={{ "--call-depth": Math.min(c.depth, 5) } as CSSProperties}
                  aria-label={say("Call {n} at cycle {cycle}", { n: (i + 1), cycle: c.cycle })}
                  onClick={() => follow(c.cycle, depth - 3)}
                >
                  <span>
                    {c.depth ? "↳ " : ""}PC {c.pc} → {c.target}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={c.returned == null}
                  data-wrong={(c.to != null && c.to !== c.pc + 4) || undefined}
                  aria-label={say("Return {n} at cycle {returned}", { n: (i + 1), returned: c.returned })}
                  onClick={() => follow(c.returned!, depth - 3)}
                >
                  {c.to == null ? say("Open") : "↩ " + c.to}
                </button>
              </div>
            ))}
          </div>
          {activeCall ? (
            <p>{say("At entry, sp was {sp}. Register x{link} saves PC {n}. {n2}", { sp: activeCall.sp, link: activeCall.link, n: activeCall.pc + 4, n2: activeCall.to !== undefined && activeCall.to !== activeCall.pc + 4 ? say("The return went to PC {n}. Check how the link was restored.", { n: activeCall.to }) : "" })}</p>
          ) : (
            <p>{say("Choose a call or its return to follow the instruction through the pipeline.")}</p>
          )}
        </section>
      )}
      <section>
        <h3>{say("Cache size")}{" "}<small>{say("Lines per cache")}</small>
        </h3>
        <div data-rv-table="" role="group" aria-label={say("Compare cache sizes")}>
          <div>
            <span>{say("Lines")}</span>
            <span>{say("Fetch miss")}</span>
            <span>{say("Load miss")}</span>
            <span>{say("Cycles")}</span>
          </div>
          {rows.map((row) => (
            <button
              key={row.lines}
              type="button"
              aria-label={say("{n} cache lines", { n: row.lines })}
              aria-pressed={row.lines === live.lines}
              onClick={() => apply(() => configureRV(p, { lines: row.lines }))}
            >
              <b>{row.lines}</b>
              <span>{row.misses.length}</span>
              <span>{row.dataMisses}</span>
              <span>{row.error || !row.complete || bad >= 0 ? say("Check") : row.cycles}</span>
            </button>
          ))}
        </div>
      </section>
      <section>
        {timing ? (
          <>
            <h3>
              <label htmlFor="rv-latency">{say("Memory timing")}</label>
              <select
                id="rv-latency"
                className="field"
                value={preset?.name ?? ""}
                onChange={(e) => {
                  const profile = timings.find((x) => x.name === e.target.value);
                  if (profile) apply(() => configureRV(p, { timing: profile }));
                }}
              >
                {!preset && (
                  <option value="" disabled>{say("Custom")}</option>
                )}
                {timings.map((x) => (
                  <option key={x.name}>{data(x.name)}</option>
                ))}
              </select>
            </h3>
            <p>{say("Extra cycles per fetch miss, load miss and store")}</p>
            <div data-rv-costs="">
              {([["fetch", "Fetch"], ["load", "Load"], ["store", "Store"]] as const).map(([k, name]) => (
                <span key={k}>
                  {data(name)} <b>+{timing[k]}</b>
                </span>
              ))}
            </div>
            <p>{say("{n} cycles waiting for data. Fetch can fill a line while the pipeline waits.", { n: live.waitCycles })}</p>
          </>
        ) : (
          <p>{say("Each fetch miss costs one cycle. Loads can read RAM on a miss in the same cycle.")}</p>
        )}
        <div data-rv-jumps="">
          <button type="button" disabled={!misses.length} onClick={() => nextEvent(misses)}>{say("Next fetch miss")}</button>
          <button type="button" disabled={!bus.length} onClick={() => nextEvent(bus)}>{say("Next access")}</button>
        </div>
        {fill && (
          <p>{say("Fetch fills line {line} from PC {address}{n}.", { line: fill.line, address: fill.address, n: fill.resident != null ? say(", replacing PC {n}", { n: fill.resident }) : "" })}</p>
        )}
        {at && (
          <div data-rv-response="">
            <h3>{say("{n} · byte {address}", { n: at.store ? say("Store") : at.hit ? say("Load hit") : say("Load miss"), address: at.address })}{" "}<small>{say("Line {n}", { n: at.line })}</small>
            </h3>
            {at.delay > 0 && (
              <div data-rv-wait="" aria-label={say("Memory transaction")}>
                {Array.from({ length: at.delay + 1 }, (_, i) => (
                  <button
                    type="button"
                    aria-label={say("Memory cycle {n}", { n: (at.cycle + i) })}
                    aria-current={at.cycle + i === t ? "step" : undefined}
                    data-elapsed={at.cycle + i < t || undefined}
                    key={i}
                    onClick={() => seek(at.cycle + i)}
                  />
                ))}
              </div>
            )}
            {at.cycle + at.delay > t ? (
              <button type="button" data-design-link="" onClick={() => seek(at.cycle + at.delay)}>{say("{n} cycles left", { n: at.cycle + at.delay - t })}{" "}<span>{say("Response at {n} →", { n: at.cycle + at.delay })}</span>
              </button>
            ) : (
              <p>
                {at.store ? say("Write") : say("Read")} {at.value ?? "X"}
                {at.resident != null && !at.hit ? say(", replacing byte {n}", { n: at.resident }) : ""}.
              </p>
            )}
          </div>
        )}
        {bus.length > 0 && (
          <div data-rv-bus="" aria-label={say("Data cache accesses")}>
            {bus.map((v) => (
              <button
                type="button"
                key={v.cycle}
                aria-current={v === at ? "step" : undefined}
                onClick={() => seek(v.cycle)}
              >
                <span>{say("Cycle {n}", { n: v.cycle })}</span>
                <span>{say("Byte {n}", { n: v.address })}</span>
                <span>{v.store ? say("Store") : v.hit ? say("Hit") : say("Miss")}</span>
              </button>
            ))}
          </div>
        )}
      </section>
      <section>
        <h3>{say("Pipeline depth")}{" "}<small>{say("{n} stages", { n: depth })}</small>
        </h3>
        <div data-stage-count="">
          {depths.map((n) => (
            <button
              key={n}
              aria-label={say("{n} stages", { n })}
              type="button"
              aria-pressed={depth === n}
              onClick={() => apply(() => changeDepth(p, n))}
            >
              {n}
            </button>
          ))}
        </div>
        {!cause && forwardingControl}
        <p>{say("Changing hardware resets the CPU. Undo restores your last design.")}</p>
      </section>
      <section>
        <h3>{say("Explore the hardware")}</h3>
        <button type="button" data-design-link="" onClick={() => open("ifetch", "rv")}>{say("RISC-V decoder")}{" "}<I.chevron size={14} />
        </button>
        {timing && (
          <>
            <button
              type="button"
              data-design-link=""
              onClick={() => open("alu", "core", "integer")}
            >{say("Integer ALU")}{" "}<I.chevron size={14} />
            </button>
            <button type="button" data-design-link="" onClick={() => open("alu", "core", "branch")}>{say("Branches and jumps")}{" "}<I.chevron size={14} />
            </button>
            <button
              type="button"
              data-design-link=""
              onClick={() => open("memory", "mem", "timer")}
            >{say("Memory timer")}{" "}<I.chevron size={14} />
            </button>
          </>
        )}
        <button type="button" data-design-link="" onClick={() => open("ifetch", "cache")}>{say("Instruction cache")}{" "}<I.chevron size={14} />
        </button>
        <button type="button" data-design-link="" onClick={() => open("memory", "mem", "cache")}>{say("Data cache")}{" "}<I.chevron size={14} />
        </button>
        <p>{say("Two copies share one editable design. Stores update both RAM and the local cache. Each line holds one 32-bit word.")}</p>
        {timing && (
          <a href="#/rvstack" data-link="">{say("Trace a recursive sum")}{" "}<I.chevron size={14} />
          </a>
        )}
        {timing && (
          <a href="#/duo" data-link="">{say("Explore two cores")}{" "}<I.chevron size={14} />
          </a>
        )}
        <a href="#/rvdebug" data-link="">{say("Debug a forwarding fault")}{" "}<I.chevron size={14} />
        </a>
      </section>
      <section>
        <h3>{say("Drive a display")}</h3>
        <p>{say("Copy your pipeline and instruction cache into a new project with shared memory, a 64-lane GPU and a waveform program.")}</p>
        <button
          type="button"
          data-design-link=""
          onClick={withGraphics}
          disabled={source !== program}
        >{say("Use this CPU with a GPU")}{" "}<I.chevron size={14} />
        </button>
        {source !== program && <p>Assemble your draft first to keep it in the CPU project.</p>}
      </section>
    </div>
  );
}
