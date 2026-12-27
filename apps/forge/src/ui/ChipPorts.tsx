import { useLabText } from "./labText";
import { usePathFocus } from "../canvas/pathFocus";
import { CircuitTree } from "./CircuitTree";
import { useState, useSyncExternalStore } from "react";
import { isRV, nativeRV } from "../game/rvProgram";
import { isPipelineCpu } from "../game/pipelineCpu";
import { isMips, registerName } from "../game/mips";
import { selectLayer } from "../canvas/reveal";
import { usePartPreview } from "../canvas/partPreview";
import { chipBoundary, partGeom } from "../model/library";
import type { Circuit } from "../model/types";
import { observedPinValue, signalDisplay } from "../render/signalPresentation";
import { editor, engine, enterChip, exitChip, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { ChipMark } from "./ChipLibrary";
import { I } from "./icons";
import { partCatalogCopy } from "./partCatalogCopy";

const nativeGuide: Record<string, string> = {
  sharedBus:
    "One port serves both cores. ACK completes one request. A store also sends the word address to the other cache.",
  busGrant:
    "Choose core breaks ties. Hold grant keeps the winner connected until RAM responds. OWNER is 0 for A and 1 for B.",
  busPick:
    "PICK is 1 when B wins. If both cores request RAM, Next favors the core that did not win the last transfer.",
  busHold:
    "While RAM is busy, Locked makes the selector reuse Selected. When READY rises, the next grant can start.",
  busAccess: "Address bits 2–9 select a word. The low two bits choose the byte lanes to replace.",
  localCache:
    "Address bits 2 and 3 select a line. A matching read bypasses RAM. A store always waits for a response.",
  duoLine:
    "A fill saves a word and its address. A matching write from the other core clears Valid on the next rising edge.",
  main: "Core A fetches its own program. CMD carries the byte address, access size and request to its cache.",
  coreB: "Core B has its own program and registers. Only its data memory is shared with Core A.",
  fetchB: "Core B starts at byte 0 of its own ROM. Its clock comes from the shared memory circuit.",
  ifetch:
    "The PC holds a word index. A miss starts the fetch timer. The instruction enters Decode only when the line is resident.",
  rvDecode:
    "Check the encoding before issue. Valid instructions keep all 32 bits through the pipeline. An invalid word triggers a trap in Execute.",
  rvCheck:
    "The opcode and funct3 select a rule. Rule 0 rejects, 1 accepts, 2 requires funct7 = 0, 3 also accepts 32, and 4 checks the exact system instruction.",
  rvCache:
    "The low word address bits select a line. A valid matching tag gives a hit. READY allows a fill or write at the next edge.",
  rvInteger:
    "The three function bits choose the result. Bit 30 selects subtraction or an arithmetic right shift for the relevant operations.",
  rvCompare:
    "Flipping the sign bits before comparing changes unsigned ordering into signed ordering.",
  rvShift:
    "Five conditional shifts add up to the low five bits of B. Arithmetic right shifts copy the sign bit.",
  rvImmediate:
    "Follow one format at a time. I and S encode signed offsets, B and J encode control flow, and U supplies the upper 20 bits.",
  rvFlow:
    "Branches compare A and B. JAL uses PC as its base. JALR uses A and clears bit zero. The link address is PC + 4.",
  rvControl:
    "The seven opcode bits select source registers, destination and execution path. Unused register indices become zero.",
  rvGuard:
    "Misaligned accesses, invalid targets and system calls stop here. Older instructions finish and the faulting instruction cannot write.",
  rvB: "Reassemble the signed branch displacement in bytes. Only a taken branch checks the target alignment.",
  rvJ: "Assemble the signed 21-bit jump displacement with a zero low bit.",
  rvTiming:
    "Fetch counts extra cycles after the initial miss. Load and store count cycles before the response.",
  rvDelay:
    "Elapsed advances on each waiting edge. READY releases the pipeline and clears the counter for the next request.",
  rvRead:
    "The low address bits select a byte or halfword. LB and LH copy the sign bit. LBU and LHU fill the high bits with zero.",
  rvWrite:
    "Replace only the selected bytes of the old word. The low address selects the least significant byte.",
  data: "A hit returns the selected bytes. A miss waits for the backing memory. Stores complete once when READY rises.",
  memory:
    "When RUN is low, the other stage registers hold their values. Only the response edge can commit a store.",
  execute:
    "The opcode selects an integer result, an address or the return PC. Inspect Branch and link to follow a redirect.",
  dependencies:
    "Unused sources are masked so immediate fields cannot trigger false load dependencies.",
};
const rvGuide: Record<string, string> = {
  ifetch:
    "A cache miss holds the PC for one cycle. The decoder converts a RISC-V word to a command for the shared execution unit.",
  rvDecode:
    "Follow WORD from the instruction cache. Fields extracts registers and offsets. The opcode table selects the command sent to Decode.",
  rvCache:
    "INDEX is a word address. The mask selects a line. A valid line hits when its saved address matches. A miss fills the line on the next clock.",
  rvPack:
    "Choose the immediate or register format. Branches use PC as their base, so subtract one word for the shared PC + 4 adder.",
  rvFields:
    "The same bits play different roles in different formats. Inspect I for loads, S for stores or B for branches.",
  rvRegisters: "Read rs1 from bits 19–15, rs2 from 24–20 and rd from 11–7.",
  rvI: "Sign-extend bits 31–20 for addi and lw.",
  rvS: "Join bits 31–25 and 11–7 to form the signed store offset.",
  rvB: "Reassemble the signed branch displacement in words. Only four-byte aligned targets are supported.",
  rvControl:
    "A small ROM maps the opcode and function bits to a format, execution command and validity bit.",
  rvFormat: "Check the encoding and gather the seven bits that select the opcode table entry.",
  bypass:
    "The newest result in Memory takes priority. The Forward switch enables that path for both operands.",
  access: "Choose the two source rows and destination. Writes to x0 are ignored.",
};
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
  const { say } = useLabText();
  const preview = usePartPreview();
  const { path } = usePathFocus();
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const parent = useStore(editor, (s) => s.trail.at(-1));
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const rv = isRV(project);
  const regName = rv ? (i: number) => "x" + i : registerName;
  const description = rv
    ? ((nativeRV(project) ? nativeGuide[circuit.id] : undefined) ??
      rvGuide[circuit.id] ??
      guide[circuit.id])
    : isMips(project) || isPipelineCpu(project)
      ? guide[circuit.id]
      : undefined;
  const idValue =
    description && circuit.id === "slice" ? engine.value(engine.netAt("ID", "o", "out"), 2) : null;
  const parentGroup =
    description && circuit.id === "reads"
      ? engine.value(engine.netAt("ID", "o", "out", "parent"), 2)
      : null;
  const children = circuit.parts.filter(
    (part) => part.kind === "chip" && project.circuits[String(part.props.circuit)],
  );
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
        ? regName(parentGroup.v * 8 + Number(port.partId[1]))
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
                RUN: "Advance",
                TAKE: "Redirect",
                PC: "Word index",
              } as Record<string, string>
            )[port.partId]
          : description
            ? port.partId === "WORD" && circuit.id === "localCache"
              ? "RAM word"
              : port.partId === "WORD" && circuit.id !== "wordIndex"
                ? "Instruction"
                : signalRoles[port.partId]
            : undefined;
    return (
      <button
        type="button"
        key={part.id}
        {...preview(part)}
        onClick={() => selectLayer(part)}
        title={say("{label} · {width} bit", { label: port.label, width: pin.width })}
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
      {children.length > 0 && !path && (
        <details key={"inside-" + circuit.id} data-inside-chips="" open={children.length <= 3}>
          <summary>
            <I.chevronDown size={14} />{say("Inside this chip")}{" "}<small>{children.length}</small>
          </summary>
          {children.map((part) => {
            const child = project.circuits[String(part.props.circuit)]!;
            const repeated = children.some((q) => q !== part && q.props.circuit === child.id);
            return (
              <button
                type="button"
                key={part.id}
                {...preview(part)}
                onClick={() => enterChip(part.id)}
              >
                <ChipMark chip={child} />
                <span>
                  {part.label || child.name}
                  {repeated && !part.label ? " · " + part.id : ""}
                </span>
                <I.chevron size={13} />
              </button>
            );
          })}
        </details>
      )}
      {idValue && !idValue.u && (
        <div>
          <h3>{say("Stored words")}</h3>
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
                  {reg.label} · {regName(index)}
                </span>
                <code>
                  {word.u ? "X" : String(word.v >>> 0)}
                  {pending && (
                    <strong data-next-word="" title={say("On the next rising edge")}>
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
            <I.chevronDown size={14} />{say("Other signals")}{" "}<small>{other.length}</small>
          </summary>
          {other.map(signalRow)}
        </details>
      )}
    </section>
  );
}

export function CompactChipPorts({ circuit }: { circuit: Circuit }) {
  const { say } = useLabText();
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
        aria-label={open ? say("Close") : say("Explore {n}", { n: circuit.name })}
        onClick={toggle}
      >
        <I.layers size={16} />
        {open ? (say("Close")) : (
          <>
            <span data-explore-label="">{say("Explore")}</span>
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
