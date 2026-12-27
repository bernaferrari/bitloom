import { InstructionEditor } from "./InstructionEditor";
import { DatapathExplorer } from "./DatapathExplorer";
import { showDatapath, useDatapathChoice } from "../canvas/pathFocus";
import { editWord, programGoal, sumStart } from "../game/mipsWorkbench";
import { instructionSummary } from "../game/mipsInstructionPath";
import { DatapathCheck } from "./DatapathCheck";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePartPreview } from "../canvas/partPreview";
import { ChipMark } from "./ChipLibrary";
import { selectLayer } from "../canvas/reveal";
import { mipsDetails, instruction, sampleMips, registerName } from "../game/mips";
import type { Part, Project } from "../model/types";
import { isMipsDatapath } from "../game/mipsDatapath";
import { traceProgram } from "../game/mipsTrace";
import { ProgramTrace } from "./ProgramTrace";
import { commit, editor, engine, enterChip, stepClock } from "../state/editor";
import { useLabText } from "./labText";
import { I } from "./icons";

export function MipsLab({ project, close }: { project: Project; close?: () => void }) {
  const { say, data } = useLabText();
  const { t, rich } = useLabText();
  const preview = usePartPreview();
  const focus = useDatapathChoice();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const [message, setMessage] = useState("");
  const { addresses: addressesByCycle, finished: canFinish } = useMemo(
    () => traceProgram(project),
    [project],
  );
  const [highlight, setHighlight] = useState<number | null>(null);
  const current = useRef<HTMLButtonElement>(null);
  const frame = sampleMips(engine);
  const flat = isMipsDatapath(project);
  const main = project.circuits[project.main]!;
  const rom = (flat ? main : project.circuits.fetch)?.parts.find((p) => p.id === "program");
  const program = String(rom?.props.data ?? "")
    .trim()
    .split(/[\s,]+/)
    .slice(0, 256)
    .map((s) => parseInt(s, 16) >>> 0);
  const [assembly, setAssembly] = useState(false);
  const simple = flat && !assembly;
  const [editing, setEditing] = useState<Project>();
  const count = sumStart(program);
  const sum = flat && !!count;
  const goal = sum
    ? t("Add the numbers from {n} down to 1 and save the total in memory.", { n: count })
    : programGoal(program);
  const last = addressesByCycle.length - 1;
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
        t("PC {pc} was not reached in the first {n} cycles.", {
          pc: address,
          n: addressesByCycle.length,
        }),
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
  const missingReturn = flat && !main.wires.some((w) => w.to.part === "bank" && w.to.pin === "WD");
  const parts = main.parts;
  const ram = engine.nodeByKey.get(flat ? "ram" : "data/ram")?.state;
  const memory = (flat ? main : project.circuits.data)?.parts.find(
    (p) => p.id === "ram" && p.kind === "ram",
  );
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
          <h2>{t(flat && editing === project ? "Edit instruction" : "Program")}</h2>
          {editing !== project && (
            <>
              <button type="button" aria-label={t("Reset")} title={t("Reset")} onClick={() => replay(0)}>
                <I.reset size={15} />
              </button>
              <button
                type="button"
                disabled={!cycle || cycle > 512}
                title={t("Previous instruction")}
                aria-label={t("Previous instruction")}
                onClick={() => replay(cycle - 1)}
              >
                <I.arrowLeft size={15} />
              </button>
              <button
                type="button"
                data-primary=""
                data-step-main={flat || undefined}
                onClick={() => {
                  stop();
                  stepClock();
                }}
              >
                {t("Step")} <I.step size={14} />
              </button>
            </>
          )}
          {close && (
            <button type="button" aria-label={t("Close")} onClick={close}>
              <I.x size={16} />
            </button>
          )}
        </div>
        {flat && editing === project ? (
          <InstructionEditor
            program={program}
            start={frame.pc !== null && frame.pc / 4 < program.length ? frame.pc / 4 : 0}
            cancel={() => setEditing(undefined)}
            apply={(index, word) => {
              if (editor.get().project !== project) return;
              showDatapath("instruction");
              commit((c) => editWord(c, index, word));
              setEditing(undefined);
            }}
          />
        ) : (
          <>
            {flat && (
              <>
                <p data-program-goal="">{data(goal)}</p>
                <div data-program-actions="">
                  <button
                    type="button"
                    onClick={() => {
                      stop();
                      setEditing(project);
                    }}
                  >
                    {t("Edit instruction")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      showDatapath("instruction");
                      replay(last);
                      if (!canFinish) setMessage(t("Stopped at the end of the available replay."));
                    }}
                    disabled={last < 1 || cycle === last}
                  >
                    {canFinish ? t("Run to result") : t("Run to cycle {n}", { n: Math.max(0, last) })}
                  </button>
                </div>
              </>
            )}
            <div data-columns="">
              <span title={t("The program counter (PC) holds the address of the current instruction.")}>
                {flat ? t("Address") : "PC"}
              </span>
              {flat ? (
                <button
                  type="button"
                  data-code-toggle=""
                  aria-pressed={assembly}
                  onClick={() => setAssembly(!assembly)}
                >
                  {t(simple ? "Show assembly" : "Show meaning")}
                </button>
              ) : (
                <span>{t("Instruction")}</span>
              )}
            </div>
            <div data-rows="" data-meaning={simple || undefined}>
              {program.map((word, i) => {
                const { mnemonic, args } = instruction(word);
                const live = frame.pc === 4 * i;
                return (
                  <button
                    type="button"
                    aria-current={live ? "step" : undefined}
                    title={t("Replay from reset to PC {n}", { n: i * 4 })}
                    key={i}
                    ref={live ? current : null}
                    onPointerEnter={() => setHighlight(i * 4)}
                    onPointerLeave={() => setHighlight(null)}
                    onFocus={() => setHighlight(i * 4)}
                    onBlur={() => setHighlight(null)}
                    onClick={() => visit(i * 4)}
                  >
                    <span>{i * 4}</span>
                    {simple ? (
                      <span>{data(instructionSummary(word, i * 4))}</span>
                    ) : (
                      <>
                        <b>{mnemonic}</b>
                        <span>{args}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
            {simple && !message && !explain.error ? (
              <div data-change-line="" aria-live="polite">
                {sum && canFinish && cycle >= last && frame.pc === 28 ? (
                  rich("Total in memory {n}", {
                    n: <b>{ram?.memu?.[0] ? "X" : (ram?.mem?.[0] ?? "X")}</b>,
                  })
                ) : dest ? (
                  rich("Step changes {reg} from {from} to {to}", {
                    reg: <b>{registerName(dest)}</b>,
                    from: <b>{frame.registers[dest] ?? "X"}</b>,
                    to: <b>{frame.wd ?? "X"}</b>,
                  })
                ) : op === 43 ? (
                  rich("On Step · {change}", {
                    change: (
                      <b>
                        RAM[{frame.result}] ← {frame.b}
                      </b>
                    ),
                  })
                ) : data((
                  explain.text
                ))}
              </div>
            ) : (
              <div data-mips-effect="" role={explain.error ? "alert" : undefined}>
                {data(message) || (missingReturn && explain.error ? t("The registers have no wire for saving a result.") : data(explain.text))}
              </div>
            )}
          </>
        )}
      </div>
      <div data-watches="">
        {!flat && (
          <ProgramTrace
            addresses={addressesByCycle}
            cycle={cycle}
            highlight={highlight}
            seek={replay}
          />
        )}
        <h3>
          {t(flat ? "Values" : "Watches")} <span>{t("Now")}</span>
          <span>{t("Next")}</span>
        </h3>
        <div data-registers="">
          {regs.map((i) => (
            <button
              key={i}
              type="button"
              data-write={dest === i || undefined}
              title={t("Inspect {name}", { name: registerName(i) })}
              onClick={() => {
                const part = project.circuits.slice?.parts.find((p) => p.id === "r" + (i % 8));
                if (!part) return;
                inspect(part, "bank", "file" + (i >>> 3));
              }}
            >
              <span>
                {registerName(i)}
                {sum && (
                  <small data-reg-name="">{t(i === 8 ? "Counter" : i === 9 ? "Total" : "Copy")}</small>
                )}
              </span>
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
                    title={t("Inspect RAM")}
                    onClick={() => (flat ? inspect(memory) : inspect(memory, "data"))}
                  >
                    <span>{say("RAM[{n}]", { n: address })}</span>
                    <b>{ram?.memu?.[index] ? "X" : (ram?.mem?.[index] ?? "X")}</b>
                    <em>{write ? (frame.b ?? "X") : "—"}</em>
                    <I.chevron size={13} />
                  </button>
                );
              })}
          </div>
        )}
        {flat && (
          <>
            <DatapathCheck project={project} replay={replay} />
            {close && (
              <details open={focus.startsWith("input/") || undefined} data-chip-outputs="">
                <summary>
                  {t("Explore and edit wiring")} <I.chevronDown size={14} />
                </summary>
                <DatapathExplorer />
              </details>
            )}
            <details data-chip-outputs="">
              <summary>
                {t("Replay cycles")} <I.chevronDown size={14} />
              </summary>
              <ProgramTrace
                addresses={addressesByCycle}
                cycle={cycle}
                highlight={highlight}
                seek={replay}
              />
            </details>
          </>
        )}
        <details data-chip-outputs="" open={!flat && !!close}>
          <summary>
            {t("Chip outputs")} <I.chevronDown size={14} />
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
                    title={t("Open {name}", { name: chip.name })}
                    type="button"
                    onClick={() => {
                      stop();
                      enterChip(p.id);
                    }}
                  >
                    <ChipMark chip={chip} />
                    <span>{data(chip.name)}</span>
                    <code>{flat ? chipOutputs(p, project) : stages[p.id]}</code>
                    <I.chevron size={13} />
                  </button>
                );
              })}
          </div>
          <small>{t("32-bit MIPS subset · No delay slot")}</small>
        </details>
      </div>
    </>
  );
}

function chipOutputs(part: Part, project: Project) {
  const output = project.circuits[String(part.props.circuit)]?.pinOrder?.outputs[0];
  if (!output) return null;
  const signal = engine.value(engine.netAt(part.id, output, "out"), 32);
  return output + " " + (signal.u ? "X" : signal.v >>> 0);
}
