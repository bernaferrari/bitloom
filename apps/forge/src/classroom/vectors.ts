/*
 * Test-vector files a teacher can import instead of generating tests from the board.
 *
 * Text (Logisim-style), one header line of pin names, then one row per test:
 *
 *   # half adder
 *   A B | S C          ← "|" separates inputs from outputs (optional when the board says which is which)
 *   0 0 | 0 0
 *   0 1 | 1 0
 *   S[4] … 0x3         ← a width in brackets; values are binary by default, 0x hex, 0o octal, 0d decimal
 *   x                  ← don't care (outputs only)
 *
 * JSON: a TestSpec ({ v:1, inputs, outputs, tests }) as exported by Forge.
 */
import { mask } from "../model/library";
import { isClassroomWidth, SPEC_LIMITS, type PinSpec, type TestSpec, type TestVector } from "./gradeCore";

export type VectorError = { line: number; reason: "header" | "value" | "columns" | "pins" | "empty" | "tooMany" | "unknownPin" };
export type VectorResult = { ok: true; spec: TestSpec } | { ok: false; error: VectorError };

function parseValue(raw: string, bits: number): number | null | undefined {
  const s = raw.trim().toLowerCase().replaceAll("_", "");
  if (s === "x" || s === "-" || /^x+$/.test(s)) return null;
  let n: number;
  if (/^0x[0-9a-f]+$/.test(s)) n = parseInt(s.slice(2), 16);
  else if (/^0o[0-7]+$/.test(s)) n = parseInt(s.slice(2), 8);
  else if (/^0d\d+$/.test(s)) n = parseInt(s.slice(2), 10);
  else if (/^0b[01]+$/.test(s)) n = parseInt(s.slice(2), 2);
  else if (/^[01]+$/.test(s)) n = parseInt(s, 2);
  else return undefined;
  if (!Number.isFinite(n) || n < 0 || n > mask(bits)) return undefined;
  return n >>> 0;
}

type HeaderPin = PinSpec & { explicit: boolean };

function parsePin(raw: string): HeaderPin | null {
  const m = raw.match(/^([A-Za-z_][\w.]*)(?:\[(\d{1,2})\])?$/);
  if (!m) return null;
  const bits = m[2] ? Number(m[2]) : 1;
  if (!isClassroomWidth(bits) || m[1]!.length > SPEC_LIMITS.label) return null;
  return { label: m[1]!, bits, explicit: !!m[2] };
}

/**
 * Parse a vector file. `board` tells which labels are switches and which are lights, for files without
 * a "|"; their widths fill in any the header leaves out.
 */
