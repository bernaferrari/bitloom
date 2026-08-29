/** Display-time locale for JsEngine.explain English summaries. */
import type { LocaleId } from "./i18n";

/**
 * Engine summaries stay English (stable contracts). UI maps pedagogy phrases for pt-BR
 * after humanizeExplainText rewrites node ids.
 *
 * Prefer phrase-level replacements over bare word swaps (`is`/`from`) that mangle prose.
 */
export function explainSummaryCopy(summary: string, locale: LocaleId): string {
  if (!summary) return summary;
  let s = summary;
  if (locale === "pt-BR") {
    const pairs: [RegExp, string][] = [
      // Long / specific phrases first
      [
        /\bwith no recorded drivers — floating or not yet settled\./gi,
        "sem drivers registrados — flutuante ou ainda não estabilizado.",
      ],
      [/\bbut no gate output maps to this net\./gi, "mas nenhuma saída de porta mapeia neste net."],
      [
        /\b\(undriven\/high-Z\)\. Check wires into this net\./gi,
        "(sem drive/high-Z). Confira fios neste net.",
      ],
      [
        /\b\(sampled on clock edge; holds between edges\)\./gi,
        "(amostrado na borda do clock; segura entre bordas).",
      ],
      [/\bStrong-1 driver\(s\):/gi, "Driver(s) forte(s) em 1:"],
      [/\bDriver\(s\) holding low:/gi, "Driver(s) segurando em baixo:"],
      [/\bafter resolution among\b/gi, "após resolução entre"],
      [/\b\(contention or unknown\)\./gi, "(contenda ou desconhecido)."],
      [
        /\bis X — contention: strong-1 \(([^)]*)\) fights strong-0 \(([^)]*)\)\. Remove or isolate one driver; two gates may not legally fight on one net\./gi,
        "está X — contenda: forte-1 ($1) luta com forte-0 ($2). Remova ou isole um driver; duas portas não podem lutar no mesmo net.",
      ],
      [/\bDrivers:/gi, "Drivers:"],
      [/\bdriver\(s\):/gi, "driver(s):"],
      [/\bEquality: Y=1 iff inputs match\./gi, "Igualdade: Y=1 sse as entradas coincidem."],
      [/\bParity: Y=1 iff inputs differ\./gi, "Paridade: Y=1 sse as entradas diferem."],
      [/\bAND needs all inputs 1 to rise\./gi, "AND precisa de todas as entradas em 1 para subir."],
      [/\bOR rises if any input is 1\./gi, "OR sobe se qualquer entrada for 1."],
      [
        /\bNAND falls only when all inputs are 1\./gi,
        "NAND desce só quando todas as entradas são 1.",
      ],
      [/\bNOR rises only when all inputs are 0\./gi, "NOR sobe só quando todas as entradas são 0."],
      [/\bXOR is 1 when inputs differ\./gi, "XOR é 1 quando as entradas diferem."],
      [/\bXNOR is 1 when inputs match\./gi, "XNOR é 1 quando as entradas coincidem."],
      [/\bNOT inverts the input\./gi, "NOT inverte a entrada."],
      [/\bS picks B when 1, else A\./gi, "S escolhe B quando 1; senão A."],
      [/\bQ follows D on the rising edge\./gi, "Q segue D na borda de subida."],
      [/\bQ holds while the clock is quiet\./gi, "Q segura enquanto o clock está quieto."],
      // Value lead-ins — keep component names intact
      [/\bis (0|1|X|Z) from\b/g, "é $1 a partir de"],
      [/\bis (0|1|X|Z) with\b/g, "é $1 com"],
      [/\bis (0|1|X|Z)\b/g, "é $1"],
      [/\bnone\b/g, "nenhum"],
    ];
    for (const [re, rep] of pairs) s = s.replace(re, rep);
  }
  // PT Why panel: keep fabric honesty if humanize did not already stamp it.
  if (locale === "pt-BR" && !/Dispositivo Vivo/i.test(s)) {
    s = `${s.replace(/[.\s]+$/, "")} · no Dispositivo Vivo`;
  }
  return s;
}
