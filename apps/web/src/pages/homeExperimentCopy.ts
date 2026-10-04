import type { LocaleId } from "../lib/i18n";

const COPY = {
  en: {
    choose: "Try a circuit",
    inverter: "Inverter",
    counter: "Binary counter",
    counterHint: "Every clock pulse adds one. Four bits can count all the way to 15.",
    pulse: "Pulse clock",
    reset: "Reset",
    count: "Count",
    bits: "Binary · bit weights",
    decimal: "Decimal",
    hexadecimal: "Hexadecimal",
    state: (count: number) =>
      `${count.toString(2).padStart(4, "0")} in binary is ${count} in decimal. ${count === 0 ? "The counter wraps to zero after 15." : "Pulse the clock to count again."}`,
  },
  "pt-BR": {
    choose: "Experimente um circuito",
    inverter: "Inversor",
    counter: "Contador binário",
    counterHint: "Cada pulso de clock soma um. Quatro bits contam até 15.",
    pulse: "Pulsar clock",
    reset: "Zerar",
    count: "Contagem",
    bits: "Binário · pesos dos bits",
    decimal: "Decimal",
    hexadecimal: "Hexadecimal",
    state: (count: number) =>
      `${count.toString(2).padStart(4, "0")} em binário é ${count} em decimal. ${count === 0 ? "O contador volta a zero após 15." : "Pulse o clock para contar novamente."}`,
  },
} as const;

export function homeExperimentCopy(locale: LocaleId) {
  return COPY[locale];
}
