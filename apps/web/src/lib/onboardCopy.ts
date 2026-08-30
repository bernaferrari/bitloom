/** Locale overlays for first-hour onboarding checklist. */
import type { LocaleId } from "./i18n";
import type { OnboardStepId } from "./onboardingChecklist";
import { teachingCopy } from "./presentationCopy";

const PT: Record<OnboardStepId, { title: string; blurb: string }> = {
  open_quest: {
    title: "Abrir Missão",
    blurb:
      "Lei: o trilho da Missão guarda o passo MIT — briefing, Prever, Testar. O Dispositivo Vivo espelha as lâmpadas.",
  },
  predict: {
    title: "Preveja primeiro",
    blurb:
      "Lei: trave Y antes da simulação — trave-e-verifique estilo MIT. O Dispositivo Vivo espelha o resultado.",
  },
  place_or_seed: {
    title: "Monte a ponte",
    blurb:
      "Lei: use a placa inicial ou coloque peças pela paleta — ligue até as lâmpadas do Dispositivo Vivo poderem acender.",
  },
  test_structure: {
    title: "Testar estrutura",
    blurb:
      "Lei: a tabela verdade deve valer dentro do orçamento. Confira as lâmpadas no Dispositivo Vivo.",
  },
  next_mission: {
    title: "Avançar",
    blurb:
      "Lei: Conclua este passo e pegue a próxima cápsula — o Dispositivo Vivo mantém a física honesta.",
  },
};

export function onboardStepCopy(
  id: OnboardStepId,
  locale: LocaleId,
  base: { title: string; blurb: string },
): { title: string; blurb: string } {
  const copy = locale === "pt-BR" ? (PT[id] ?? base) : base;
  return { title: teachingCopy(copy.title), blurb: teachingCopy(copy.blurb) };
}

export function onboardStepCoverageIds(): string[] {
  return Object.keys(PT);
}
