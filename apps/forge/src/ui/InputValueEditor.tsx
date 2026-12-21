import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { mask } from "../model/library";
import { editor, engine } from "../state/editor";
import { setUserInput } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { decodeWord } from "../render/word";
import { inputFormats, parseWordDraft, type InputFormat, type NumericDraft } from "./inputValue";
import { inputValueCopy } from "./inputValueCopy";
import "./inputValueEditor.css";

/** Live stimulus changes use the existing simulation path, independently of document Undo. */
export function InputValueEditor({ id, bits }: { id: string; bits: number }) {
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const instances = useStore(editor, (state) => state.instanceTrail);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const max = mask(bits) >>> 0;
  const currentValue = () => (engine.getInput(id) & max) >>> 0;
  const value = currentValue();
  const [format, setFormat] = useState<InputFormat>("Auto");
  const formatted = (n: number, mode: InputFormat) => {
    const w = decodeWord(n, 0, bits);
    if (!w.known) return "";
    switch (mode) {
      case "ASCII":
        return w.ascii;
      case "Base64":
        return w.base64;
      case "Binary":
        return w.binary;
      case "Hex":
        return w.hex;
      case "Signed":
        return w.signed;
      default:
        return w.unsigned;
    }
  };
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<Extract<NumericDraft, { ok: false }>["reason"] | null>(null);
  const dirty = useRef(false);
  const fieldId = useId(),
    hintId = useId(),
    errorId = useId();
  const text = (
    key: Parameters<typeof inputValueCopy>[1],
    vars?: Record<string, string | number>,
  ) => inputValueCopy(locale, key, vars);
  const canEdit = () => {
    const latest = editor.get();
    return (
      latest.project === project &&
      latest.active === active &&
      latest.instanceTrail === instances &&
      !engine.inputIsDriven(id)
    );
  };
  const displayed = format === "Auto" ? String(value) : formatted(value, format);
  useEffect(() => {
    if (!dirty.current) setDraft(displayed);
  }, [displayed]);
  const restore = () => {
    dirty.current = false;
    setDraft(formatted(currentValue(), format));
    setError(null);
  };
  const apply = () => {
    if (!dirty.current) return;
    if (!canEdit()) return;
    const result = parseWordDraft(draft, bits, format);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    dirty.current = false;
    if (result.value !== currentValue()) setUserInput(id, result.value);
    setDraft(formatted(result.value, format));
    setError(null);
  };
  const flip = (bit: number) => {
    if (!canEdit()) return;
    setUserInput(id, (currentValue() ^ (1 << bit)) >>> 0);
    restore();
  };
  return (
    <section className="insp-section cs-input-editor" aria-label={text("title")}>
      {bits === 1 ? (
        <>
          <span className="label">{text("title")}</span>
          <button
            type="button"
            className="cs-input-toggle"
            data-high={value === 1}
            aria-label={`${text("setTo", { value: value ? 0 : 1 })} · ${text("bit", { n: 0 })}`}
            aria-pressed={value === 1}
            onClick={() => flip(0)}
          >
            <strong>{value & 1}</strong>
            <span>{text("setTo", { value: value ? 0 : 1 })}</span>
          </button>
        </>
      ) : (
        <>
          <div className="cs-input-label">
            <label htmlFor={fieldId}>{text("value")}</label>
            <small>{text("range", { bits, max })}</small>
          </div>
          <label className="cs-input-label">
            Input format
            <select
              value={format}
              onChange={(event) => {
                const next = event.target.value as InputFormat;
                dirty.current = false;
                setError(null);
                setFormat(next);
                setDraft(formatted(currentValue(), next));
              }}
            >
              {inputFormats.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <form
            className="cs-input-value-form"
            onSubmit={(event) => {
              event.preventDefault();
              apply();
            }}
          >
            <input
              id={fieldId}
              className="field"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={draft}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${hintId}${error ? ` ${errorId}` : ""}`}
              onChange={(event) => {
                dirty.current = true;
                setDraft(event.target.value);
                setError(null);
              }}
              onBlur={apply}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                if (event.key === "Escape") {
                  event.preventDefault();
                  restore();
                }
                if (event.key === "Enter") {
                  event.preventDefault();
                  apply();
                }
              }}
            />
            <button className="btn" type="submit" disabled={!dirty.current}>
              {text("apply")}
            </button>
          </form>
          <p className="cs-input-hint" id={hintId}>
            {format === "Auto"
              ? text("formats")
              : format === "ASCII"
                ? "Up to " +
                  Math.ceil(bits / 8) +
                  " bytes, high byte first. Use " +
                  "\\x00" +
                  " for NUL."
                : format === "Base64"
                  ? "Encode up to " + Math.ceil(bits / 8) + " bytes, high byte first."
                  : format === "Signed"
                    ? "Two’s complement, " +
                      -(2 ** (bits - 1)) +
                      " to " +
                      (2 ** (bits - 1) - 1) +
                      "."
                    : format === "Binary"
                      ? "Enter bits, most significant first."
                      : "Enter hexadecimal digits."}
          </p>
          {error && (
            <p className="cs-input-error" id={errorId} role="alert">
              {format === "Auto"
                ? text(error === "range" ? "invalidRange" : "syntax", { min: 0, max })
                : error === "range"
                  ? "Value does not fit in " + bits + " bits."
                  : "Invalid " + format + " input."}
            </p>
          )}
          <details className="cs-input-bits">
            <summary>{text("individual")}</summary>
            <p className="cs-input-hint">{text("bitOrder")}</p>
            <div className="cs-input-bit-grid">
              {Array.from({ length: bits }, (_, index) => bits - 1 - index).map((bit) => (
                <button
                  type="button"
                  key={bit}
                  data-high={!!((value >>> bit) & 1)}
                  aria-label={text("bit", { n: bit })}
                  aria-pressed={!!((value >>> bit) & 1)}
                  onClick={() => flip(bit)}
                >
                  <small>{bit}</small>
                  <strong aria-hidden="true">{(value >>> bit) & 1}</strong>
                </button>
              ))}
            </div>
          </details>
        </>
      )}
    </section>
  );
}
