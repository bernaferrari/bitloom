import { RVScope } from "./RVScope";
import { RVLab } from "./RVLab";
import { isRV, rvDecode } from "../game/rvProgram";
import { PipelineDesign, initialTab, rememberTab } from "./PipelineDesign";
import { translateWord } from "../game/isaBridge";
import { usePipelineTrace } from "./pipelineSelection";
import { InstructionTiming } from "./InstructionTiming";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { instruction, registerName } from "../game/mips";
import { prefixProgram, pipelineExamples } from "../game/pipelineCpu";
import {
  issued,
  eventNames,
  hardwareTrace,
  samplePipeline,
  type CpuEvent,
} from "../game/pipelineSignals";
import type { Project } from "../model/types";
import { editor, engine, enterChip, stepClock, clockCycles, timeline } from "../state/editor";
import { I } from "./icons";
import "./pipelineLab.css";

const events: CpuEvent[] = ["wait", "redirect", "store"];
const pause = () => editor.set({ running: false, slowmo: false });
function seek(cycle: number) {
  pause();
  if (cycle === clockCycles()) return;
  if (timeline.seekEdge(engine, Math.max(0, cycle * 2 - 1))) return;
  if (clockCycles() > cycle) engine.reset();
  while (clockCycles() < cycle) stepClock();
}
export function PipelineLab({ project, close }: { project: Project; close?: () => void }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const history = hardwareTrace(project);
  const t = clockCycles();
  const frame = samplePipeline(engine);
  const { ex, labels: stageLabels, names: stageNames, ids: stageIds } = frame.layout;
  const [tab, setTab] = useState(() => initialTab(project));

  const Design = isRV(project) ? RVLab : PipelineDesign;
  const end = history.length - 1;
  const tracking = usePipelineTrace(project);
  const { route, view, selected: follow } = tracking;
  function track(index: number | null) {
    view.set({ selected: index, timing: index !== null });
    if (index !== null) pause();
  }

  const ram = engine.nodeByKey.get("memory/mem/ram")?.state.mem;
  const addresses = [
    ...new Set(history.flatMap((f) => (f.address !== null && f.store ? [f.address] : []))),
  ].sort((a, b) => a - b);
  return (
    <>
      <div data-hw-controls="">
        <strong>Cycle {t}</strong>
        <button
          type="button"
          title="Reset"
          aria-label="Reset"
          onClick={() => {
            pause();
            engine.reset();
          }}
        >
          <I.reset size={15} />
        </button>
        <button
          type="button"
          title="Previous cycle"
          aria-label="Previous cycle"
          disabled={!t}
          onClick={() => seek(t - 1)}
        >
          <I.arrowLeft size={15} />
        </button>
        <button type="button" data-step="" onClick={() => seek(t + 1)}>
          Step <I.step size={14} />
        </button>
      </div>
      <div role="group" data-hw-mode="" aria-label="Inspector view">
        {(["Live state", "Program", "Design"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={tab === mode}
            onClick={() => {
              rememberTab(project, mode);
              setTab(mode);
            }}
          >
            {mode}
          </button>
        ))}
      </div>
      {tab === "Design" ? (
        <Design
          project={project}
          seek={seek}
          close={close}
          follow={(cycle, stage) => {
            seek(cycle);
            const f = history[cycle]!;
            const row = tracking.cycles[cycle]?.[stage ?? f.layout.ex];
            if (row) track(tracking.paths.indexOf(row));
          }}
        />
      ) : tab === "Program" ? (
        <HardwareProgram project={project} current={frame.words[ex] ? frame.executing : null} />
      ) : (
        <>
          <div data-hw-stages="">
            {stageIds.map((id, i) => {
              const word = frame.words[i];
              const op = word ? issued(word, frame.rv, frame.native) : null;
              const path = tracking.cycles[t]?.[i];
              return (
                <div
                  key={id}
                  data-stage-line=""
                  data-followed={(path && route === path) || undefined}
                >
                  <button
                    type="button"
                    data-active={
                      frame.blocked ||
                      (frame.hold && i < ex) ||
                      (frame.take && i === ex) ||
                      (frame.store && i === ex + 1)
                        ? ""
                        : undefined
                    }
                    aria-label={"Open " + stageNames[i] + " stage"}
                    onClick={() => {
                      pause();
                      close?.();
                      enterChip(id);
                    }}
                  >
                    <span>{stageLabels[i]}</span>
                    <code>
                      {op ? op.mnemonic + " " + op.args : word === null ? "Unknown" : "Bubble"}
                    </code>
                    <I.chevron size={13} />
                  </button>
                  {path && op && (
                    <button
                      type="button"
                      data-follow-stage=""
                      title={"Follow " + op.mnemonic + " from " + stageNames[i]}
                      aria-pressed={route === path}
                      aria-label={"Follow " + stageNames[i] + " instruction"}
                      onClick={() => track(route === path ? null : tracking.paths.indexOf(path))}
                    >
                      <I.route size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <details data-instruction-track="" open={!!route}>
            <summary
              onClick={(e) => {
                e.preventDefault();
                track(route ? null : (tracking.current(t) ?? (tracking.paths.length ? 0 : null)));
              }}
            >
              {route ? "Following instruction" : "Follow an instruction"}
            </summary>
            <select
              aria-label="Follow fetched instruction"
              className="field"
              value={follow ?? ""}
              onChange={(e) => {
                const i = Number(e.target.value);
                track(i);
                const path = tracking.paths[i]!;
                if (!path.some((v) => v.cycle === t))
                  seek((path.find((v) => v.stage === ex) ?? path[0]!).cycle);
              }}
            >
              {tracking.paths.map((path, i) => {
                const start = path[0];
                if (!start) return null;
                const op = issued(start.word, frame.rv, frame.native);
                const pc = history[start.cycle]?.pc;
                return (
                  <option key={i} value={i}>
                    PC {pc == null ? "?" : pc * 4} · {op.mnemonic} {op.args} · Cycle {start.cycle}
                  </option>
                );
              })}
            </select>
            {route?.map(({ cycle, stage, state }) => (
              <button
                type="button"
                key={cycle}
                aria-current={cycle === t ? "step" : undefined}
                onClick={() => seek(cycle)}
              >
                <b>
                  {cycle} · {stageLabels[stage]}
                </b>
                <span>
                  {state === "flushed"
                    ? "Flushed by branch"
                    : state === "held"
                      ? "Held for load"
                      : history[cycle]!.detail[stage]}
                  {stage === ex && history[cycle]!.forwarding.length > 0 && (
                    <small>Forwarded {history[cycle]!.forwarding.join(", ")}</small>
                  )}
                </span>
              </button>
            ))}
          </details>
          <div data-hw-writes="">
            <h3>
              Registers <small>Next write</small>
            </h3>
            {[...new Set(history.flatMap((f) => (f.reg ? [f.reg] : [])))]
              .sort((a, b) => a - b)
              .map((reg) => {
                const indices = history.flatMap((f, i) => (f.reg === reg ? [i] : []));
                const upcoming = indices.find((i) => i > t);
                const next = upcoming ?? indices[0]!;
                const node = engine.nodeByKey.get(
                  "decode/regs/file" + (reg >>> 3) + "/r" + (reg % 8),
                );
                const now = engine.value(node?.outs[0] ?? -1, 32);
                return (
                  <button
                    type="button"
                    key={reg}
                    data-active={frame.reg === reg ? "" : undefined}
                    title={"Go to write at cycle " + next}
                    onClick={() => seek(next)}
                  >
                    <span>{frame.rv ? "x" + reg : registerName(reg)}</span>
                    <b>{now.u ? "X" : now.v >>> 0}</b>
                    <span>
                      {frame.reg === reg
                        ? "→ " + frame.write
                        : upcoming !== undefined
                          ? "Cycle " + next
                          : "↶ " + next}
                    </span>
                  </button>
                );
              })}
          </div>
          <div data-events="">
            <h3>
              Jump to next <small>Cycles 0–{end}</small>
            </h3>
            {events.map((event) => {
              const indices = history.flatMap((f, index) =>
                f.events.includes(event) ? [index] : [],
              );
              const next = indices.find((i) => i > t) ?? indices[0];
              return (
                <div
                  data-event={event}
                  key={event}
                  data-active={frame.events.includes(event) ? "" : undefined}
                >
                  <button
                    type="button"
                    title={"Jump to next " + eventNames[event].toLowerCase()}
                    disabled={next === undefined}
                    onClick={() => next !== undefined && seek(next)}
                  >
                    {eventNames[event]} <span>{indices.length}</span>
                  </button>
                  <svg viewBox="0 0 140 30" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 22H140" stroke="var(--line-2)" />
                    {indices.map((i) => (
                      <path
                        key={i}
                        d={"M" + (140 * i) / (end || 1) + " 22v-13h2v13"}
                        stroke={t === i ? "var(--accent)" : "currentColor"}
                        strokeWidth="1.5"
                        fill="none"
                      />
                    ))}
                    {t <= end && (
                      <path d={"M" + (140 * t) / (end || 1) + " 0v30"} stroke="var(--accent)" />
                    )}
                  </svg>
                </div>
              );
            })}
            <input
              aria-label="Replay pipeline cycle"
              type="range"
              min="0"
              max={end}
              disabled={!end}
              value={Math.min(t, end)}
              onChange={(e) => seek(Number(e.target.value))}
            />
          </div>
          <div data-hw-ram="">
            <h3>
              Data memory <small>Byte address</small>
            </h3>
            {addresses.map((addr) => {
              const raw = ram?.[addr >>> 2];
              const last =
                history
                  .slice(0, t + 1)
                  .reverse()
                  .find((f) => f.store && f.address === addr) ??
                history.find((f) => f.store && f.address === addr);
              const width = last?.native ? rvDecode(last.words[ex + 1]!)?.width : 4;
              const val =
                raw == null || width === 4
                  ? raw
                  : (raw >>> ((addr & 3) * 8)) & (width === 1 ? 255 : 65535);
              const store = frame.store && frame.address === addr;
              const writes = history.flatMap((f, i) => (f.store && f.address === addr ? [i] : []));
              const next = writes.find((i) => i > t) ?? writes[0]!;
              return (
                <button
                  type="button"
                  key={addr}
                  data-active={store ? "" : undefined}
                  title={"Jump to store at cycle " + next}
                  aria-label={"Next store to byte " + addr}
                  onClick={() => seek(next)}
                >
                  <span>RAM[{addr}]</span>
                  <svg width="64" height="12" viewBox="0 0 64 12" aria-hidden="true">
                    {Array.from({ length: 32 }, (_, i) => (
                      <rect
                        key={i}
                        x={i * 2}
                        width="1.5"
                        height="12"
                        fill={((val ?? 0) >>> (31 - i)) & 1 ? "var(--accent)" : "var(--line)"}
                      />
                    ))}
                  </svg>
                  <b>
                    {val ?? "X"}
                    {store ? " → " + frame.value : ""}
                  </b>
                </button>
              );
            })}
            {!addresses.length && <p>No stores in this trace.</p>}
          </div>
          {pipelineExamples.has(project) && (
            <a href="#/cores/8" data-link="">
              Compare 8 MIPS cores <I.chevron size={14} />
            </a>
          )}
        </>
      )}
    </>
  );
}

// Each lane is a signal sampled just before a rising edge. Hover previews
// the time only. A drag or a keyboard change advances the actual circuit.
export function HardwareScope({ project }: { project: Project }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const history = hardwareTrace(project);
  const t = clockCycles();
  const [showCache, toggleCache] = useState(true);
  const [preview, setPreview] = useState<number | null>(null);
  const end = history.length - 1;
  const trace = usePipelineTrace(project);
  if (!end) return null;
  if (trace.timing && trace.paths.length)
    return (
      <InstructionTiming
        project={project}
        t={t}
        seek={seek}
        backLabel={history[0]!.rv && showCache ? "Caches" : "Signals"}
      />
    );
  if (history[0]!.rv && showCache)
    return (
      <RVScope
        p={project}
        t={t}
        seek={seek}
        signals={() => toggleCache(false)}
        timing={() => trace.view.set({ timing: true, selected: trace.current(t) ?? 0 })}
      />
    );
  const cursor = Math.min(preview ?? t, end);
  const step = end > 180 ? 25 : end > 75 ? 10 : 5;

  return (
    <section data-scope="" aria-label="Pipeline signals">
      {trace.paths.length ? (
        <button
          type="button"
          data-show-timing=""
          title={history[0]!.rv ? "Show caches" : "Show instruction timing"}
          onClick={() => {
            if (history[0]!.rv) {
              toggleCache(true);
              return;
            }
            pause();
            trace.view.set({ timing: true, selected: trace.selected ?? trace.current(t) ?? 0 });
          }}
        >
          {history[0]!.rv ? "Caches" : "Timing"} <I.arrowRight size={13} />
        </button>
      ) : (
        <strong>Signals</strong>
      )}
      <div data-scale="">
        {Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => (
          <span
            key={i}
            hidden={Math.abs(i * step - cursor) < step * 0.63}
            style={{ "--at": (i * step) / end } as CSSProperties}
          >
            {i * step}
          </span>
        ))}
        <strong data-cycle-number="" style={{ "--at": cursor / end } as CSSProperties}>
          {preview === null && t > end ? "End" : cursor}
        </strong>
      </div>
      {(history[0]!.rv ? (["miss", "dataMiss", "store"] as const) : events).map((event) => {
        const indices = history.flatMap((f, i) => (f.events.includes(event) ? [i] : []));
        const next = indices.find((i) => i > t) ?? indices[0];
        return (
          <div
            key={event}
            data-lane=""
            data-high={history[cursor]!.events.includes(event) ? "" : undefined}
          >
            <button
              type="button"
              disabled={next === undefined}
              onClick={() => next !== undefined && seek(next)}
              title={"Next " + eventNames[event].toLowerCase()}
            >
              {eventNames[event]}
            </button>
            <svg viewBox={"0 0 " + end + " 30"} preserveAspectRatio="none" aria-hidden="true">
              <path
                d={
                  "M0 22" +
                  indices.map((i) => "H" + i + "V7H" + (i + 1) + "V22").join("") +
                  "H" +
                  end
                }
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        );
      })}
      <div data-scrubber="">
        <i style={{ "--at": Math.min(t, end) / end } as CSSProperties} />
        {preview !== null && <i data-peek="" style={{ "--at": preview / end } as CSSProperties} />}
        <input
          type="range"
          aria-label="Inspect hardware cycle"
          value={Math.min(t, end)}
          min={0}
          max={end}
          onChange={(e) => seek(Number(e.target.value))}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setPreview(
              Math.max(0, Math.min(end, Math.round(((e.clientX - r.left) * end) / r.width))),
            );
          }}
          onPointerLeave={() => setPreview(null)}
          onPointerUp={() => setPreview(null)}
        />
      </div>
    </section>
  );
}

function HardwareProgram({ project, current }: { project: Project; current: number | null }) {
  const rom = project.circuits.ifetch!.parts.find((p) => p.kind === "rom");
  const words = String(rom?.props.data ?? "")
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 256)
    .map((s) => parseInt(s, 16) >>> 0);
  const history = hardwareTrace(project);
  const example =
    words.length === prefixProgram.length && words.every((w, i) => w === prefixProgram[i]);
  const t = clockCycles();
  return (
    <div data-hw-program="">
      {example && (
        <p>
          <b>Prefix sums</b> Fill RAM with 8 through 1, then replace each word with the running
          total.
        </p>
      )}
      <h3>
        PC &nbsp; Instruction <small>Passes</small>
      </h3>
      {words.map((word, i) => {
        const arm = isRV(project) ? rvDecode(word) : translateWord(word);
        const op = instruction(word);
        const visits = history.flatMap((f, index) =>
          !f.blocked &&
          f.executing === i &&
          f.words[f.layout.ex] === (arm?.word ?? word) &&
          word !== 0
            ? [index]
            : [],
        );
        const next = visits.find((cycle) => cycle > t) ?? visits[0];
        return (
          <button
            type="button"
            key={i}
            data-active={i === current ? "" : undefined}
            disabled={next === undefined}
            title={
              next === undefined ? "No execution in this trace" : "Go to Execute at cycle " + next
            }
            aria-label={"Execute PC " + 4 * i}
            onClick={() => next !== undefined && seek(next)}
          >
            <span>{i * 4}</span>
            <code>{arm?.text ?? op.mnemonic + " " + op.args}</code>
            <span>{visits.length}</span>
          </button>
        );
      })}
      <p>
        Select a line to jump to its next execution. Repeated clicks follow the loop from the
        beginning.
      </p>
    </div>
  );
}
