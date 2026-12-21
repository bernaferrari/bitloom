// The program listing and the fixed comparators on the board use the same
// instruction subset. Opcode 35 and function 35 mean different things.
export const rOps: Readonly<Record<number, string>> = {
  33: "addu",
  35: "subu",
  36: "and",
  37: "or",
  38: "xor",
};
export const iOps: Readonly<Record<number, string>> = {
  9: "addiu",
  35: "lw",
  43: "sw",
  4: "beq",
  5: "bne",
};
const meaning: Record<string, string> = {
  lw: "Load word",
  sw: "Store word",
  addiu: "Add immediate unsigned",
  beq: "Branch if equal",
  bne: "Branch if not equal",
  addu: "Add unsigned",
  subu: "Subtract unsigned",
  and: "Bitwise AND",
  or: "Bitwise OR",
  xor: "Bitwise XOR",
};
export function mipsCode(field: unknown, bits: number, value: number) {
  if (bits !== 6 || (field !== "opcode" && field !== "funct")) return null;
  const code = value & 63;
  const mnemonic = field === "opcode" ? iOps[code] : rOps[code];
  const name = field === "opcode" ? "opcode" : "function code";
  const rType = field === "opcode" && code === 0;
  return {
    title: mnemonic?.toUpperCase() ?? (rType ? "R-type" : field === "opcode" ? "OP" : "FN"),
    description: mnemonic
      ? meaning[mnemonic]
      : rType
        ? "Register instruction"
        : "Unused in this CPU",
    source: `Fixed MIPS ${name} ${code} for instruction bits ${field === "opcode" ? "31–26" : "5–0"}.`,
    detail: `MIPS ${name} ${code} · ${code.toString(2).padStart(6, "0")}`,
  };
}
