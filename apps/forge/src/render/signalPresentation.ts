import {wordText,type WordSignal} from "./wordSignal";
import { negatedInput, type PinSpec } from "../model/library";
import type { Engine } from "../sim/engine";

export type SignalTone = "low" | "high" | "bus" | "unknown";
export type SignalDetail = "contextual" | "all";
export interface SignalDisplay {
  text: string;
  binary: string;
  tone: SignalTone;
}

/** Explicit pulls are real defaults; a genuinely floating input remains X. */
export function observedPinValue(engine: Engine, partId: string, pin: PinSpec):WordSignal {
  const net = engine.netAt(partId, pin.id, pin.dir);
  return net < 0 && pin.dir === "in" && pin.pull !== undefined
    ? { v: pin.pull, u: 0 }
    : engine.value(net, pin.width);
}

/** Display unknown bits explicitly; an undriven input never becomes a zero. */
export function signalDisplay(value: number, unknown: number, width: number, word?:WordSignal): SignalDisplay {
  if(word && (width>32 || word.z))return {tone:word.u||word.highU||word.z?"unknown":"bus",text:wordText(word,width),binary:wordText(word,width,"bin")};
  const bits = Math.max(1, Math.min(32, Math.trunc(width) || 1));
  const mask = bits === 32 ? 0xffffffff : 2 ** bits - 1;
  const observed = ((value >>> 0) & mask) >>> 0;
  const unresolved = ((unknown >>> 0) & mask) >>> 0;
  const binary = Array.from({ length: bits }, (_, index) => {
    const bit = bits - index - 1;
    return (unresolved >>> bit) & 1 ? "X" : String((observed >>> bit) & 1);
  }).join("");
  if (bits === 1)
    return {
      text: binary,
      binary,
      tone: binary === "X" ? "unknown" : binary === "1" ? "high" : "low",
    };
  const text =
    bits <= 4
      ? binary
      : unresolved
        ? `${bits}b · X`
        : `0x${observed
            .toString(16)
            .toUpperCase()
            .padStart(Math.ceil(bits / 4), "0")}`;
  return { text, binary, tone: unresolved ? "unknown" : "bus" };
}

/** Equations describe the observed ports, rather than recomputing a second simulation. */
export function gateEquation(
  kind: string,
  inputs: readonly string[],
  output: string,
  negate?: unknown,
): string | null {
  if (!inputs.length) return null;
  const operations: Record<string, string> = {
    and: "AND",
    nand: "AND",
    or: "OR",
    nor: "OR",
    xor: "XOR",
    xnor: "XOR",
  };
  const operation = operations[kind];
  if (kind === "not") return `NOT ${inputs[0]} → ${output}`;
  if (kind === "buf") return `${inputs[0]} → ${output}`;
  if (!operation) return null;
  const expression = inputs.map((value,i) => negatedInput(negate,i) ? "NOT " + value : value).join(` ${operation} `);
  return `${["nand", "nor", "xnor"].includes(kind) ? `NOT (${expression})` : expression} → ${output}`;
}

/** Contextual detail follows an explicit selection at every circuit size; All is deliberate. */
export function signalFocus(selected: readonly string[], detail: SignalDetail = "contextual"): Set<string> | null {
  if (detail === "all") return null;
  return new Set(selected);
}
