import type { Locale } from "../i18n";

const en = {
  label: "Timeline: signals over time",
  hint: "Click to place cursor A · ⇧-click for B",
  snap: "Snap to edges",
  clear: "Clear cursors",
  steps: "{n} steps",
  step: "1 step",
  at: "at step {n}",
  live: "now",
  keys: "← → move cursor A · ⇧ moves B · Esc clears",
} as const;

export type TimelineKey = keyof typeof en;

const pt: Record<TimelineKey, string> = {
  label: "Linha do tempo: sinais ao longo do tempo",
  hint: "Clique para pôr o cursor A · ⇧-clique para o B",
  snap: "Prender às bordas",
  clear: "Limpar cursores",
  steps: "{n} passos",
  step: "1 passo",
  at: "no passo {n}",
  live: "agora",
  keys: "← → movem o cursor A · ⇧ move o B · Esc limpa",
};

const COPY: Record<Locale, Record<TimelineKey, string>> = { en, pt, fr: en, hi: en, "zh-TW": en, "zh-CN": en };

export function timelineText(locale: Locale, key: TimelineKey, vars: Record<string, string | number> = {}) {
  const text: string = COPY[locale]?.[key] ?? en[key];
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}

/** "Δ 1 step" / "Δ 6 steps". */
export const stepCount = (locale: Locale, n: number) => (Math.abs(n) === 1 ? timelineText(locale, "step") : timelineText(locale, "steps", { n: Math.abs(n) }));
