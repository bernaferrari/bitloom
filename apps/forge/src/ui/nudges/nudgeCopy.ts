import { tx, type Locale, type Text } from "../../i18n";

/** Copy for the quiet, once-only hints. English and Portuguese written; other languages show English for now. */
const COPY = {
  makeChip: { en: "Make it a chip", pt: "Transforme em chip", fr: "Make it a chip", hi: "Make it a chip", "zh-TW": "Make it a chip", "zh-CN": "Make it a chip" },
  makeChipTip: { en: "These gates work together. Pack them into one reusable part.", pt: "Estas portas trabalham juntas. Empacote-as numa peça reusável.", fr: "These gates work together. Pack them into one reusable part.", hi: "These gates work together. Pack them into one reusable part.", "zh-TW": "These gates work together. Pack them into one reusable part.", "zh-CN": "These gates work together. Pack them into one reusable part." },
  repeat: { en: "Placing the same chip again? Repeat ×N makes the copies in one step{chain}.", pt: "Colocando o mesmo chip de novo? Repetir ×N faz as cópias de uma vez{chain}.", fr: "Placing the same chip again? Repeat ×N makes the copies in one step{chain}.", hi: "Placing the same chip again? Repeat ×N makes the copies in one step{chain}.", "zh-TW": "Placing the same chip again? Repeat ×N makes the copies in one step{chain}.", "zh-CN": "Placing the same chip again? Repeat ×N makes the copies in one step{chain}." },
  repeatChain: { en: " and chains {from} → {to}", pt: " e encadeia {from} → {to}", fr: " and chains {from} → {to}", hi: " and chains {from} → {to}", "zh-TW": " and chains {from} → {to}", "zh-CN": " and chains {from} → {to}" },
  showMe: { en: "Show me", pt: "Mostrar", fr: "Show me", hi: "Show me", "zh-TW": "Show me", "zh-CN": "Show me" },
  dismiss: { en: "Dismiss", pt: "Dispensar", fr: "Dismiss", hi: "Dismiss", "zh-TW": "Dismiss", "zh-CN": "Dismiss" },
  label: { en: "Tip", pt: "Dica", fr: "Tip", hi: "Tip", "zh-TW": "Tip", "zh-CN": "Tip" },
} satisfies Record<string, Text>;

export function nudgeText(locale: Locale, key: keyof typeof COPY, vars: Record<string, string | number> = {}) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}
