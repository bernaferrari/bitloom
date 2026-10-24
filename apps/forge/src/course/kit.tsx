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

const KIT = {
  round: T("Round {n} of {m}", "Rodada {n} de {m}", "Manche {n} sur {m}", "राउंड {n} / {m}", "第 {n} 回合，共 {m} 回合", "第 {n} 轮，共 {m} 轮"),
  allRounds: T("All {m} rounds done", "As {m} rodadas feitas", "Les {m} manches faites", "सारे {m} राउंड पूरे", "{m} 個回合全部完成", "{m} 轮全部完成"),
};

/** "2/3" → rounds done and total, so every multi-round widget reads the same way. */
export function parseRounds(sub: unknown): { done: number; of: number } | null {
  if (typeof sub !== "string") return null;
  const m = sub.match(/^(\d+)\/(\d+)$/);
  if (!m) return null;
  const of = Number(m[2]);
  return of > 1 ? { done: Math.min(Number(m[1]), of), of } : null;
}

function Rounds({ done, of }: { done: number; of: number }) {
  const t = useTx();
  const label = (done >= of ? t(KIT.allRounds) : t(KIT.round).replace("{n}", String(done + 1))).replace("{m}", String(of));
  return (
    <div className="cs-rounds">
      <span className="cs-rounds-pips" aria-hidden>
        {Array.from({ length: of }, (_, i) => (
          <i key={i} className={i < done ? "cs-pip-done" : i === done ? "cs-pip-now" : undefined} />
        ))}
      </span>
      <span>{label}</span>
    </div>
  );
}

/**
 * The one-line challenge at the top of every widget. `how` says what to touch, in a few plain words
 * ("Tap a bit to flip it"), so nobody has to guess which parts of a widget are buttons.
 */
export function Goal({ text, done, sub, how }: { text: Text; done: boolean; sub?: ReactNode; how?: Text }) {
  const t = useTx();
  const rounds = parseRounds(sub);
  return (
    <div className={`goal${done ? " done" : ""}`}>
      <span className="goal-icon" aria-hidden>
        {done ? <I.check size={14} /> : <i />}
      </span>
      <div className="cs-goal-body">
        <b>{t(text)}</b>
        {how && !done && (
          <div className="cs-goal-how">
            <I.hand size={14} />
            {t(how)}
          </div>
        )}
        {rounds ? <Rounds {...rounds} /> : sub && <div className="goal-sub">{sub}</div>}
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
export function T(en: string, pt: string, fr?: string, hi?: string, zhTW?: string, zhCN?: string): Text {
  return {
    en,
    pt,
    ...(fr ? { fr } : {}),
    ...(hi ? { hi } : {}),
    ...(zhTW ? { "zh-TW": zhTW } : {}),
    ...(zhCN ? { "zh-CN": zhCN } : {}),
  };
}
