import { useEffect, useRef, type ReactNode } from "react";
import { tx, type Text } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { sfx } from "../ui/sound";
import { I } from "../ui/icons";

export interface WidgetProps {
  /** Call once the learner completes the challenge. */
  onSolve: () => void;
  solved: boolean;
}

export function useTx() {
  const locale = useStore(editor, (s) => s.locale);
  return (t: Text) => tx(t, locale);
}

/** The one-line challenge at the top of every widget. */
export function Goal({ text, done, sub }: { text: Text; done: boolean; sub?: ReactNode }) {
  const t = useTx();
  return (
    <div className={`goal${done ? " done" : ""}`}>
      <span className="goal-icon" aria-hidden>
        {done ? <I.check size={14} /> : <i />}
      </span>
      <div>
        <b>{t(text)}</b>
        {sub && <div className="goal-sub">{sub}</div>}
      </div>
    </div>
  );
}

/** Fires onSolve exactly once when `condition` first becomes true. */
export function useSolveWhen(condition: boolean, onSolve: () => void, solved: boolean) {
  const fired = useRef(solved);
  useEffect(() => {
    if (condition && !fired.current) {
      fired.current = true;
      sfx("success");
      onSolve();
    }
  }, [condition, onSolve]);
}

export function Bit({ v, onClick, label, size = "md", tone }: { v: number; onClick?: () => void; label?: ReactNode; size?: "sm" | "md" | "lg"; tone?: "err" | "ok" | "hint" }) {
  return (
    <button className={`kbit ${size}${v ? " on" : ""}${tone ? ` ${tone}` : ""}`} onClick={onClick} disabled={!onClick}>
      <span>{v}</span>
      {label !== undefined && <small>{label}</small>}
    </button>
  );
}

export function Slider({ value, min, max, step = 1, onChange, label, format }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: ReactNode; format?: (v: number) => string }) {
  return (
    <label className="kslider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} onKeyDown={(e) => e.stopPropagation()} />
      <b>{format ? format(value) : value}</b>
    </label>
  );
}

/** Inline text: en, pt, then optional fr, hi, zh-TW and zh-CN (positional, so older callers keep working). */
export const T = (en: string, pt: string, fr?: string, hi?: string, zhTW?: string, zhCN?: string): Text => ({
  en,
  pt,
  ...(fr ? { fr } : {}),
  ...(hi ? { hi } : {}),
  ...(zhTW ? { "zh-TW": zhTW } : {}),
  ...(zhCN ? { "zh-CN": zhCN } : {}),
});