export function parseVectors(text: string, board?: { inputs: PinSpec[]; outputs: PinSpec[] }): VectorResult {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return parseJsonSpec(trimmed);
  const lines = text.split(/\r?\n/).map((l, i) => ({ n: i + 1, text: l.replace(/#.*$/, "").trim() })).filter((l) => l.text);
  if (!lines.length) return { ok: false, error: { line: 0, reason: "empty" } };
  const head = lines[0]!;
  const sides = head.text.split("|");
  if (sides.length > 2) return { ok: false, error: { line: head.n, reason: "header" } };
  const names = sides.map((side) => side.trim().split(/[\s,]+/).filter(Boolean));
  const pins = names.map((list) => list.map(parsePin));
  if (pins.flat().some((p) => !p)) return { ok: false, error: { line: head.n, reason: "header" } };
  // An explicit [n] wins; otherwise the board's width, otherwise 1 bit.
  const widthFrom = (p: HeaderPin, list?: PinSpec[]): PinSpec => ({ label: p.label, bits: p.explicit ? p.bits : (list?.find((b) => b.label === p.label)?.bits ?? p.bits) });
  let inputs: PinSpec[];
  let outputs: PinSpec[];
  if (sides.length === 2) {
    inputs = (pins[0] as HeaderPin[]).map((p) => widthFrom(p, board?.inputs));
    outputs = (pins[1] as HeaderPin[]).map((p) => widthFrom(p, board?.outputs));
  } else {
    if (!board) return { ok: false, error: { line: head.n, reason: "header" } };
    inputs = [];
    outputs = [];
    for (const p of pins[0] as HeaderPin[]) {
      if (board.inputs.some((b) => b.label === p.label)) inputs.push(widthFrom(p, board.inputs));
      else if (board.outputs.some((b) => b.label === p.label)) outputs.push(widthFrom(p, board.outputs));
      else return { ok: false, error: { line: head.n, reason: "unknownPin" } };
    }
  }
  const order = [...inputs, ...outputs];
  if (!inputs.length || !outputs.length || inputs.length > SPEC_LIMITS.pins || outputs.length > SPEC_LIMITS.pins || !order.every(pin => isClassroomWidth(pin.bits)) || new Set(order.map((p) => p.label)).size !== order.length)
    return { ok: false, error: { line: head.n, reason: "pins" } };
  const headerOrder = (pins.flat() as HeaderPin[]).map((p) => p.label);
  const tests: TestVector[] = [];
  for (const line of lines.slice(1)) {
    const cells = line.text.split(/[\s,|]+/).filter(Boolean);
    if (cells.length !== headerOrder.length) return { ok: false, error: { line: line.n, reason: "columns" } };
    const set: Record<string, number> = {};
    const expect: Record<string, number | null> = {};
    for (const [i, label] of headerOrder.entries()) {
      const pin = order.find((p) => p.label === label)!;
      const isInput = inputs.some((p) => p.label === label);
      const value = parseValue(cells[i]!, pin.bits);
      if (value === undefined || (isInput && value === null)) return { ok: false, error: { line: line.n, reason: "value" } };
      if (isInput) set[label] = value!;
      else expect[label] = value;
    }
    tests.push({ set, expect });
    if (tests.length > SPEC_LIMITS.tests) return { ok: false, error: { line: line.n, reason: "tooMany" } };
  }
  if (!tests.length) return { ok: false, error: { line: head.n, reason: "empty" } };
  return { ok: true, spec: { v: 1, inputs, outputs, tests } };
}

function parseJsonSpec(text: string): VectorResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: { line: 1, reason: "header" } };
  }
  const spec = readSpec(raw);
  return spec ? { ok: true, spec } : { ok: false, error: { line: 1, reason: "pins" } };
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Validate an untrusted TestSpec (a file, a link, a server answer). Same rules as the server. */
export function readSpec(raw: unknown): TestSpec | null {
  if (!isObject(raw) || !Array.isArray(raw.inputs) || !Array.isArray(raw.outputs) || !Array.isArray(raw.tests)) return null;
  const pin = (v: unknown): PinSpec | null =>
    isObject(v) && typeof v.label === "string" && v.label.length >= 1 && v.label.length <= SPEC_LIMITS.label && isClassroomWidth(v.bits)
      ? { label: v.label, bits: v.bits }
      : null;
  const inputs = raw.inputs.map(pin);
  const outputs = raw.outputs.map(pin);
  if (!inputs.length || !outputs.length || inputs.length > SPEC_LIMITS.pins || outputs.length > SPEC_LIMITS.pins || inputs.some((p) => !p) || outputs.some((p) => !p)) return null;
  if (!raw.tests.length || raw.tests.length > SPEC_LIMITS.tests) return null;
  const ins = inputs as PinSpec[];
  const outs = outputs as PinSpec[];
  if (new Set([...ins, ...outs].map(pin => pin.label)).size !== ins.length + outs.length) return null;
  const tests: TestVector[] = [];
  for (const t of raw.tests) {
    if (!isObject(t) || !isObject(t.set) || !isObject(t.expect)) return null;
    const set: Record<string, number> = {};
    for (const io of ins) {
      const v = t.set[io.label] ?? 0;
      if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > mask(io.bits)) return null;
      set[io.label] = v as number;
    }
    const expect: Record<string, number | null> = {};
    for (const io of outs) {
      const v = t.expect[io.label];
      if (v === null || v === undefined) expect[io.label] = null;
      else if (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= mask(io.bits)) expect[io.label] = v as number;
      else return null;
    }
    const name = typeof t.name === "string" ? t.name.slice(0, SPEC_LIMITS.name) : undefined;
    tests.push(name ? { name, set, expect } : { set, expect });
  }
  return { v: 1, inputs: ins, outputs: outs, tests };
}

/** The spec as a vector file a teacher can keep, edit and import again. */
export function formatVectors(spec: TestSpec): string {
  const head = (p: PinSpec) => (p.bits > 1 ? `${p.label}[${p.bits}]` : p.label);
  const cell = (v: number | null, bits: number) => (v === null ? "x" : bits > 1 ? `0x${v.toString(16)}` : String(v));
  const lines = [`${spec.inputs.map(head).join(" ")} | ${spec.outputs.map(head).join(" ")}`];
  for (const t of spec.tests)
    lines.push(`${spec.inputs.map((p) => cell(t.set[p.label] ?? 0, p.bits)).join(" ")} | ${spec.outputs.map((p) => cell(t.expect[p.label] ?? null, p.bits)).join(" ")}`);
  return `${lines.join("\n")}\n`;
}
