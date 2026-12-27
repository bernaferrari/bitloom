import { useLabText } from "./labText";
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { openPipeline } from "../state/starter";
import { registerName } from "../game/mips";
import { pipelineTrace, schedulePipeline, type PipelineRow } from "../game/mipsPipeline";
import { clockCycles, editor, engine, stepClock } from "../state/editor";
import { I } from "./icons";
import { useModalDialog } from "./useModalDialog";
import "./pipelineView.css";

const stages = [
  ["fetch", "IF", "Fetch"],
  ["decode", "ID", "Decode"],
  ["execute", "EX", "Execute"],
  ["memory", "MEM", "Memory"],
  ["write", "WB", "Write back"],
] as const;
type Stage = (typeof stages)[number][0];

function stageValue(row: PipelineRow, stage: Stage, cycle: number) {
  switch (stage) {
    case "fetch":
      return cycle > row.fetch ? "Held" : "PC " + row.pc;
    case "decode":
      return cycle > row.decode
        ? "Waiting"
        : "Read " + row.sources.map((s) => registerName(s.register)).join(", ");
    case "execute":
      return row.result;
    case "memory":
      return row.mnemonic === "lw"
        ? "Read RAM"
        : row.mnemonic === "sw"
          ? "Write RAM"
          : "Pass through";
    case "write":
      return row.dest ? row.data : "No write";
  }
}

function stageAt(row: PipelineRow, cycle: number) {
  if (cycle < row.fetch || cycle > row.write) return;
  for (let i = stages.length - 1; i >= 0; i--) {
    const stage = stages[i]!;
    if (cycle >= row[stage[0]]) return stage;
  }
}

function describeStage(
  row: PipelineRow,
  stage: Stage,
  cycle: number,
  rows: PipelineRow[],
  forwarding: boolean,
) {
  if (stage === "fetch" && cycle > row.fetch) return "Fetch is on hold until Decode is free.";
  if (stage === "decode" && row.execute > row.decode + 1) {
    const blocking = row.sources.find((s) => s.writer === row.waitingFor);
    if (blocking)
      return (
        "Decode waits for " +
        registerName(blocking.register) +
        (forwarding ? " from memory" : " to be written") +
        " in cycle " +
        (row.execute - 1) +
        "."
      );
  }
  if (stage === "fetch") return "Fetch reads the instruction at byte " + row.pc + ".";
  if (stage === "decode") return "Decode selects the source registers.";
  if (stage === "execute" && row.taken && rows.at(-1) !== row)
    return "Branch taken. Discard two fetches and redirect.";
  if (stage === "memory")
    return row.mnemonic === "sw"
      ? "Store the word in RAM."
      : row.mnemonic === "lw"
        ? "Read the word from RAM."
        : "Pass through without accessing RAM.";
  if (stage === "write")
    return row.dest
      ? "Write the result to " + registerName(row.dest) + "."
      : "No register changes.";
  if (row.mnemonic === "beq" || row.mnemonic === "bne")
    return row.taken ? "Branch taken." : "Branch falls through.";
  if (!row.dest) return row.result;
  const ready = forwarding ? (row.mnemonic === "lw" ? row.memory : row.execute) + 1 : row.write;
  return forwarding
    ? "Can forward to Execute in cycle " + ready + "."
    : "Decode can read the result in cycle " + ready + ".";
}

function timingCells(row: PipelineRow) {
  const cells: { cycle: number; label: string }[] = stages.map(([key, label]) => ({
    cycle: row[key],
    label,
  }));
  const gap = (start: number, end: number, label: string) => {
    for (let cycle = start; cycle < end; cycle++) cells.push({ cycle, label });
  };
  if (row.redirect) gap(row.fetch - 2, row.fetch, "Flush");
  gap(row.fetch + 1, row.decode, "Hold");
  gap(row.decode + 1, row.execute, "Wait");
  return cells;
}

