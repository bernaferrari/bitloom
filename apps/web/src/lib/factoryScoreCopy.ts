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
  "Clear jobs. Make Chip what repeats. Beat your ghost on Living Device.":
    "Conclua jobs. Faça Make Chip do que se repete. Bata seu fantasma (ghost) no Dispositivo Vivo.",
  "Chips ship between jobs. Spaghetti is a choice, not a fate on Living Device.":
    "Chips viajam entre jobs. Espaguete é escolha, não destino no Dispositivo Vivo.",
  "You're sealing under pressure. Keep the chip inventory warm on Living Device.":
    "Você sela sob pressão. Mantenha o inventário de chips em fluxo no Dispositivo Vivo.",
  "It works — until width and timing walls arrive. Make Chip early on Living Device.":
    "Funciona — até os muros de largura e timing chegarem. Faça Make Chip cedo no Dispositivo Vivo.",
  "Clear jobs. Make Chip what repeats. Beat your ghost.":
    "Conclua jobs. Faça Make Chip do que se repete. Bata seu fantasma (ghost) no Dispositivo Vivo.",
  "Chips ship between jobs. Spaghetti is a choice, not a fate.":
    "Chips viajam entre jobs. Espaguete é escolha, não destino no Dispositivo Vivo.",
  "You're sealing under pressure. Keep the chip inventory warm.":
    "Você sela sob pressão. Mantenha o inventário de chips em fluxo no Dispositivo Vivo.",
  "It works — until width and timing walls arrive. Make Chip early.":
    "Funciona — até os muros de largura e timing chegarem. Faça Make Chip cedo no Dispositivo Vivo.",
  "Chips ship between jobs. Demand Dial can climb because inventory has width on Living Device.":
    "Chips viajam entre jobs. O seletor de demanda sobe porque o inventário tem largura no Dispositivo Vivo.",
  "You're sealing under pressure. Stamp copies so higher demand tiers can flow.":
    "Você sela sob pressão. Carimbe cópias para níveis altos de demanda fluírem no Dispositivo Vivo.",
};

export function localizeFactoryScore(score: FactoryScore, locale: LocaleId = "en"): FactoryScore {
  if (locale === "en") return score;
  return {
    ...score,
    label: PT_LABEL[score.label] ?? score.label,
    blurb: PT_BLURB[score.blurb] ?? score.blurb,
  };
}
