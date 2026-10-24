import type { Locale } from "../../i18n";

/** Copy for score histograms, Try again, locked puzzle links and achievements. English and Portuguese written; the others show English for now. */
type Translations = readonly [string, string, string, string, string, string];
const en6 = (en: string, pt: string): Translations => [en, pt, en, en, en, en];

const copy = {
  gates: en6("Gates", "Portas"),
  delay: en6("Delay", "Atraso"),
  product: en6("Gates × delay", "Portas × atraso"),
  scored: en6("Scored", "Pontua"),
  typical: en6("Typical solutions", "Soluções típicas"),
  typicalTip: en6(
    "{n} solutions built from our design and the common variations of it (a spare gate, a doubled inverter, a copied gate), each measured like yours. Not real players.",
    "{n} soluções feitas a partir do nosso projeto e das variações comuns dele (uma porta sobrando, um inversor duplo, uma porta copiada), cada uma medida como a sua. Não são jogadores reais.",
  ),
  players: en6("{n} players", "{n} jogadores"),
  betterThan: en6("Better than {p}%", "Melhor que {p}%"),
  fewerGates: en6("Fewer gates than {p}%", "Menos portas que {p}%"),
  fasterThan: en6("Faster than {p}%", "Mais rápido que {p}%"),
  atFront: en6("Level with the best", "Empatado com os melhores"),
  you: en6("You", "Você"),
  ourBestIs: en6("Our best: {value}.", "Nosso melhor: {value}."),
  newBest: en6("New best. You were at {value}.", "Novo recorde. Você estava em {value}."),
  tryAgain: en6("Try again", "Tentar de novo"),
  tryAgainTip: en6("Keep your board and look for a better score", "Mantenha sua placa e busque uma pontuação melhor"),
  improving: en6("Your board is kept. Best so far: {value}.", "Sua placa foi mantida. Melhor até agora: {value}."),
  improvingTarget: en6("Our best: {value}.", "Nosso melhor: {value}."),
  showResult: en6("Back to result", "Voltar ao resultado"),
  lockedTitle: en6("{name} is still locked", "{name} ainda está bloqueado"),
  lockedBody: en6("Finish what comes before it on the map, then the link opens it.", "Termine o que vem antes no mapa e o link abre o desafio."),
  achievements: en6("Achievements", "Conquistas"),
  achievementsSub: en6("Small things worth doing. Each one is something you really built.", "Pequenas metas que valem a pena. Cada uma é algo que você realmente construiu."),
  unlocked: en6("Achievement · {title}", "Conquista · {title}"),
  unlockedOn: en6("Unlocked {date}", "Desbloqueada em {date}"),
  notYet: en6("Not yet", "Ainda não"),
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export type ScoreKey = keyof typeof copy;

export function scoreText(locale: Locale, key: ScoreKey, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

export const SCORE_COPY_KEYS = Object.keys(copy) as ScoreKey[];
