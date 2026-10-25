import { mask } from "../model/library";
import type { RawValue } from "./types";

/**
 * Values in tests, Logisim-evolution style: binary unless prefixed (`0x1F`, `0o17`, `0b1010`, `0d31`),
 * `x` for "don't care" (a whole value, or single digits: `1x0x`, `0xxF`),
 * and negative decimals (`-3`) as two's complement. JSON numbers are plain decimals.
 */
export interface Pattern {
  v: number;
  /** Bits that must match; 0 = don't care. */
  care: number;
}

export class ValueError extends Error {
  override name = "ValueError";
}

const BASES: Record<string, { base: number; bits: number; digits: RegExp }> = {
  "0x": { base: 16, bits: 4, digits: /^[0-9a-fx]+$/ },
  "0o": { base: 8, bits: 3, digits: /^[0-7x]+$/ },
  "0b": { base: 2, bits: 1, digits: /^[01x]+$/ },
};

function fit(v: number, width: number, text: string): number {
  if (v > mask(width)) throw new ValueError(`${text} does not fit in ${width} bit${width === 1 ? "" : "s"}`);
  return v >>> 0;
}

function decimal(n: number, width: number, text: string): Pattern {
  if (!Number.isSafeInteger(n)) throw new ValueError(`${text} is not a whole number`);
  if (n < 0) {
    if (n < -(2 ** (width - 1))) throw new ValueError(`${text} does not fit in ${width} signed bits`);
    return { v: (n + 2 ** width) >>> 0, care: mask(width) };
  }
  return { v: fit(n, width, text), care: mask(width) };
}

/** Digits in a power-of-two base, each `x` a group of don't-care bits. */
function digits(body: string, bits: number, width: number, text: string): Pattern {
  let v = 0;
  let care = 0;
  const all = 2 ** bits;
  for (const ch of body) {
    v *= all;
    care *= all;
    if (ch !== "x") {
      v += parseInt(ch, all);
      care += all - 1;
    }
  }
  return { v: fit(v, width, text), care: ((care >>> 0) & mask(width)) >>> 0 };
}

export function parseValue(raw: RawValue, width: number): Pattern {
  if (typeof raw === "number") return decimal(raw, width, String(raw));
  const text = raw.trim();
  const t = text.toLowerCase().replaceAll("_", "");
  if (!t) throw new ValueError("empty value");
  if (t === "x" || t === "-") return { v: 0, care: 0 };
  const prefix = BASES[t.slice(0, 2)];
  if (prefix && t.length > 2) {
    const body = t.slice(2);
    if (!prefix.digits.test(body)) throw new ValueError(`"${text}" is not a valid number`);
    return digits(body, prefix.bits, width, `"${text}"`);
  }
  if (t.startsWith("0d") && /^\d+$/.test(t.slice(2))) return decimal(Number(t.slice(2)), width, `"${text}"`);
  if (/^-\d+$/.test(t)) return decimal(Number(t), width, `"${text}"`);
  if (/^[01x]+$/.test(t)) {
    if (t.length > width) throw new ValueError(`"${text}" has ${t.length} binary digits, but the pin is ${width} bit${width === 1 ? "" : "s"} wide`);
    return digits(t, 1, width, `"${text}"`);
  }
  if (/^\d+$/.test(t)) throw new ValueError(`"${text}" is read as binary (Logisim's rule); write 0d${t} for decimal or 0x… for hex`);
  throw new ValueError(`"${text}" is not a value (use binary, 0x hex, 0d decimal or x)`);
}

/** A value for people: `1`, `5 (0101)`, `300 (0x12C)`, `X`, `1x0x`. `known` marks the bits that are meaningful. */
export function formatValue(v: number, known: number, width: number): string {
  const m = mask(width);
  known = (known & m) >>> 0;
  if (known === 0) return "X";
  if (known !== m) {
    let s = "";
    for (let i = width - 1; i >= 0; i--) s += (known >>> i) & 1 ? String((v >>> i) & 1) : "x";
    return s;
  }
  v = (v & m) >>> 0;
  if (width === 1) return String(v);
  if (width <= 8) return `${v} (${v.toString(2).padStart(width, "0")})`;
  return `${v} (0x${v.toString(16).toUpperCase().padStart(Math.ceil(width / 4), "0")})`;
}

/** Inputs in a row label: plain and short (`A=1 B=0`, `X=5`). */
export function shortValue(v: number, width: number): string {
  return width <= 1 ? String(v & 1) : String(v >>> 0);
}
