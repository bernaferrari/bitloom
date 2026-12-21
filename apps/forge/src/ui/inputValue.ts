export type NumericDraft = { ok: true; value: number } | { ok: false; reason: "syntax" | "range" };

/** Parse the whole draft. Never turn a typo or an overflowing word into a different value. */
export function parseNumericDraft(text: string, min: number, max: number): NumericDraft {
  const draft = text.trim();
  if (!/^(?:[0-9]+(?:_[0-9]+)*|0x[\da-f]+(?:_[\da-f]+)*|0b[01]+(?:_[01]+)*)$/i.test(draft))
    return { ok: false, reason: "syntax" };
  const value = Number(draft.replaceAll("_", ""));
  if (!Number.isSafeInteger(value) || value < min || value > max)
    return { ok: false, reason: "range" };
  return { ok: true, value };
}

export const inputFormats = ["Auto", "Binary", "Hex", "Signed", "ASCII", "Base64"] as const;
export type InputFormat = (typeof inputFormats)[number];

export function parseWordDraft(text: string, bits: number, format: InputFormat): NumericDraft {
  const max = 2 ** bits - 1;
  const syntax = { ok: false, reason: "syntax" } as const;
  const range = { ok: false, reason: "range" } as const;
  const raw = text.trim();
  if (format === "Auto") return parseNumericDraft(text, 0, max);
  if (format === "Binary" || format === "Hex") {
    const prefix = format === "Binary" ? "0b" : "0x";
    const digits = (raw.toLowerCase().startsWith(prefix) ? raw.slice(2) : raw).replace(
      /(?<=[\da-f]) +(?=[\da-f])/gi,
      "_",
    );
    return parseNumericDraft(prefix + digits, 0, max);
  }
  if (format === "Signed") {
    if (!/^[+-]?\d+$/.test(raw)) return syntax;
    const n = Number(raw);
    if (n < -(2 ** (bits - 1)) || n >= 2 ** (bits - 1)) return range;
    return { ok: true, value: (n & max) >>> 0 };
  }
  let bytes: string;
  if (format === "Base64") {
    if (!raw || !/^[a-z0-9+/]+={0,2}$/i.test(raw)) return syntax;
    if (raw.length > 8) return range;
    try {
      bytes = atob(raw);
      if (btoa(bytes).replace(/=+$/, "") !== raw.replace(/=+$/, "")) return syntax;
    } catch {
      return syntax;
    }
  } else {
    if (!text || !/^(?:[\x20-\x5b\x5d-\x7e]|\\(?:\\|x[\da-fA-F]{2}))+$/.test(text)) return syntax;
    bytes = text.replace(/\\(\\|x[\da-fA-F]{2})/g, (_, s: string) =>
      s === "\\" ? "\\" : String.fromCharCode(parseInt(s.slice(1), 16)),
    );
  }
  if (bytes.length > Math.ceil(bits / 8)) return range;
  let value = 0;
  for (const ch of bytes) value = value * 256 + ch.charCodeAt(0);
  return value > max ? range : { ok: true, value };
}
