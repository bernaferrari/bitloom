import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePartPreview } from "../canvas/partPreview";
import { ChipMark } from "./ChipLibrary";
import { selectLayer } from "../canvas/reveal";
import { mipsDetails, instruction, sampleMips, registerName } from "../game/mips";
import type { Part, Project } from "../model/types";
import { programTrace } from "../game/mipsTrace";
import { ProgramTrace } from "./ProgramTrace";
import { editor, engine, enterChip, stepClock } from "../state/editor";
import { I } from "./icons";

export function MipsLab({ project, close }: { project: Project; close?: () => void }) {
  const preview = usePartPreview();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [message, setMessage] = useState("");
  const addressesByCycle = useMemo(() => programTrace(project), [project]);
  const [highlight, setHighlight] = useState<number | null>(null);
  const current = useRef<HTMLButtonElement>(null);
  const frame = sampleMips(engine);
  const rom = project.circuits.fetch?.parts.find((p) => p.id === "program");
  const program = String(rom?.props.data ?? "")
    .trim()
    .split(/[\s,]+/)
    .slice(0, 256)
    .map((s) => parseInt(s, 16) >>> 0);
  const cycle = Math.ceil(engine.ticks / 2);
  const { dest, stages, explain } = mipsDetails(frame);
  const stop = () => {
    editor.set({ running: false, slowmo: false });
    setMessage("");
  };
  const replay = (target: number) => {
    stop();
    engine.reset();
    for (let i = 0; i < target; i++) stepClock();
  };
  const visit = (address: number) => {
    stop();
    const first = addressesByCycle.indexOf(address);
    if (first !== -1) replay(first);
    else
      setMessage(
        "PC " + address + " was not reached in the first " + addressesByCycle.length + " cycles.",
      );
  };
  useEffect(() => {
    const row = current.current,
      box = row?.parentElement;
    if (
      box &&
      row &&
      (row.offsetTop < box.scrollTop ||
        row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
    )
      box.scrollTop = row.offsetTop - box.clientHeight / 2;
  }, [frame.pc]);
  const regs = Array.from(
    new Set(
      program.flatMap((word) => {
        const { rs, rt, rd, op } = instruction(word);
        return op === 0 ? [rs, rt, rd] : [rs, rt];
      }),
    ),
  )
    .filter((i) => i > 0)
    .sort((a, b) => a - b);
  const parts = project.circuits[project.main]!.parts;
  const ram = engine.nodeByKey.get("data/ram")?.state;
  const memory = project.circuits.data?.parts.find((p) => p.id === "ram" && p.kind === "ram");
  const op = frame.ir === null ? null : instruction(frame.ir).op;
  // Watch literal byte addresses throughout the loop and the effective address
  // of indexed loads and stores while they are executing.
  const addresses = new Set<number>();
  if (ram?.mem && memory) {
    for (const word of program) {
      const ins = instruction(word);
      if (
        (ins.op === 35 || ins.op === 43) &&
        !ins.rs &&
        ins.imm >= 0 &&
        ins.imm < ram.mem.length * 4 &&
        ins.imm % 4 === 0
      )
        addresses.add(ins.imm);
    }
    if (
      (op === 35 || op === 43) &&
      frame.result !== null &&
      frame.result < ram.mem.length * 4 &&
      frame.result % 4 === 0
    )
      addresses.add(frame.result);
  }
  function inspect(part: Part, ...path: string[]) {
    stop();
    for (const id of path) enterChip(id);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const state = editor.get();
        if (state.project === project && state.project.circuits[state.active]?.parts.includes(part))
          selectLayer(part);
      }),
    );
  }
  return (
    <>
      <div data-program="">
        <div data-controls="">
          <h2>Program</h2>
          <button type="button" aria-label="Reset" title="Reset" onClick={() => replay(0)}>
            <I.reset size={15} />
          </button>
          <button
            type="button"
            disabled={!cycle || cycle > 512}
            title="Previous instruction"
            aria-label="Previous instruction"
            onClick={() => replay(cycle - 1)}
          >
            <I.arrowLeft size={15} />
          </button>
          <button
            type="button"
            data-primary=""
            onClick={() => {
              stop();
              stepClock();
            }}
          >
            Step <I.step size={14} />
          </button>
          {close && (
            <button type="button" aria-label="Close" onClick={close}>
              <I.x size={16} />
            </button>
          )}
        </div>
        <div data-columns="">
          <span>PC</span>
          <span>Instruction</span>
        </div>
        <div data-rows="">
          {program.map((word, i) => {
            const { mnemonic, args } = instruction(word);
            const live = frame.pc === 4 * i;
            return (
              <button
                type="button"
                aria-current={live ? "step" : undefined}
                title={"Replay from reset to PC " + i * 4}
                key={i}
                ref={live ? current : null}
                onPointerEnter={() => setHighlight(i * 4)}
                onPointerLeave={() => setHighlight(null)}
                onFocus={() => setHighlight(i * 4)}
                onBlur={() => setHighlight(null)}
                onClick={() => visit(i * 4)}
              >
                <span>{i * 4}</span>
                <b>{mnemonic}</b>
                <span>{args}</span>
              </button>
            );
          })}
        </div>
        <div data-mips-effect="" role={explain.error ? "alert" : undefined}>
          {message || explain.text}
        </div>
      </div>
      <div data-watches="">
        <ProgramTrace
          addresses={addressesByCycle}
          cycle={cycle}
          highlight={highlight}
          seek={replay}
        />
        <h3>
          Watches <span>Now</span>
          <span>Next</span>
        </h3>
        <div data-registers="">
          {regs.map((i) => (
            <button
              key={i}
              type="button"
              data-write={dest === i || undefined}
              title={"Inspect " + registerName(i)}
              onClick={() => {
                const part = project.circuits.slice?.parts.find((p) => p.id === "r" + (i % 8));
                if (!part) return;
                inspect(part, "bank", "file" + (i >>> 3));
              }}
            >
              <span>{registerName(i)}</span>
              <b>{frame.registers[i] ?? "X"}</b>
              <em>{dest === i ? (frame.wd ?? "X") : "—"}</em>
              <I.chevron size={13} />
            </button>
          ))}
        </div>
        {memory && addresses.size > 0 && (
          <div data-memory-words="">
            {[...addresses]
              .sort((a, b) => a - b)
              .map((address) => {
                const index = address / 4;
                const write = op === 43 && !explain.error && frame.result === address;
                return (
                  <button
                    type="button"
                    key={address}
                    data-write={write || undefined}
                    title="Inspect RAM"
                    onClick={() => inspect(memory, "data")}
                  >
                    <span>RAM[{address}]</span>
                    <b>{ram?.memu?.[index] ? "X" : (ram?.mem?.[index] ?? "X")}</b>
                    <em>{write ? (frame.b ?? "X") : "—"}</em>
                    <I.chevron size={13} />
                  </button>
                );
              })}
          </div>
        )}
        <details data-chip-outputs="" open={!!close}>
          <summary>
            Chip outputs <I.chevronDown size={14} />
          </summary>
          <div data-units="">
            {parts
              .filter((p) => p.kind === "chip")
              .map((p) => {
                const chip = project.circuits[String(p.props.circuit)];
                if (!chip) return null;
                return (
                  <button
                    key={p.id}
                    {...preview(p)}
                    title={"Open " + chip.name}
                    type="button"
                    onClick={() => {
                      stop();
                      enterChip(p.id);
                    }}
                  >
                    <ChipMark chip={chip} />
                    <span>{chip.name}</span>
                    <code>{stages[p.id]}</code>
                    <I.chevron size={13} />
                  </button>
                );
              })}
          </div>
          <small>32-bit MIPS subset · No delay slot</small>
        </details>
      </div>
    </>
  );
}
