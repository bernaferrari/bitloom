/** Locale for foundry ghost-delta clear feedback. */
import type { LocaleId } from "./i18n";
import type { CostSnap, GhostBest } from "./foundryFloor";
import { costScore, isBetterCost } from "./foundryFloor";

export function localizeGhostDelta(
  ghost: GhostBest | undefined,
  cost: CostSnap,
  locale: LocaleId = "en",
): { beat: boolean; text: string } | null {
  if (!ghost) {
    return {
      beat: true,
      text:
        locale === "pt-BR" ? "Primeira limpeza — ghost gravado" : "First clear — ghost recorded",
    };
  }
  if (isBetterCost(cost, ghost)) {
    const en = `New ghost · ${cost.gates}g/${cost.wires}n/τ${cost.delay} (was ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay})`;
    const pt = `Novo ghost · ${cost.gates}g/${cost.wires}n/τ${cost.delay} (era ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay})`;
    return { beat: true, text: locale === "pt-BR" ? pt : en };
  }
  if (costScore(cost) === costScore(ghost)) {
    const en = `Matched ghost · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay}`;
    const pt = `Ghost empatado · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay}`;
    return { beat: false, text: locale === "pt-BR" ? pt : en };
  }
  const en = `Ghost leads · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay} — you: ${cost.gates}g/${cost.wires}n/τ${cost.delay}`;
  const pt = `Ghost na frente · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay} — você: ${cost.gates}g/${cost.wires}n/τ${cost.delay}`;
  return { beat: false, text: locale === "pt-BR" ? pt : en };
}
