/** Locale for edge timing coach HUD. */
import type { LocaleId } from "./i18n";

export type TimingCoachLike = {
  level: string;
  code: string;
  blurb: string;
  chips: { id: string; label: string; ok: boolean }[];
};

const PT_BLURB: Record<string, string> = {
  "Timing needs measured D and Q signals.": "A temporização precisa de sinais D e Q medidos.",
  "Step Edge a few times on Living Device (toggle D between edges) to judge setup/hold.":
    "Dê alguns passos de borda no Dispositivo Vivo (e alterne D entre bordas) para julgar setup/hold.",
  "Need a rising edge sample on Living Device — press Edge (0→1) with D driven.":
    "Precisa de amostra de borda de subida no Dispositivo Vivo — pressione Borda (0→1) com D dirigido.",
  "Hold risk on Living Device: D moved while CLK still high after a rise. Keep D stable through the hold window.":
    "Risco de hold no Dispositivo Vivo: D mudou com CLK ainda alto após a subida. Mantenha D estável na janela de hold.",
  "Setup risk on Living Device: D changed immediately before a rising edge. Stabilize D, then Edge.":
    "Risco de setup no Dispositivo Vivo: D mudou imediatamente antes da borda de subida. Estabilize D, depois Borda.",
  "Clean edges on Living Device — Q follows D on rise. That's the capture window.":
    "Bordas limpas no Dispositivo Vivo — Q segue D na subida. Essa é a janela de captura.",
  "No setup/hold red flags on Living Device wave yet. Toggle D between edges, then Edge.":
    "Sem alertas de setup/hold na onda do Dispositivo Vivo ainda. Alterne D entre bordas, depois Borda.",
};

const PT_LABEL: Record<string, string> = {
  "D/Q unavailable": "D/Q indisponíveis",
  "need edges": "precisa bordas",
  "need ↑": "precisa ↑",
  "setup ok": "setup ok",
  "hold ok": "hold ok",
};

function localizeChipLabel(label: string, locale: LocaleId): string {
  if (locale === "en") return label;
  if (PT_LABEL[label]) return PT_LABEL[label];
  const setup = /^setup!(\d+)$/.exec(label);
  if (setup) return `setup!${setup[1]}`;
  const hold = /^hold!(\d+)$/.exec(label);
  if (hold) return `hold!${hold[1]}`;
  const cap = /^cap (\d+)$/.exec(label);
  if (cap) return `cap ${cap[1]}`;
  return label;
}

export function localizeTimingCoach<T extends TimingCoachLike>(
  coach: T,
  locale: LocaleId = "en",
): T {
  if (locale === "en") return coach;
  return {
    ...coach,
    blurb: PT_BLURB[coach.blurb] ?? coach.blurb,
    chips: coach.chips.map((c) => ({
      ...c,
      label: localizeChipLabel(c.label, locale),
    })),
  };
}
