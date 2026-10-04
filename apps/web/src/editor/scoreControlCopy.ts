import type { LocaleId } from "../lib/i18n";

const COPY = {
  en: {
    pause: "Pause score",
    resume: "Resume score",
    assertReset: "Assert reset",
    releaseReset: "Release reset",
    hint: "Reset applies on the next rising clock edge, even while paused.",
    missing: "Add inputs labeled EN and RESET to control the score.",
  },
  "pt-BR": {
    pause: "Pausar pontuação",
    resume: "Retomar pontuação",
    assertReset: "Ativar reset",
    releaseReset: "Desativar reset",
    hint: "O reset vale na próxima borda de subida do clock, mesmo em pausa.",
    missing: "Adicione entradas chamadas EN e RESET para controlar a pontuação.",
  },
};

/** Editor-only control labels stay with their surface instead of the startup dictionary. */
export function scoreControlCopy(locale: LocaleId) {
  return COPY[locale];
}
