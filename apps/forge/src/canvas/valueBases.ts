import type {WordSignal} from "../render/wordSignal";
import { decodeWord } from "../render/word";
import { signalDisplay } from "../render/signalPresentation";

export const PROBE_FORMATS = ["hex", "dec", "bin", "signed", "octal", "ascii", "base64"] as const;
export type ProbeFormat = (typeof PROBE_FORMATS)[number];

const clampBits = (width: number) => Math.max(1, Math.min(32, Math.trunc(width) || 1));
const maskOf = (bits: number) => (bits === 32 ? 0xffffffff : 2 ** bits - 1);
/** Binary in groups of four from the right, so 8 bits read `0110 1010`. */
const grouped = (binary: string) => binary.replace(/(?=(?:.{4})+$)(?!^)/g, "_");

/** One value in one base. Unknown bits stay visible in binary; numeric bases cannot express them, so they say X. */
export function formatProbe(value: number, unknown: number, width: number, format: ProbeFormat, extra?:WordSignal): string {
  if(width>32 || extra?.z){
    const word=decodeWord(value,unknown,width,false,extra?.high,extra?.highU,extra?.z);
    if(!word.known && /^Z+$/.test(word.binary))return "Z";
    if(format==="bin" || !word.known)return "0b"+grouped(word.binary);
    if(format==="signed")return word.signed.startsWith("-")?"−"+word.signed.slice(1):"+"+word.signed;
    return format==="dec"?word.unsigned:word[format];
  }
  const bits = clampBits(width);
  const display = signalDisplay(value, unknown, bits);
  if (bits === 1) return display.binary;
  const known = display.tone !== "unknown";
  const observed = ((value >>> 0) & maskOf(bits)) >>> 0;
  switch (format) {
    case "ascii":
    case "base64":
    case "octal": {
      const word = decodeWord(observed, unknown, bits);
      return word.known ? word[format] : display.binary;
    }
    case "bin":
      return `0b${grouped(display.binary)}`;
    case "hex":
      return known ? `0x${observed.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), "0")}` : "0xX";
    case "signed": {
      if (!known) return "X";
      const negative = bits < 32 ? observed >= 2 ** (bits - 1) : (observed | 0) < 0;
      const signed = bits < 32 ? (negative ? observed - 2 ** bits : observed) : observed | 0;
      return signed < 0 ? `−${-signed}` : `+${signed}`;
    }
    default:
      return known ? String(observed) : "X";
  }
}

/**
 * The same value in every base, like a logic analyser's readout: `0b0110 · 0x6 · 6` (and the signed reading
 * when it differs). A 1-bit signal is just its bit. Partly unknown words show only the binary, where X is exact.
 */
export function valueBases(value: number, unknown: number, width: number, extra?:WordSignal): string[] {
  if(width>32 || extra?.z){
    const word=decodeWord(value,unknown,width,false,extra?.high,extra?.highU,extra?.z);
    const bin=formatProbe(value,unknown,width,"bin",extra);
    if(!word.known)return [bin];
    const out=[bin,word.hex,word.unsigned];
    if(word.signed.startsWith("-"))out.push("−"+word.signed.slice(1));
    return out;
  }
  const bits = clampBits(width);
  if (bits === 1) return [formatProbe(value, unknown, 1, "bin")];
  if (signalDisplay(value, unknown, bits).tone === "unknown") return [formatProbe(value, unknown, bits, "bin")];
  const out = [formatProbe(value, unknown, bits, "bin"), formatProbe(value, unknown, bits, "hex"), formatProbe(value, unknown, bits, "dec")];
  const signed = formatProbe(value, unknown, bits, "signed");
  if (signed.startsWith("−")) out.push(signed);
  return out;
}
