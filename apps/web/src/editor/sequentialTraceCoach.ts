import type { LocaleId } from "../lib/i18n";

// These instructions belong to the editor, so keep them out of the eager Home dictionary.
const SCORE_TRACE_COPY = {
  counter: {
    en: "Wire your counter, then step the clock. Rising edges (↑) advance 0–15 and wrap to 0; falling edges (↓) hold the count.",
    "pt-BR":
      "Ligue seu contador e avance o clock. As bordas de subida (↑) avançam de 0 a 15 e voltam a 0; as bordas de descida (↓) mantêm a contagem.",
  },
  display: {
    en: "Wire Count to Q0–Q3, then step the clock. The hex display should advance 0–F and wrap to 0 on rising edges (↑); falling edges (↓) hold it.",
    "pt-BR":
      "Ligue Count a Q0–Q3 e avance o clock. O display hexadecimal deve avançar de 0 a F e voltar a 0 nas bordas de subida (↑); as bordas de descida (↓) mantêm o valor.",
  },
  controls: {
    en: "Resume score, then step the clock. Pause holds the count; RESET clears it on the next rising edge (↑), even while paused. Resuming with CLK high must hold the count until a new rising edge.",
    "pt-BR":
      "Retome a pontuação e avance o clock. A pausa mantém a contagem; RESET zera na próxima borda de subida (↑), mesmo em pausa. Retomar com CLK alto deve manter a contagem até uma nova borda de subida.",
  },
};

export type SequentialTraceCoach = {
  blurb: string;
  chips: Array<{ id: string; label: string; ok: boolean }>;
};

/** Counter traces teach the stage's behavior, never infer D/Q timing evidence. */
export function sequentialTraceCoach(
  missionId: string | null | undefined,
  timing: SequentialTraceCoach | null,
  locale: LocaleId,
): SequentialTraceCoach | null {
  switch (missionId) {
    case "sf.counter4":
      return { blurb: SCORE_TRACE_COPY.counter[locale], chips: [] };
    case "sf.counter-display":
      return { blurb: SCORE_TRACE_COPY.display[locale], chips: [] };
    case "sf.score-controls":
      return { blurb: SCORE_TRACE_COPY.controls[locale], chips: [] };
    default:
      return timing;
  }
}