// Draw only the requested dependency. An EX bypass takes the preceding
// stage's output. Otherwise WB feeds the last cycle spent in Decode.
function Transfer({ rows, from, to }: { rows: PipelineRow[]; from: number; to: number }) {
  const producer = rows[from]!;
  const consumer = rows[to]!;
  const forwarded = producer.write >= consumer.execute;
  const start = forwarded ? consumer.execute - 1 : producer.write;
  const end = forwarded ? consumer.execute : consumer.execute - 1;
  const x1 = 24 + (start === end ? 0 : 12);
  const x2 = (end - start) * 48 + 24 - (start === end ? 0 : 12);
  const y = (to - from) * 34;
  const path = "M" + x1 + " 26 C" + x1 + " 35 " + x2 + " " + (y - 4) + " " + x2 + " " + (y + 3);
  return (
    <svg
      aria-hidden="true"
      data-transfer=""
      preserveAspectRatio="none"
      style={
        {
          "--start": start - 1,
          "--span": end - start + 1,
          "--from": from + 1,
          "--height": y + 34,
        } as CSSProperties
      }
      viewBox={"0 0 " + 48 * (end - start + 1) + " " + (y + 34)}
    >
      <path d={path} fill="none" stroke="var(--panel)" strokeWidth="5" />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d={"M" + (x2 - 4) + " " + y + "h8l-4 7Z"}
        fill="currentColor"
        paintOrder="stroke"
        stroke="var(--panel)"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function PipelineView({ close }: { close: () => void }) {
  const { say, data } = useLabText();
  const ref = useModalDialog(true, close);
  const viewport = useRef<HTMLDivElement>(null);
  const [forwarding, setForwarding] = useState(true);
  const trace = useMemo(() => pipelineTrace(editor.get().project), []);
  const { rows, cycles, stalls, flushed } = useMemo(
    () => schedulePipeline(trace.operations, forwarding),
    [trace, forwarding],
  );
  const [preview, setPreview] = useState<number | null>(null);
  const [index, setIndex] = useState(() => Math.min(clockCycles(), rows.length - 1));
  const selected = rows[index];
  const [cycle, setCycle] = useState(() => selected?.execute ?? 1);
  const active = selected && stageAt(selected, cycle);
  const move = (time: number) => {
    setPreview(null);
    setCycle(time);
    if (selected && stageAt(selected, time)) return;
    const next = rows.findIndex((row) => row.execute === time);
    setIndex(next >= 0 ? next : rows.findIndex((row) => stageAt(row, time)));
  };
  const choose = (i: number, time = rows[i]!.execute) => {
    setPreview(null);
    setCycle(time);
    setIndex(i);
  };
  useLayoutEffect(() => {
    const box = viewport.current;
    const target = box?.querySelector<HTMLElement>("[data-selected] [data-now]");
    const corner = box?.querySelector<HTMLElement>("[data-corner]");
    if (!box || !target || !corner) return;
    const reveal = () => {
      const x = target.offsetLeft,
        y = target.offsetTop;
      const w = target.offsetWidth,
        h = target.offsetHeight;
      if (
        x < box.scrollLeft + corner.offsetWidth + w ||
        x + 2 * w > box.scrollLeft + box.clientWidth
      )
        box.scrollLeft = x - (box.clientWidth + corner.offsetWidth - w) / 2;
      if (
        y < box.scrollTop + corner.offsetHeight + h ||
        y + 2 * h > box.scrollTop + box.clientHeight
      )
        box.scrollTop = y - (box.clientHeight + corner.offsetHeight - h) / 2;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(box);
    return () => observer.disconnect();
  }, [index, cycle, forwarding]);

  const toggle = () => {
    const next = schedulePipeline(trace.operations, !forwarding).rows[index];
    if (next) setCycle(next[active?.[0] ?? "execute"]);
    setForwarding(!forwarding);
  };
  const inspect = () => {
    engine.reset();
    for (let i = 0; i < index; i++) stepClock();
    close();
  };
  return (
    <dialog
      ref={ref}
      data-pipeline=""
      aria-label={say("Pipeline timing")}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (!selected || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(Math.min(cycles, Math.max(1, cycle + (e.key === "ArrowRight" ? 1 : -1))));
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          choose(Math.min(rows.length - 1, Math.max(0, index + (e.key === "ArrowDown" ? 1 : -1))));
        }
      }}
    >
      <header>
        <h2>{say("Pipeline timing")}</h2>
        <span>{say("Five-stage model from reset")}</span>
        <label title={say("Send results straight to Execute before the register is written")}>
          <input type="checkbox" checked={forwarding} onChange={toggle} />{say("Forwarding")}</label>
        <button type="button" aria-label={say("Close")} onClick={close}>
          <I.x size={18} />
        </button>
      </header>
      {selected && (
        <>
          <div data-time-controls="">
            <button
              type="button"
              aria-label={say("Previous cycle")}
              disabled={cycle === 1}
              onClick={() => move(cycle - 1)}
            >
              <I.arrowLeft size={16} />
            </button>
            <button
              type="button"
              aria-label={say("Next cycle")}
              disabled={cycle === cycles}
              onClick={() => move(cycle + 1)}
            >
              <I.arrowRight size={16} />
            </button>
            <strong>{say("Cycle {n}", { n: cycle })}{" "}<span>{say("of {n}", { n: cycles })}</span>
            </strong>
            <input
              type="range"
              data-modal-autofocus=""
              aria-label={say("Pipeline cycle")}
              value={cycle}
              min={1}
              max={cycles}
              onChange={(e) => move(Number(e.target.value))}
            />
            <span>{say("Stalls {stalls} · Flushed {flushed}", { stalls, flushed })}</span>
          </div>
          <div data-stages="">
            {stages.map(([key, abbr, title]) => {
              const i = rows.findIndex((row) => stageAt(row, cycle)?.[0] === key);
              const row = rows[i];
              return (
                <button
                  type="button"
                  key={key}
                  disabled={!row}
                  aria-pressed={i === index}
                  onClick={() => choose(i, cycle)}
                >
                  <span>
                    <b>{data(abbr)}</b> {data(title)}
                  </span>
                  <code>
                    {row ? (
                      <>
                        {row.mnemonic}
                        <span> {row.args}</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </code>
                  <small>{row ? stageValue(row, key, cycle) : say("Idle")}</small>
                </button>
              );
            })}
          </div>
          <div
            data-timeline=""
            ref={viewport}
            style={{ "--cycles": cycles, "--now": cycle } as CSSProperties}
          >
            <div data-sheet="">
              <div data-ruler="">
                <span data-corner="">
                  <span>#</span>
                  <span>PC</span>{say("Instruction")}</span>
                {Array.from({ length: cycles }, (_, i) => (
                  <button
                    type="button"
                    key={i}
                    tabIndex={-1}
                    data-now={i + 1 === cycle ? "" : undefined}
                    onClick={() => move(i + 1)}
                    aria-label={say("Cycle {n}", { n: (i + 1) })}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              {rows.map((row, i) => (
                <div
                  key={i}
                  data-flight=""
                  data-source={preview === i ? "" : undefined}
                  data-selected={i === index ? "" : undefined}
                >
                  <button
                    type="button"
                    data-instruction={i}
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => choose(i)}
                  >
                    <span>{i + 1}</span>
                    <span>{row.pc}</span>
                    <b>{row.mnemonic}</b>
                    {row.args}
                  </button>
                  {timingCells(row).map(({ label, cycle: time }) => (
                    <button
                      type="button"
                      tabIndex={-1}
                      key={time}
                      aria-label={say("{label} at cycle {time} for instruction {n}", { label, time, n: (i + 1) })}
                      style={{ "--column": time + 1 } as CSSProperties}
                      data-cell={label}
                      data-now={time === cycle ? "" : undefined}
                      onClick={() => choose(label === "Flush" ? i - 1 : i, time)}
                    >
                      {data(label)}
                    </button>
                  ))}
                </div>
              ))}
              {preview !== null && preview < index && (
                <Transfer rows={rows} from={preview} to={index} />
              )}
            </div>
          </div>
          <div data-timing-detail="">
            <div aria-live="polite">
              <strong>
                #{index + 1} &nbsp; {data(selected.effect)}
              </strong>
              {active && (
                <span data-action="">
                  {describeStage(selected, active[0], cycle, rows, forwarding)}
                </span>
              )}
              <p>
                {selected.sources
                  .filter((s, i, list) => list.findIndex((o) => o.register === s.register) === i)
                  .map(({ register, value, writer }) => {
                    const source = writer === undefined ? undefined : rows[writer];
                    const bypass = source && source.write >= selected.execute;
                    const blocked = writer === selected.waitingFor;
                    const name = registerName(register) + " = " + value;
                    return writer !== undefined && source ? (
                      <button
                        type="button"
                        key={register}
                        onFocus={() => setPreview(writer)}
                        onBlur={() => setPreview(null)}
                        onMouseEnter={() => setPreview(writer)}
                        onMouseLeave={() => setPreview(null)}
                        onClick={() => choose(writer)}
                        title={say("Go to {mnemonic} at PC {pc}", { mnemonic: source.mnemonic, pc: source.pc })}
                      >
                        {blocked ? say("{name} after waiting for #{n}", { name, n: (writer + 1) }) : bypass ? say("{name} forwarded from #{n}", { name, n: (writer + 1) }) : say("{name} from #{n}", { name, n: (writer + 1) })}
                      </button>
                    ) : (
                      <span key={register}>{data(name)}</span>
                    );
                  })}
                {selected.taken && rows[index + 1] && <span>2 fetches discarded</span>}
              </p>
            </div>
            <button
              type="button"
              data-inspect=""
              onClick={inspect}
              title={say("Replay the single-cycle circuit from reset to this instruction")}
            >{say("Inspect in circuit")}{" "}<I.arrowRight size={15} />
            </button>
          </div>
        </>
      )}
      {trace.error && <p role="alert">{trace.error}</p>}
      <footer>{say("{n}Separate instruction and data memories. Taken branches flush two slots in EX. The circuit runs one instruction per cycle.", { n: rows.length === 128 ? say("First 128 instructions.") + " " : "" })}<button
          type="button"
          data-open-hardware=""
          onClick={() => {
            close();
            openPipeline();
          }}
        >{say("Open pipelined CPU")}{" "}<I.arrowRight size={14} />
        </button>
      </footer>
    </dialog>
  );
}
