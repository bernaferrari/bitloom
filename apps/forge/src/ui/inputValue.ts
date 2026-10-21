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
