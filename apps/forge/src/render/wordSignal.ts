import { decodeWord } from "./word";

export type WordSignal = { v: number; u: number; high?: number; highU?: number; z?: number };
export function wordText(s: WordSignal, width: number, format = "hex") {
  const decoded = decodeWord(s.v, s.u, width, false, s.high, s.highU, s.z);
  if (!decoded.known) return /^Z+$/.test(decoded.binary) ? "Z" : decoded.binary;
  switch (format) {
    case "bin":
    case "binary":
      return decoded.binary;
    case "dec":
    case "decimal":
      return decoded.unsigned;
    case "signed":
    case "octal":
    case "ascii":
    case "base64":
      return decoded[format];
    default:
      return decoded.hex;
  }
}
