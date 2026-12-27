import { useLabText } from "./labText";
import { useState } from "react";
import { instruction, registerName } from "../game/mips";
import { instructionSummary } from "../game/mipsInstructionPath";
import { encodeInstruction, operations, type EditFields } from "../game/mipsWorkbench";
import { rOps } from "../game/mipsCodes";

export function InstructionEditor({
  program,
  start,
  cancel,
  apply,
}: {
  program: number[];
  start: number;
  cancel: () => void;
  apply: (index: number, word: number) => void;
}) {
  const { say } = useLabText();
  const [index, setIndex] = useState(start);
  const current = program[index]!;
  const [fields, setFields] = useState<EditFields>(() => instruction(current));
  const { mnemonic, rs, rt, imm } = fields;
  const arithmetic = Object.values(rOps).includes(mnemonic);
  const branch = mnemonic === "beq" || mnemonic === "bne";
  const memory = mnemonic === "lw" || mnemonic === "sw";
  const word = encodeInstruction(fields);
  const target = (index + 1 + imm) & 255;
  function register(key: "rs" | "rt" | "rd", label: string) {
    return (
      <label>
        {label}
        <select
          value={fields[key]}
          onChange={(e) => setFields({ ...fields, [key]: Number(e.target.value) })}
        >
          {Array.from({ length: 32 }, (_, i) => (
            <option key={i} value={i}>
              {i ? registerName(i) : say("Zero ($0)")}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const warning =
    word === null
      ? "Enter a whole number from −32768 to 32767."
      : memory && !rs && (imm < 0 || imm > 1020 || imm % 4)
        ? "Use a memory address from 0 to 1020 in steps of 4."
        : !branch && mnemonic !== "sw" && !(arithmetic ? fields.rd : rt)
          ? "The CPU ignores writes to $0."
          : null;
  return (
    <form
      data-edit-word=""
      onSubmit={(e) => {
        e.preventDefault();
        if (word !== null && word !== current) apply(index, word);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      }}
    >
      <label>{say("Address")}<select
          autoFocus
          value={index}
          onChange={(e) => {
            const n = Number(e.target.value);
            setIndex(n);
            setFields(instruction(program[n]!));
          }}
        >
          {program.map((w, i) => (
            <option key={i} value={i}>
              {i * 4} · {instructionSummary(w, i * 4)}
            </option>
          ))}
        </select>
      </label>
      <label>{say("Operation")}<select
          value={mnemonic}
          onChange={(e) => {
            const next = e.target.value;
            const nextR = Object.values(rOps).includes(next);
            setFields({
              ...fields,
              mnemonic: next,
              rd: !arithmetic && nextR ? rt : fields.rd,
              rt: arithmetic && !nextR ? fields.rd : rt,
              imm: arithmetic ? 0 : imm,
            });
          }}
        >
          {mnemonic === ".word" && (
            <option disabled value=".word">{say("Unknown operation")}</option>
          )}
          {Object.entries(operations).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {register("rs", memory ? "Base address" : branch ? "Compare" : "Start with")}
      {(arithmetic || branch || mnemonic === "sw") && register("rt", branch ? "With" : memory ? "Value from" : "Second value")}
      {branch ? (
        <label>{say("Jump to")}<select
            value={target}
            onChange={(e) => setFields({ ...fields, imm: Number(e.target.value) - index - 1 })}
          >
            {target >= program.length && (
              <option value={target}>{say("{n} · outside program", { n: target * 4 })}</option>
            )}
            {program.map((_, i) => (
              <option key={i} value={i}>{say("Address {n}{n2}", { n: i * 4, n2: i === index ? " " + say("(stay here)") : "" })}</option>
            ))}
          </select>
        </label>
      ) : (!arithmetic && (
          <label>
            {memory ? say("Byte offset") : say("Number")}
            <input
              type="number"
              required
              min={-32768}
              max={32767}
              step={1}
              value={Number.isNaN(imm) ? "" : imm}
              onChange={(e) => setFields({ ...fields, imm: e.currentTarget.valueAsNumber })}
            />
          </label>
        ))}
      {!branch && mnemonic !== "sw" && register(arithmetic ? "rd" : "rt", "Save to")}
      {word !== null && <strong>{instructionSummary(word, index * 4)}</strong>}
      {warning && <p>{warning}</p>}
      <div>
        <button type="button" onClick={cancel}>{say("Cancel")}</button>
        <button type="submit" disabled={word === null || word === current}>{say("Apply & restart")}</button>
      </div>
    </form>
  );
}
