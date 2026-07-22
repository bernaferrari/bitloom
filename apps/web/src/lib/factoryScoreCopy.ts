/** Locale for factory score HUD label/blurb. */
import type { LocaleId } from "./i18n";
import type { FactoryScore } from "./foundryFloor";

const PT_LABEL: Record<string, string> = {
  Workbench: "Bancada",
  Foundry: "Fundição",
  "Pilot shop": "Oficina piloto",
  "Spaghetti lab": "Lab espaguete",
};

const PT_BLURB: Record<string, string> = {
  "Clear jobs. Fold what repeats. Beat your ghost.":
    "Conclua jobs. Dobre o que se repete. Bata seu fantasma (ghost).",
  "Modules ship between jobs. Spaghetti is a choice, not a fate.":
    "Módulos viajam entre jobs. Espaguete é escolha, não destino.",
  "You're folding under pressure. Keep the inventory warm.":
    "Você dobra sob pressão. Mantenha o inventário em fluxo.",
  "It works — until width and timing walls arrive. Fold early.":
    "Funciona — até os muros de largura e timing chegarem. Dobre cedo.",
};

export function localizeFactoryScore(score: FactoryScore, locale: LocaleId = "en"): FactoryScore {
  if (locale === "en") return score;
  return {
    ...score,
    label: PT_LABEL[score.label] ?? score.label,
    blurb: PT_BLURB[score.blurb] ?? score.blurb,
  };
}
