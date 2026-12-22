import { useEffect, useId, useRef, useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { parseNumericDraft, type NumericDraft } from "./inputValue";
import { inputValueCopy } from "./inputValueCopy";
import { bitWidthSentence, inspectorText } from "./inspectorCopy";
import "./inputValueEditor.css";

/** Shape-changing settings commit complete drafts, so intermediate digits cannot prune wires. */
export function IntegerSetting({ label, value, min, max, onCommit }: { label: string; value: number; min: number; max: number; onCommit: (value: number) => void }) {
  const locale = useStore(editor, (state) => state.locale);
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<Extract<NumericDraft, { ok: false }>["reason"] | null>(null);
  const dirty = useRef(false);
  const fieldId = useId(), errorId = useId();
  useEffect(() => { if (!dirty.current) setDraft(String(value)); }, [value]);
  const commitValue = (next: number) => {
    dirty.current = false;
    setDraft(String(next)); setError(null);
    if (next !== value) onCommit(next);
  };
  const apply = () => {
    if (!dirty.current) return;
    const result = parseNumericDraft(draft, min, max);
    if (result.ok) commitValue(result.value); else setError(result.reason);
  };
  const parsed = parseNumericDraft(draft, min, max);
  const stepBase = dirty.current && parsed.ok ? parsed.value : value;
  const step = (direction: number) => {
    if (dirty.current && !parsed.ok) { setError(parsed.reason); return; }
    commitValue(Math.max(min, Math.min(max, stepBase + direction)));
  };
  const text = (key: Parameters<typeof inputValueCopy>[1]) => inputValueCopy(locale, key, { min, max });
  return <div className="row cs-integer-setting">
    <label htmlFor={fieldId}>{label}</label>
    <div className="stepper">
      <button type="button" aria-label={`${label} −`} disabled={stepBase <= min} onPointerDown={(event) => event.preventDefault()} onClick={() => step(-1)}>−</button>
      <input id={fieldId} inputMode="numeric" value={draft} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} title={text("editing")} onChange={(event) => { dirty.current = true; setDraft(event.target.value); setError(null); }} onBlur={apply} onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") { event.preventDefault(); apply(); }
        if (event.key === "Escape") { event.preventDefault(); dirty.current = false; setDraft(String(value)); setError(null); }
      }} />
      <button type="button" aria-label={`${label} +`} disabled={stepBase >= max} onPointerDown={(event) => event.preventDefault()} onClick={() => step(1)}>+</button>
    </div>
    {error && <p className="cs-input-error" id={errorId} role="alert">{text(error === "range" ? "invalidRange" : "syntax")}</p>}
  </div>;
}

const WIDTH_PRESETS = [1, 4, 8, 16, 32, 64];

/** Bit width as one obvious control: common widths in one tap, "Custom" for the rest, and a plain sentence. */
export function BitWidthSetting({ value, min, max, note, onCommit }: { value: number; min: number; max: number; note?: string; onCommit: (value: number) => void }) {
  const locale = useStore(editor, (state) => state.locale);
  const presets = WIDTH_PRESETS.filter((n) => n >= min && n <= max);
  const [custom, setCustom] = useState(!presets.includes(value));
  const showCustom = custom || !presets.includes(value);
  const labelId = useId();
  const label = inspectorText(locale, "bits");
  return <div className="cs-bit-width" role="group" aria-labelledby={labelId}>
    <span id={labelId} className="cs-bit-width-label">{label}</span>
    <div className="cs-bit-width-seg">
      {presets.map((n) => <button key={n} type="button" aria-label={`${label}: ${n}`} aria-pressed={!showCustom && value === n} onClick={() => { setCustom(false); if (n !== value) onCommit(n); }}>{n}</button>)}
      <button type="button" aria-pressed={showCustom} onClick={() => setCustom(true)}>{inspectorText(locale, "custom")}</button>
    </div>
    {showCustom && <IntegerSetting label={label} value={value} min={min} max={max} onCommit={onCommit} />}
    <p className="cs-bit-width-sentence">{bitWidthSentence(locale, value)}{note ? ` ${note}` : ""}</p>
  </div>;
}
