import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { instruction, registerName } from "../game/mips";
import { stageIds, prefixProgram } from "../game/pipelineCpu";
import {
  eventNames,
  hardwareTrace,
  samplePipeline,
  stageLabels,
  stageNames,
  type CpuEvent,
} from "../game/pipelineSignals";
import type { Project } from "../model/types";
import { editor, engine, enterChip, stepClock, clockCycles } from "../state/editor";
import { I } from "./icons";
import "./pipelineLab.css";

const events: CpuEvent[] = ["wait", "redirect", "store"];
const pause = () => editor.set({ running: false, slowmo: false });
function seek(cycle: number) {
  pause();
  if (clockCycles() > cycle) engine.reset();
  while (clockCycles() < cycle) stepClock();
}
export function PipelineLab({ project, close }: { project: Project; close?: () => void }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const history = hardwareTrace(project);
  const t = clockCycles();
  const frame = samplePipeline(engine);
  const [program, setProgram] = useState(false);

  const end = history.length - 1;

  const ram = engine.nodeByKey.get("memory/mem/ram")?.state.mem;
  const addresses = [
    ...new Set(history.flatMap((f) => (f.address !== null && f.store ? [f.address] : []))),
  ].sort((a, b) => a - b);
  return (
    <>
      <div data-hw-controls="">
        <strong>Cycle {t}</strong>
        <button type="button" title="Reset" aria-label="Reset" onClick={() => seek(0)}>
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
        <button type="button" aria-pressed={!program} onClick={() => setProgram(false)}>
          Live state
        </button>
        <button type="button" aria-pressed={program} onClick={() => setProgram(true)}>
          Program
        </button>
      </div>
      {program ? (
        <HardwareProgram project={project} current={frame.words[2] ? frame.executing : null} />
      ) : (
        <>
          <div data-hw-stages="">
            {stageIds.map((id, i) => {
              const word = frame.words[i];
              const op = word ? instruction(word) : null;
              return (
                <button
                  type="button"
                  key={id}
                  data-active={
                    (frame.hold && i === 1) || (frame.take && i === 2) || (frame.store && i === 3)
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
              );
            })}
          </div>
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
                    <span>{registerName(reg)}</span>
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
              const val = ram?.[addr >>> 2];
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
  const [preview, setPreview] = useState<number | null>(null);
  const end = history.length - 1;
  if (!end) return null;
  const cursor = Math.min(preview ?? t, end);
  const step = end > 180 ? 25 : end > 75 ? 10 : 5;

  return (
    <section data-scope="" aria-label="Pipeline signals">
      <strong>{preview === null && t > end ? "Trace ended" : "Cycle " + cursor}</strong>
      <div data-scale="">
        {Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => (
          <span key={i} style={{ "--at": (i * step) / end } as CSSProperties}>
            {i * step}
          </span>
        ))}
      </div>
      {events.map((event) => {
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
        const op = instruction(word);
        const visits = history.flatMap((f, index) =>
          f.executing === i && f.words[2] === word && word !== 0 ? [index] : [],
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
            <code>{op.mnemonic + " " + op.args}</code>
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
