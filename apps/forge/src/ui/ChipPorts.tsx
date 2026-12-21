import { usePathFocus } from "../canvas/pathFocus";
import { CircuitTree } from "./CircuitTree";
import { useState, useSyncExternalStore } from "react";
import { isPipelineCpu } from "../game/pipelineCpu";
import { isMips, registerName } from "../game/mips";
import { selectLayer } from "../canvas/reveal";
import { usePartPreview } from "../canvas/partPreview";
import { chipBoundary, partGeom } from "../model/library";
import type { Circuit } from "../model/types";
import { observedPinValue, signalDisplay } from "../render/signalPresentation";
import { editor, engine, exitChip, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { ChipMark } from "./ChipLibrary";
import { I } from "./icons";
import { partCatalogCopy } from "./partCatalogCopy";

const guide: Record<string, string> = {
  ifetch: "The program counter holds a word index. The main sheet displays its byte address.",
  decode:
    "The IF/ID register holds the fetched instruction. A load wait freezes both the PC and this register.",
  alu: "Each operand can come from its register, Memory or Write back. The ALU also resolves branches.",
  memory:
    "A store writes RAM on the next rising edge. A load makes its value available to the forwarding network.",
  commit:
    "The MEM/WB registers hold the instruction, its destination and its value until the next edge.",
  dependencies: "A destination of zero disables writing. Immediate instructions do not read RT.",
  interlock: "A matching nonzero load destination blocks the next instruction for one cycle.",
  bankCmd:
    "Pack the two read indices and the independent write-back index into one register file command.",
  fetch:
    "The program counter selects a word from ROM. TAKE picks the branch target for the next clock edge.",
  offset: "Take bits 0–7 of the branch displacement. The program counter wraps every 256 words.",
  byteAddress: "Shift the word index left by two. Each instruction occupies four bytes.",
  bank: "Four groups hold eight registers each. Only the selected group drives each read port.",
  slice: "Each row shares the clock and write data. The write selector enables one row at a time.",
  reads: "RA and RB select rows independently. A disabled port outputs zero.",
  access: "Choose the two source rows and the destination. Register $0 is protected from writes.",
  indices: "Read from bit 0 at the top to bit 31 at the bottom. Bits 6–10 encode the shift amount.",
  permission:
    "Only supported arithmetic and load instructions can write a register. R-type instructions write RD.",
  selectBank: "The low three address bits choose a row. The upper two must match this group’s ID.",
  execute:
    "Decode separates the instruction fields. Branch tests the operands. Arithmetic computes a result or a memory address.",
  fields:
    "OP selects the instruction family. FN chooses the R-type operation. IMM is the signed immediate.",
  extend: "Copy bit 15 into bits 16–31 to preserve the sign of the immediate.",
  branch: "TAKE is high when the operands satisfy the instruction’s equality test.",
  arithmetic:
    "The low three function bits select a register operation. Immediate instructions use A + IMM instead.",
  data: "Loads return a RAM word. Stores write DATA on the clock edge. Arithmetic results pass straight through.",
  wordIndex: "Bits 2–9 select one of 256 words. The two low bits locate a byte within the word.",
};

const signalRoles: Record<string, string> = {
  IR: "Instruction",
  WD: "Write data",
  TICK: "Clock",
  CLK: "Clock",
  ID: "Group",
  WE: "Write enable",
  W: "Write row",
  RA: "Row A",
  RB: "Row B",
  ENA: "Enable A",
  ENB: "Enable B",
  OP: "Opcode",
  FN: "Function",
  IMM: "Immediate",
  RD: "Destination",
  RS: "Source A",
  RT: "Second field",
  TAKE: "Take branch",
  Y: "Result",
  PC: "Address",
};
export function ChipPorts({ circuit }: { circuit: Circuit }) {
  const preview = usePartPreview();
  const { path } = usePathFocus();
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const parent = useStore(editor, (s) => s.trail.at(-1));
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const description = isMips(project) || isPipelineCpu(project) ? guide[circuit.id] : undefined;
  const idValue =
    description && circuit.id === "slice" ? engine.value(engine.netAt("ID", "o", "out"), 2) : null;
  const parentGroup =
    description && circuit.id === "reads"
      ? engine.value(engine.netAt("ID", "o", "out", "parent"), 2)
      : null;
  const ports = chipBoundary(circuit);
  const parts = new Map(circuit.parts.map((p) => [p.id, p]));
  const other = [...ports.inputs, ...ports.outputs].filter(
    (port) => path && !path.parts.has(port.partId),
  );
  function signalRow(port: (typeof ports.inputs)[number]) {
    const part = parts.get(port.partId);
    if (!part) return null;
    const pin = partGeom(part, project).pins[0];
    if (!pin) return null;
    const signal = observedPinValue(engine, part.id, pin);
    const value = signalDisplay(signal.v, signal.u, pin.width);
    const role =
      parentGroup && !parentGroup.u && /^R[0-7]$/.test(port.partId)
        ? registerName(parentGroup.v * 8 + Number(port.partId[1]))
        : isPipelineCpu(project) &&
            ["ifetch", "decode", "alu", "commit", "bypass", "bankCmd", "memory"].includes(
              circuit.id,
            )
          ? (
              {
                WD: "Write index",
                WV: "Write value",
                MD: "Memory index",
                MV: "Memory value",
                LD: "Load index",
                INST: "Incoming",
                IR: "Instruction",
                CLK: "Clock",
                STALL: "Hold",
                TAKE: "Redirect",
                PC: "Word index",
              } as Record<string, string>
            )[port.partId]
          : description
            ? port.partId === "WORD" && circuit.id !== "wordIndex"
              ? "Instruction"
              : signalRoles[port.partId]
            : undefined;
    return (
      <button
        type="button"
        key={part.id}
        {...preview(part)}
        onClick={() => selectLayer(part)}
        title={port.label + " · " + pin.width + " bit"}
      >
        <span>
          {role ?? port.label}
          {role && <small>{port.label}</small>}
        </span>
        <code data-tone={value.tone}>{value.text}</code>
        <I.chevron size={13} />
      </button>
    );
  }
  return (
    <section data-chip-ports="">
      {parent && (
        <button type="button" onClick={exitChip}>
          <I.arrowLeft size={15} />
          {project.circuits[parent]?.name}
        </button>
      )}
      <h2>
        <ChipMark chip={circuit} />
        {circuit.name}
      </h2>
      {description && <p>{description}</p>}
      {idValue && !idValue.u && (
        <div>
          <h3>Stored words</h3>
          {Array.from({ length: 8 }, (_, i) => {
            const reg = parts.get("r" + i);
            if (!reg) return null;
            const index = idValue.v * 8 + i;
            const word = engine.value(engine.netAt(reg.id, "q", "out"), 32);
            const enable = engine.value(engine.netAt(reg.id, "en", "in"), 1);
            const pending =
              !enable.u && enable.v ? engine.value(engine.netAt(reg.id, "d", "in"), 32) : null;
            return (
              <button
                type="button"
                key={reg.id}
                data-path-row={path?.parts.has(reg.id) || undefined}
                {...preview(reg)}
                onClick={() => selectLayer(reg)}
              >
                <span>
                  {reg.label} · {registerName(index)}
                </span>
                <code>
                  {word.u ? "X" : String(word.v >>> 0)}
                  {pending && (
                    <strong data-next-word="" title="On the next rising edge">
                      {" "}
                      → {pending.u ? "X" : String(pending.v >>> 0)}
                    </strong>
                  )}
                </code>
                <I.chevron size={13} />
              </button>
            );
          })}
        </div>
      )}
      {(["inputs", "outputs"] as const).map((side) => {
        const visible = ports[side].filter((port) => !path || path.parts.has(port.partId));
        return (
          visible.length > 0 && (
            <div key={side}>
              <h3>{partCatalogCopy(locale, side)}</h3>
              {visible.map(signalRow)}
            </div>
          )
        );
      })}
      {other.length > 0 && (
        <details key={circuit.id}>
          <summary>
            <I.chevronDown size={14} />
            Other signals <small>{other.length}</small>
          </summary>
          {other.map(signalRow)}
        </details>
      )}
    </section>
  );
}

export function CompactChipPorts({ circuit }: { circuit: Circuit }) {
  const [open, setOpen] = useState(false);
  function toggle() {
    setOpen(!open);
    if (editor.get().view === "2d") requestFit();
  }
  return (
    <div
      data-machine-popup="inside"
      data-open={open}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close" : "Explore " + circuit.name}
        onClick={toggle}
      >
        <I.layers size={16} />
        {open ? (
          "Close"
        ) : (
          <>
            <span data-explore-label="">Explore</span>
            <span data-sheet-name="">{circuit.name}</span>
          </>
        )}
        {open && <I.x size={16} />}
      </button>
      {open && (
        <>
          <CircuitTree />
          <ChipPorts circuit={circuit} />
        </>
      )}
    </div>
  );
}
