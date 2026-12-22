import { type CSSProperties, useMemo, useRef, useState } from "react";
import { changeDepth, depths, stageLayout } from "../game/depth";
import { buildRVGraphics } from "../game/rvGpu";
import { renderFrame } from "../game/pixelTrace";
import { flushPendingSave } from "../state/storage";
import { rvExperiment } from "../game/rvExperiment";
import { configureRV, settings } from "../game/rvHardware";
import { timings } from "../game/rvMemory";
import { programRV, rvSource, rvLessons, rvLine } from "../game/rvProgram";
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

const drafts = new WeakMap<Project, string>();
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
  const { live, rows, bad } = rvExperiment(p);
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
  const input = useRef<HTMLTextAreaElement>(null);
  const program = useMemo(() => rvSource(p), [p]);
  const [draft, save] = useState<{ project: Project; code: string }>();
  const source = draft?.project === p ? draft.code : (drafts.get(p) ?? program);
  const lesson = rvLessons.find((l) => l.source === source);
  const last = actual.stores.at(-1);
  const at = bus.find((v) => v.cycle <= t && t <= v.cycle + v.delay);
  const fill = misses.find((v) => v.cycle === t);
  const canCompare = live.complete && bad < 0;
  function update(code: string) {
    report("");
    drafts.set(p, code);
    save({ project: p, code });
  }
  function apply(fn: () => Project, load = false) {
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
      const event =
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
  return (
    <div data-pipeline-design="" data-rv-lab="">
      <div data-program-chooser="">
        <select
          className="field"
          aria-label="Experiment"
          value={lesson?.name ?? ""}
          onChange={(e) => {
            const entry = rvLessons.find((x) => x.name === e.target.value);
            if (entry) apply(() => programRV(p, entry.source), true);
          }}
        >
          {!lesson && (
            <option value="" disabled>
              Custom program
            </option>
          )}
          {rvLessons.map((l) => (
            <option key={l.name}>{l.name}</option>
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
          {editing ? "Close" : source !== program ? "Draft" : "Edit"} <I.chevron size={13} />
        </button>
      </div>
      {editing && (
        <section>
          <textarea
            className="field"
            aria-label="RISC-V assembly"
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
          >
            Assemble and run <I.play size={14} />
          </button>
          <p>
            {timing
              ? "RV32I · Use x0–x31 or names like sp and a0. End with halt or ebreak."
              : "Original ten-instruction decoder. End with halt."}{" "}
            Use labels for branches and # for comments.
          </p>
          {timing && (
            <details data-rv-help="">
              <summary>Instruction reference</summary>
              <p>Registers · add sub sll slt sltu xor srl sra or and</p>
              <p>Immediate · addi slti sltiu xori ori andi slli srli srai lui auipc</p>
              <p>Memory · lb lbu lh lhu lw sb sh sw fence</p>
              <p>Control · beq bne blt bge bltu bgeu jal jalr ecall ebreak</p>
              <p>
                Example · <code>lbu a0, 3(sp)</code> reads an unsigned byte.{" "}
                <code>jal ra, sum</code> calls a label. Use <code>ret</code> to return.
              </p>
            </details>
          )}
        </section>
      )}
      {message && <p role="alert">{message}</p>}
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
              {stopWord != null ? rvLine(stopWord) : "Inspect instruction"}{" "}
              <span>Cycle {live.cycles - 2}</span>
            </button>
            {live.trap === "Invalid data address" && (
              <p>
                Byte {stop?.result} is outside RAM or misaligned. Use bytes 0–1023. Halfwords need
                an even address and words a multiple of four.
              </p>
            )}
            {live.trap === "Invalid jump target" && (
              <p>Target a multiple of four between bytes 0 and 1020. JALR clears bit zero first.</p>
            )}
            {live.trap === "End of ROM" && (
              <p>
                Execution passed the last ROM word. Add a return, jump or halt before byte 1024.
              </p>
            )}
            {live.trap === "Illegal instruction" && (
              <p>
                Check the ROM at byte {stopPC}. End the program before it reaches an empty location.
              </p>
            )}
            {live.trap === "Environment call" && (
              <p>This board has no operating system. Inspect the argument registers here.</p>
            )}
          </div>
        )}
        {bad >= 0 ? (
          <p role="alert">
            Unsupported word at PC {bad * 4}. Edit the ROM to run this instruction set.
          </p>
        ) : live.invalid >= 0 ? (
          <button data-design-link="" onClick={() => seek(live.invalid)}>
            Check the address at cycle {live.invalid}. Use aligned bytes 0–1020.
          </button>
        ) : error ? (
          <div data-rv-error="">
            <h3>
              First difference <small>Cycle {error.cycle}</small>
            </h3>
            <div data-compare-effects="">
              <span>Expected</span>
              <code>{error.expected}</code>
              <span>Observed</span>
              <code>{error.observed}</code>
            </div>
            <button
              type="button"
              data-design-link=""
              onClick={() =>
                error.stage == null ? seek(error.cycle) : follow(error.cycle, error.stage)
              }
            >
              Show difference <I.route size={14} />
            </button>
            {cause && (
              <>
                <p>
                  At PC {cause.pc}, Execute read {cause.found ?? "X"} for x{cause.reg} on input{" "}
                  {cause.lane}.{" "}
                  {cause.producer
                    ? cause.producer + " already had " + cause.needed + "."
                    : "It needed " + cause.needed + "."}
                </p>
                <button
                  type="button"
                  data-design-link=""
                  onClick={() => follow(cause.cycle, cause.stage)}
                >
                  Rewind to cycle {cause.cycle} <I.route size={14} />
                </button>
                <button
                  type="button"
                  data-design-link=""
                  onClick={() => {
                    seek(cause.cycle);
                    open("alu", "forward" + cause.lane);
                  }}
                >
                  Inspect Forward {cause.lane} <I.chevron size={14} />
                </button>
              </>
            )}
          </div>
        ) : !canCompare ? (
          !live.trap && (
            <p>Check unknown signals and end with halt within {timing ? 2048 : 255} cycles.</p>
          )
        ) : (
          <>
            <h3>
              {live.cycles} cycles <small>Writes match reference</small>
            </h3>
            {lastWrite && (!last || lastWrite.cycle > last.cycle) && (
              <button data-design-link="" type="button" onClick={() => seek(lastWrite.cycle)}>
                Last register <code>{lastWrite.value}</code>
              </button>
            )}
            {last && (
              <button data-design-link="" type="button" onClick={() => seek(last.cycle)}>
                Last store <code>{last.value}</code>
              </button>
            )}
            {!forward && rows.some((row) => row.error) ? (
              <p>
                The extra fetch stalls hide a forwarding fault here. Select a row marked Check to
                see the first wrong value.
              </p>
            ) : (
              lesson && source === program && <p>{lesson.goal}</p>
            )}
          </>
        )}
      </section>
      {calls.length > 0 && (
        <section>
          <h3>
            Function calls{" "}
            <small>
              {calls.length} {calls.length === 1 ? "call" : "calls"} ·{" "}
              {Math.max(...calls.map((c) => c.depth)) + 1} deep
            </small>
          </h3>
          <div data-rv-calls="">
            {calls.map((c, i) => (
              <div key={c.cycle} data-current={c === activeCall || undefined}>
                <button
                  type="button"
                  style={{ "--call-depth": Math.min(c.depth, 5) } as CSSProperties}
                  aria-label={"Call " + (i + 1) + " at cycle " + c.cycle}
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
                  aria-label={"Return " + (i + 1) + " at cycle " + c.returned}
                  onClick={() => follow(c.returned!, depth - 3)}
                >
                  {c.to == null ? "Open" : "↩ " + c.to}
                </button>
              </div>
            ))}
          </div>
          {activeCall ? (
            <p>
              At entry, sp was {activeCall.sp}. Register x{activeCall.link} saves PC{" "}
              {activeCall.pc + 4}.{" "}
              {activeCall.to !== undefined && activeCall.to !== activeCall.pc + 4
                ? "The return went to PC " + activeCall.to + ". Check how the link was restored."
                : ""}
            </p>
          ) : (
            <p>Choose a call or its return to follow the instruction through the pipeline.</p>
          )}
        </section>
      )}
      <section>
        <h3>
          Cache size <small>Lines per cache</small>
        </h3>
        <div data-rv-table="" role="group" aria-label="Compare cache sizes">
          <div>
            <span>Lines</span>
            <span>Fetch miss</span>
            <span>Load miss</span>
            <span>Cycles</span>
          </div>
          {rows.map((row) => (
            <button
              key={row.lines}
              type="button"
              aria-label={row.lines + " cache lines"}
              aria-pressed={row.lines === live.lines}
              onClick={() => apply(() => configureRV(p, { lines: row.lines }))}
            >
              <b>{row.lines}</b>
              <span>{row.misses.length}</span>
              <span>{row.dataMisses}</span>
              <span>{row.error || !row.complete || bad >= 0 ? "Check" : row.cycles}</span>
            </button>
          ))}
        </div>
      </section>
      <section>
        {timing ? (
          <>
            <h3>
              <label htmlFor="rv-latency">Memory timing</label>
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
                  <option value="" disabled>
                    Custom
                  </option>
                )}
                {timings.map((x) => (
                  <option key={x.name}>{x.name}</option>
                ))}
              </select>
            </h3>
            <p>Extra cycles per fetch miss, load miss and store</p>
            <div data-rv-costs="">
              {(["fetch", "load", "store"] as const).map((k) => (
                <span key={k}>
                  {k} <b>+{timing[k]}</b>
                </span>
              ))}
            </div>
            <p>
              {live.waitCycles} cycles waiting for data. Fetch can fill a line while the pipeline
              waits.
            </p>
          </>
        ) : (
          <p>Each fetch miss costs one cycle. Loads can read RAM on a miss in the same cycle.</p>
        )}
        <div data-rv-jumps="">
          <button type="button" disabled={!misses.length} onClick={() => nextEvent(misses)}>
            Next fetch miss
          </button>
          <button type="button" disabled={!bus.length} onClick={() => nextEvent(bus)}>
            Next access
          </button>
        </div>
        {fill && (
          <p>
            Fetch fills line {fill.line} from PC {fill.address}
            {fill.resident != null ? ", replacing PC " + fill.resident : ""}.
          </p>
        )}
        {at && (
          <div data-rv-response="">
            <h3>
              {at.store ? "Store" : at.hit ? "Load hit" : "Load miss"} · byte {at.address}{" "}
              <small>Line {at.line}</small>
            </h3>
            {at.delay > 0 && (
              <div data-rv-wait="" aria-label="Memory transaction">
                {Array.from({ length: at.delay + 1 }, (_, i) => (
                  <button
                    type="button"
                    aria-label={"Memory cycle " + (at.cycle + i)}
                    aria-current={at.cycle + i === t ? "step" : undefined}
                    data-elapsed={at.cycle + i < t || undefined}
                    key={i}
                    onClick={() => seek(at.cycle + i)}
                  />
                ))}
              </div>
            )}
            {at.cycle + at.delay > t ? (
              <button type="button" data-design-link="" onClick={() => seek(at.cycle + at.delay)}>
                {at.cycle + at.delay - t} cycles left{" "}
                <span>Response at {at.cycle + at.delay} →</span>
              </button>
            ) : (
              <p>
                {at.store ? "Write" : "Read"} {at.value ?? "X"}
                {at.resident != null && !at.hit ? ", replacing byte " + at.resident : ""}.
              </p>
            )}
          </div>
        )}
        {bus.length > 0 && (
          <div data-rv-bus="" aria-label="Data cache accesses">
            {bus.map((v) => (
              <button
                type="button"
                key={v.cycle}
                aria-current={v === at ? "step" : undefined}
                onClick={() => seek(v.cycle)}
              >
                <span>Cycle {v.cycle}</span>
                <span>Byte {v.address}</span>
                <span>{v.store ? "Store" : v.hit ? "Hit" : "Miss"}</span>
              </button>
            ))}
          </div>
        )}
      </section>
      <section>
        <h3>
          Pipeline depth <small>{depth} stages</small>
        </h3>
        <div data-stage-count="">
          {depths.map((n) => (
            <button
              key={n}
              aria-label={n + " stages"}
              type="button"
              aria-pressed={depth === n}
              onClick={() => apply(() => changeDepth(p, n))}
            >
              {n}
            </button>
          ))}
        </div>
        <label data-flush-control="">
          <input
            type="checkbox"
            checked={forward}
            onChange={(e) => apply(() => configureRV(p, { forward: e.target.checked }))}
          />
          Forward from Memory
        </label>
        <p>Changing hardware resets the CPU. Undo restores your last design.</p>
      </section>
      <section>
        <h3>Explore the hardware</h3>
        <button type="button" data-design-link="" onClick={() => open("ifetch", "rv")}>
          RISC-V decoder <I.chevron size={14} />
        </button>
        {timing && (
          <>
            <button
              type="button"
              data-design-link=""
              onClick={() => open("alu", "core", "integer")}
            >
              Integer ALU <I.chevron size={14} />
            </button>
            <button type="button" data-design-link="" onClick={() => open("alu", "core", "branch")}>
              Branches and jumps <I.chevron size={14} />
            </button>
            <button
              type="button"
              data-design-link=""
              onClick={() => open("memory", "mem", "timer")}
            >
              Memory timer <I.chevron size={14} />
            </button>
          </>
        )}
        <button type="button" data-design-link="" onClick={() => open("ifetch", "cache")}>
          Instruction cache <I.chevron size={14} />
        </button>
        <button type="button" data-design-link="" onClick={() => open("memory", "mem", "cache")}>
          Data cache <I.chevron size={14} />
        </button>
        <p>
          Two copies share one editable design. Stores update both RAM and the local cache. Each
          line holds one 32-bit word.
        </p>
        {timing && (
          <a href="#/rvstack" data-link="">
            Trace a recursive sum <I.chevron size={14} />
          </a>
        )}
        {timing&&<a href="#/duo" data-link="">Explore two cores <I.chevron size={14}/></a>}
        <a href="#/rvdebug" data-link="">
          Debug a forwarding fault <I.chevron size={14} />
        </a>
      </section>
      <section>
        <h3>Drive a display</h3>
        <p>
          Copy your pipeline and instruction cache into a new project with shared memory, a 64-lane
          GPU and a sprite program.
        </p>
        <button
          type="button"
          data-design-link=""
          onClick={withGraphics}
          disabled={source !== program}
        >
          Use this CPU with a GPU <I.chevron size={14} />
        </button>
        {source !== program && <p>Assemble your draft first to keep it in the CPU project.</p>}
      </section>
    </div>
  );
}
