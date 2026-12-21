import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "../../i18n";
import { tx } from "../../i18n";
import { CPU_ORDER, type Control } from "../../game/cpuLevels";
import type { Level } from "../../game/levels";
import {
  pinExample,
  scopeExamples,
  traceExample,
  hasScope,
  type ScopeFrame,
} from "../../cpu8/scope";
import { IN_ADDR } from "../../cpu8/isa";
import { describeStep } from "../../cpu8/machine";
import { programUi } from "../../cpu8/programCopy";
import { machineText } from "../machineText";
import { I } from "../icons";
import { sfx } from "../sound";
import { cpuGuideCopy } from "./cpuGuideCopy";
import "./cpuGuide.css";

type Props = { level: Level; locale: Locale; apply: (inputs: Record<string, number>) => void };
const fields = (frame: ScopeFrame) => {
  const { op, ra, rb, rc, lit } = frame.fields;
  return [
    { name: "OP", value: op.opcode, width: 4, label: op.name },
    { name: "Rc", value: rc, width: 2, label: "R" + rc },
    { name: "Ra", value: ra, width: 2, label: "R" + ra },
    ...(op.format === "op"
      ? [
          { name: "—", value: lit >> 2, width: 6, label: "—" },
          { name: "Rb", value: rb, width: 2, label: "R" + rb },
        ]
      : [{ name: "LIT", value: lit, width: 8, label: String(lit) }]),
  ];
};
function StepMath({ frame }: { frame: ScopeFrame }) {
  const {
    step,
    fields: { op, rc, ra },
    a,
    b,
    y,
  } = frame;
  if (step.out !== undefined)
    return (
      <>
        R{rc} · {step.out} → OUT
      </>
    );
  if (step.mem?.kind === "read")
    return (
      <>
        {step.mem.addr === IN_ADDR ? "IN" : "RAM[" + step.mem.addr + "]"} · {step.mem.value} → R{rc}
      </>
    );
  if (step.mem?.kind === "write")
    return (
      <>
        R{rc} · {step.mem.value} → RAM[{step.mem.addr}]
      </>
    );
  if (step.halted) return <>HALT · PC {frame.pc}</>;
  if (op.format === "br" || op.format === "jmp")
    return (
      <>
        R{ra} = {a} → PC {frame.pc}
      </>
    );
  const sym =
    (
      {
        ADD: "+",
        ADDC: "+",
        SUB: "−",
        ANDC: "AND",
        CMPEQ: "=",
        CMPLT: "<",
        SHL: "≪",
        SHR: "≫",
      } as Record<string, string>
    )[op.name] ?? op.name;
  return (
    <>
      {a} {sym} {b} → ALU {y} → R{rc} = {frame.registers[rc]}
    </>
  );
}

function GuideDialog({ level, locale, apply, close }: Props & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const examples = scopeExamples[level.id]!;
  const [selected, setSelected] = useState(0);
  const sample = examples[selected]!;
  const frames = useMemo(() => traceExample(sample), [sample]);
  const [index, setIndex] = useState(sample.start ?? 0);
  const frame = frames[index]!;
  const controls = Object.entries(frame.pins) as [keyof Control, number][];
  const {
    step,
    fields: { op },
  } = frame;
  const inputs = pinExample(level.id, frame);
  const w = cpuGuideCopy[locale];
  const t = machineText(locale);
  const move = (n: number) => {
    setIndex(Math.min(Math.max(n, 0), frames.length - 1));
    sfx("tick");
  };
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      data-cpu-guide=""
      role="dialog"
      aria-label={w.watch}
      ref={dialog}
      onCancel={close}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <header>
        <div>
          <small>Mini-Beta · {w.target}</small>
          <h2>{tx(level.title, locale)}</h2>
        </div>
        <button type="button" data-scope-close="" onClick={close} aria-label={t.close}>
          <I.x />
        </button>
      </header>
      <p data-scope-intro="">
        <b>{w.first} · </b>
        {w.prompts[CPU_ORDER.indexOf(level.id)]}
      </p>
      <div data-scope-strip="">
        <select
          aria-label={programUi(locale, "puzzles")}
          value={selected}
          onChange={(e) => {
            const next = Number(e.target.value);
            setSelected(next);
            setIndex(examples[next]!.start ?? 0);
          }}
        >
          {examples.map((entry, i) => (
            <option value={i} key={entry.name}>
              {entry.name}
            </option>
          ))}
        </select>
        <span>
          {w.cycles} {index + 1}/{frames.length}
        </span>
        <input
          type="range"
          min={0}
          max={frames.length - 1}
          value={index}
          aria-label={t.rewind}
          onChange={(e) => move(e.target.valueAsNumber)}
        />
        <button
          type="button"
          title={t.previous}
          aria-label={t.previous}
          disabled={!index}
          onClick={() => move(index - 1)}
        >
          <I.arrowLeft size={17} />
        </button>
        <button
          type="button"
          data-scope-step=""
          onClick={() => move(index === frames.length - 1 ? 0 : index + 1)}
        >
          {index === frames.length - 1 ? <I.reset size={17} /> : <I.step size={17} />}
          {index === frames.length - 1 ? programUi(locale, "reset") : t.step}
        </button>
      </div>
      <div data-scope-screen="">
        <div data-scope-top="">
          <code data-scope-asm="">{frame.instruction}</code>
          <span>INSTR · 0x{step.word.toString(16).toUpperCase().padStart(4, "0")}</span>
        </div>
        <div data-scope-fields="" aria-label="INSTR">
          {fields(frame).map((f) => (
            <div key={f.name} data-scope-field={f.name}>
              <small>{f.name}</small>
              <b>{f.value.toString(2).padStart(f.width, "0")}</b>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
        <div data-scope-flow="">
          <span>
            PC {step.pc} → {frame.pc}
          </span>
          <b>
            <StepMath frame={frame} />
          </b>
        </div>
        <div data-scope-registers="">
          {frame.registers.map((v, i) => (
            <span key={i} data-scope-write={step.wrote?.reg === i}>
              R{i} <b>{v}</b>
            </span>
          ))}
        </div>
        <p role="status">{describeStep(step, frame.pc, frame.lines, locale)}</p>
      </div>
      <div data-scope-bottom="">
        <b>
          {w.controls} · OP {op.opcode}
        </b>
        {inputs && (
          <button
            type="button"
            data-scope-apply=""
            onClick={() => {
              apply(inputs);
              close();
            }}
          >
            {w.apply}
            <I.arrowRight size={15} />
          </button>
        )}
      </div>
      <div data-scope-pins="">
        {controls.map(([pin, value], i) => (
          <div key={pin} data-pin={pin} data-on={!!value}>
            <span>
              {pin} <strong>{value}</strong>
            </span>
            <small>{w.pin[i]}</small>
          </div>
        ))}
      </div>
    </dialog>
  );
}

export function CpuGuide(props: Props) {
  const [open, setOpen] = useState(false);
  if (!hasScope(props.level.id)) return null;
  return (
    <>
      <button type="button" data-open-scope="" onClick={() => setOpen(true)}>
        <I.step size={16} />
        {cpuGuideCopy[props.locale].watch}
        <I.chevron size={15} />
      </button>
      {open && createPortal(<GuideDialog {...props} close={() => setOpen(false)} />, document.body)}
    </>
  );
}
