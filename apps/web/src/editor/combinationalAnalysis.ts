import type { YComponent } from "@signal-foundry/collab";
import { JsEngine, type Gate, type Logic, type Netlist } from "@signal-foundry/simulator-js";
import { booleanExpression } from "./combinationalExpressions";

export type AnalysisFailure =
  | "empty"
  | "unsupported"
  | "sequential"
  | "inputs"
  | "outputs"
  | "large"
  | "feedback";
export type CombinationalAnalysisResult =
  | { ok: false; reason: AnalysisFailure }
  | {
      ok: true;
      inputs: string[];
      outputs: string[];
      rows: { inputs: Logic[]; outputs: Logic[] }[];
      expressions: (string | null)[];
      hasUnknowns: boolean;
    };

const SEQUENTIAL = new Set([
  "CLOCK",
  "REGISTER",
  "DFF",
  "TFF",
  "JKFF",
  "LATCH",
  "SR",
  "COUNTER",
  "SHIFTREG4",
  "RAM8",
]);
const SINKS = new Set(["OUTPUT", "LED", "PROBE"]);

function hasFeedback(gates: readonly Gate[]): boolean {
  const drivers = new Map<string, number[]>();
  gates.forEach((gate, index) => {
    for (const output of new Set([gate.output, ...(gate.outputs ?? [])])) {
      drivers.set(output, [...(drivers.get(output) ?? []), index]);
    }
  });
  const visiting = new Set<number>();
  const visited = new Set<number>();
  function visit(index: number): boolean {
    if (visiting.has(index)) return true;
    if (visited.has(index)) return false;
    visiting.add(index);
    const gate = gates[index]!;
    for (const input of gate.inputs) {
      for (const driver of drivers.get(input) ?? []) {
        if (
          driver === index &&
          (SINKS.has(gate.kind) ||
            gate.kind === "BUF" ||
            gate.kind === "VIA" ||
            gate.kind === "LABEL")
        )
          continue;
        if (visit(driver)) return true;
      }
    }
    visiting.delete(index);
    visited.add(index);
    return false;
  }
  return gates.some((_, index) => visit(index));
}

function uniqueLabels(
  gates: readonly Gate[],
  components: readonly Pick<YComponent, "id" | "label">[],
  prefix: string,
): string[] {
  const seen = new Map<string, number>();
  return gates.map((gate, index) => {
    const raw = components.find((component) => String(component.id) === gate.id)?.label?.trim();
    const base = raw && !/^cs[_-]/i.test(raw) ? raw : `${prefix}${index + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base} (${count})`;
  });
}

/** Uses an isolated simulator; it never toggles the live board or stores its rows. */
export function analyzeCombinationalNetlist(
  netlist: Netlist | null,
  components: readonly Pick<YComponent, "id" | "typeId" | "label">[] = [],
): CombinationalAnalysisResult {
  if (!components.length && !netlist?.gates.length) return { ok: false, reason: "empty" };
  if (!netlist || components.some((component) => component.typeId.startsWith("C-BUS")))
    return { ok: false, reason: "unsupported" };
  if (netlist.gates.some((gate) => SEQUENTIAL.has(gate.kind)))
    return { ok: false, reason: "sequential" };
  if (netlist.gates.length > 512) return { ok: false, reason: "large" };
  const inputGates = netlist.gates.filter((gate) => gate.kind === "INPUT");
  const outputGates = netlist.gates.filter(
    (gate) =>
      SINKS.has(gate.kind) && components.some((component) => String(component.id) === gate.id),
  );
  if (!inputGates.length || inputGates.length > 8) return { ok: false, reason: "inputs" };
  if (!outputGates.length || outputGates.length > 16) return { ok: false, reason: "outputs" };
  if (hasFeedback(netlist.gates)) return { ok: false, reason: "feedback" };
  const inputs = uniqueLabels(inputGates, components, "A");
  const outputs = uniqueLabels(outputGates, components, "Y");
  const rows: Extract<CombinationalAnalysisResult, { ok: true }>["rows"] = [];
  const engine = new JsEngine(netlist);
  for (let index = 0; index < 2 ** inputGates.length; index += 1) {
    const bits = index.toString(2).padStart(inputGates.length, "0").split("") as Logic[];
    inputGates.forEach((gate, bit) => engine.setInput(gate.id, bits[bit]!));
    if (engine.settle().oscillation) return { ok: false, reason: "feedback" };
    rows.push({ inputs: bits, outputs: outputGates.map((gate) => engine.get(gate.output)) });
  }
  const expressions = outputs.map((_, output) => {
    if (rows.some((row) => row.outputs[output] !== "0" && row.outputs[output] !== "1")) return null;
    return booleanExpression(
      inputs,
      rows.flatMap((row, index) => (row.outputs[output] === "1" ? [index] : [])),
    );
  });
  return {
    ok: true,
    inputs,
    outputs,
    rows,
    expressions,
    hasUnknowns: expressions.some((expression) => expression === null),
  };
}

export function analysisCsv(result: Extract<CombinationalAnalysisResult, { ok: true }>): string {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [
    [...result.inputs, ...result.outputs].map(escape).join(","),
    ...result.rows.map((row) => [...row.inputs, ...row.outputs].join(",")),
  ].join("\r\n");
}
