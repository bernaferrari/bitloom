import { useEffect, useId, useRef, useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { parseNumericDraft, type NumericDraft } from "./inputValue";
import { inputValueCopy } from "./inputValueCopy";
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
  const text = (key: Parameters<typeof inputValueCopy>[1]) => inputValueCopy(locale, key, { min, max });
  return <div className="row cs-integer-setting">
    <label htmlFor={fieldId}>{label}</label>
    <div className="stepper">
      <button type="button" aria-label={`${label} −`} disabled={value <= min} onClick={() => commitValue(Math.max(min, value - 1))}>−</button>
      <input id={fieldId} inputMode="numeric" value={draft} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} title={text("editing")} onChange={(event) => { dirty.current = true; setDraft(event.target.value); setError(null); }} onBlur={apply} onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") { event.preventDefault(); apply(); }
        if (event.key === "Escape") { event.preventDefault(); dirty.current = false; setDraft(String(value)); setError(null); }
      }} />
      <button type="button" aria-label={`${label} +`} disabled={value >= max} onClick={() => commitValue(Math.min(max, value + 1))}>+</button>
    </div>
    {error && <p className="cs-input-error" id={errorId} role="alert">{text(error === "range" ? "invalidRange" : "syntax")}</p>}
  </div>;
}
