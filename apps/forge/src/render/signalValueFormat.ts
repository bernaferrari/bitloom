import { decodeWord } from "./word";
import { signalDisplay } from "./signalPresentation";

export type SignalValueFormat =
  | "auto"
  | "binary"
  | "hex"
  | "decimal"
  | "signed"
  | "octal"
  | "ascii"
  | "base64";

/** Preserve every unknown position. Numeric bases cannot express a partly known bit. */
export function signalValueText(
  value: number,
  unknown: number,
  width: number,
  format: SignalValueFormat,
): string {
  const bits = Math.max(1, Math.min(32, Math.trunc(width) || 1));
  const display = signalDisplay(value, unknown, bits);
  if (bits === 1) return display.binary;
  if (display.tone === "unknown" || format === "binary")
    return display.binary.replace(/(?=(?:.{4})+$)(?!^)/g, " ");
  if (format === "auto") return display.text;
  if (format !== "decimal" && format !== "hex") {
    const word = decodeWord(value, unknown, bits);
    return word.known ? word[format] : display.binary;
  }
  const mask = bits === 32 ? 0xffffffff : 2 ** bits - 1;
  const observed = ((value >>> 0) & mask) >>> 0;
  return format === "decimal"
    ? String(observed)
    : `0x${observed
        .toString(16)
        .toUpperCase()
        .padStart(Math.ceil(bits / 4), "0")}`;
}
