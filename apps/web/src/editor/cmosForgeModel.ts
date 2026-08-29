import {
  type CmosNetwork,
  type Fet,
  type ImplementationLevel,
  cmosCellById,
  cmosCellForGate,
  elaborateCodeLine,
  elaborateExpr,
} from "../lib/implementationDepth";

export const CMOS_EXPR_KINDS = ["not", "and", "or", "nand", "nor", "xor", "xnor"] as const;
export type CmosExprKind = (typeof CMOS_EXPR_KINDS)[number];

export const CMOS_STATIC_FNS = ["NOT", "NAND", "NOR", "AND", "OR", "XOR", "XNOR"] as const;

export function nextBit(v: "0" | "1"): "0" | "1" {
  return v === "0" ? "1" : "0";
}

export function firstAssignableCodeLine(code: string | undefined): string | undefined {
  return code
    ?.split("\n")
    .map((l) => l.trim())
    .find((l) => /=/.test(l));
}

export function previewCellForType(typeId: string): CmosNetwork | null {
  if (typeId === "C-AND") return null;
  return cmosCellForGate(typeId) ?? cmosCellById("cell.inv") ?? null;
}

export function resolveActiveCell(opts: {
  typeId: string;
  level: ImplementationLevel;
  code?: string | undefined;
}): CmosNetwork | null {
  if (opts.level !== "cmos" && opts.level !== "gate") return previewCellForType(opts.typeId);
  const c = cmosCellForGate(opts.typeId);
  if (c) return c;
  if (opts.typeId === "C-CODE" && opts.code) {
    const net = elaborateCodeLine(opts.code.split("\n").find((l) => /=/.test(l)) ?? "");
    if (net?.gates[0]) return cmosCellForGate(net.gates[0].typeId) ?? null;
  }
  return cmosCellById("cell.inv") ?? null;
}

export function forgeStimInputs(
  inputs: readonly string[],
  stimA: "0" | "1",
  stimB: "0" | "1",
): Record<string, "0" | "1"> {
  const next: Record<string, "0" | "1"> = { A: stimA };
  if (inputs.includes("B")) next.B = stimB;
  return next;
}

export function resolveElaboratedNet(opts: {
  typeId: string;
  code?: string | undefined;
  exprKind: CmosExprKind;
}) {
  if (opts.typeId === "C-CODE" && opts.code) {
    const line = firstAssignableCodeLine(opts.code);
    return line ? elaborateCodeLine(line) : null;
  }
  const k = opts.exprKind;
  if (k === "not") return elaborateExpr({ kind: "not", a: "A" });
  if (k === "and") return elaborateExpr({ kind: "and", a: "A", b: "B" });
  if (k === "or") return elaborateExpr({ kind: "or", a: "A", b: "B" });
  if (k === "nand") return elaborateExpr({ kind: "nand", a: "A", b: "B" });
  if (k === "xor") return elaborateExpr({ kind: "xor", a: "A", b: "B" });
  if (k === "xnor") return elaborateExpr({ kind: "xnor", a: "A", b: "B" });
  return elaborateExpr({ kind: "nor", a: "A", b: "B" });
}

export function codeToCircuitSource(code: string | undefined, exprKind: CmosExprKind): string {
  if (code) return code;
  return exprKind === "not" ? "y = not a" : `y = a ${exprKind} b`;
}

export function toggleFetField(
  fets: readonly Fet[],
  index: number,
  field: "kind" | "gate" | "a" | "b",
  value: string,
): Fet[] {
  return fets.map((x, i) => {
    if (i !== index) return { ...x };
    if (field === "kind") return { ...x, kind: value as Fet["kind"] };
    return { ...x, [field]: value };
  });
}

export function appendDefaultFet(fets: readonly Fet[]): Fet[] {
  return [...fets, { id: `x${Date.now()}`, kind: "nmos", gate: "A", a: "Y", b: "GND" }];
}

export function cmosForgeSupportTopic(): "hierarchy" {
  return "hierarchy";
}

export function cmosLevelPressed(current: ImplementationLevel, id: ImplementationLevel): boolean {
  return current === id;
}

export function cmosGateShort(typeId: string): string {
  return typeId.replace("C-", "");
}

export function cmosGateChain(gates: readonly { typeId: string }[], sep: " → " | " + "): string {
  return gates.map((g) => cmosGateShort(g.typeId)).join(sep);
}

export function cmosAreaDelayLine(ad: { area: number; delay: number; gateCount: number }): string {
  return `area≈${ad.area} · delay≈${ad.delay} · n=${ad.gateCount}`;
}

export function cmosMinispecFirstLine(src: string): string {
  return src.split("\n")[0] ?? src;
}
