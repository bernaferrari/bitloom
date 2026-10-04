import type { LocaleId } from "../lib/i18n";

export function analysisCopy(locale: LocaleId) {
  return locale === "pt-BR"
    ? {
        title: "Análise combinacional",
        action: "Gerar tabela-verdade",
        refresh: "Atualizar tabela",
        description: "Explore todas as combinações de entrada sem alterar seu circuito.",
        table: "Tabela-verdade do circuito",
        expressions: "Expressões booleanas",
        export: "Salvar CSV",
        unknown:
          "X ou Z indica uma saída indefinida. Verifique entradas soltas e conexões antes de usar a expressão.",
        noExpression: "Corrija X/Z para obter uma expressão.",
        rows: "combinações testadas",
        failures: {
          empty: "Coloque entradas, portas e uma saída para começar.",
          unsupported:
            "Esta análise aceita circuitos escalares. Barramentos e peças sem suporte precisam de outra análise.",
          sequential:
            "Memória e relógios dependem do estado anterior. Use os controles de tempo para explorá-los.",
          inputs: "Use de 1 a 8 entradas escalares para gerar até 256 combinações.",
          outputs: "Adicione de 1 a 16 saídas, LEDs ou sondas no circuito principal.",
          large: "A análise aceita até 512 portas após expandir os chips.",
          feedback:
            "Este circuito contém realimentação. Uma tabela combinacional precisa de um fluxo sem ciclos.",
        },
      }
    : {
        title: "Combinational analysis",
        action: "Generate truth table",
        refresh: "Refresh table",
        description: "Explore every input combination without changing your circuit.",
        table: "Circuit truth table",
        expressions: "Boolean expressions",
        export: "Save CSV",
        unknown:
          "X or Z means an undefined output. Check floating inputs and connections before using an expression.",
        noExpression: "Resolve X/Z to get an expression.",
        rows: "combinations tested",
        failures: {
          empty: "Place inputs, gates, and an output to begin.",
          unsupported:
            "This analysis supports scalar circuits. Buses and unsupported parts need a different analysis.",
          sequential:
            "Memory and clocks depend on previous state. Explore them with the timing controls.",
          inputs: "Use 1–8 scalar inputs to generate up to 256 combinations.",
          outputs: "Add 1–16 outputs, LEDs, or probes on the main circuit.",
          large: "Analysis supports up to 512 gates after expanding custom chips.",
          feedback: "This circuit has feedback. A combinational table needs a path without cycles.",
        },
      };
}
