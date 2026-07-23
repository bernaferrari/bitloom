/** Locale overlays for palette component names/descriptions. */
import type { LocaleId } from "./i18n";

export type ComponentCopy = { name: string; description: string };

const PT_NAME: Record<string, string> = {
  "C-INPUT": "Entrada",
  "C-OUTPUT": "Saída",
  "C-NOT": "NOT",
  "C-XOR": "XOR",
  "C-XNOR": "XNOR",
  "C-MUX2": "Mux 2:1",
  "C-LED": "LED",
  "C-VIA": "Via",
  "C-PROBE": "Sonda",
  "C-HEXDIG": "Dígito hex",
  "C-SEVEN_SEG": "7 segmentos",
  "C-BITBAR": "Barra de bits",
  "C-SCOPE": "Osciloscópio",
  "C-ASSERT": "Assert (verificação)",
  "C-LABEL": "Rótulo",
  "C-CLOCK": "Clock",
  "C-REGISTER": "Registrador",
  "C-NOTE": "Nota",
  "C-CODE": "Código",
  "C-SPEAKER": "Alto-falante",
  "C-PIXEL": "Pixel",
  "C-CONTRACT": "Contrato",
  "C-SUBCIRCUIT": "Subcircuito",
  "C-AND": "AND",
  "C-NAND": "NAND",
  "C-NOR": "NOR",
  "C-OR": "OR",
  "C-ADDER": "Somador",
  "C-ALU8": "ALU 8 bits",
  "C-BUF": "Buffer",
  "C-DFF": "Flip-flop D",
  "C-JKFF": "Flip-flop JK",
  "C-LATCH": "Latch",
  "C-RAM512": "RAM 512",
  "C-REGISTER_FILE": "Banco de registradores",
  "C-ROM256": "ROM 256",
  "C-SR": "Latch SR",
  "C-TFF": "Flip-flop T",
};

const PT_DESC: Record<string, string> = {
  "C-INPUT": "Pino de entrada interativo",
  "C-OUTPUT": "Sonda de saída",
  "C-NOT": "Inversor",
  "C-AND": "Porta AND",
  "C-NAND": "Porta NAND",
  "C-NOR": "Porta NOR",
  "C-OR": "Porta OR",
  "C-XOR": "Porta XOR",
  "C-XNOR": "Porta XNOR (igualdade)",
  "C-MUX2": "Y = S ? B : A",
  "C-LED": "Lâmpada — instrumento sem carga",
  "C-VIA": "Via through-hole (furo passante) — acopla redes entre andares",
  "C-PROBE": "Tap (sonda) de rede sem carga — mostra valor ao vivo",
  "C-HEXDIG": "Display hex de 4 bits D3..D0 (instrumento)",
  "C-SEVEN_SEG": "Display de sete segmentos a–g (instrumento)",
  "C-BITBAR": "Faixa de 4 bits (instrumento)",
  "C-SCOPE": "Sparkline (minigráfico) de uma rede (instrumento)",
  "C-ASSERT": "Verde se A==1 (espera high); vermelho caso contrário",
  "C-LABEL": "Nome flutuante + valor ao vivo (instrumento)",
  "C-CLOCK": "Fonte de clock periódico",
  "C-REGISTER": "Registrador de bit sensível à borda",
  "C-NOTE": "Anotação de ensino — não simulada",
  "C-CODE": "Bloco de código editável — portas seguem o código",
  "C-SPEAKER": "Alto-falante Pulse Studio — tons em bordas de subida",
  "C-PIXEL": "Pixel luminoso para displays Pulse Studio",
  "C-CONTRACT": "Moldura de contrato / verificação",
  "C-SUBCIRCUIT": "Módulo dobrado — instância de um subcircuito da foundry",
  "C-ADDER": "Somador binário — soma e vai-um",
  "C-ALU8": "Unidade lógico-aritmética de 8 bits",
  "C-BUF": "Buffer não inversor",
  "C-DFF": "Flip-flop D sensível à borda",
  "C-JKFF": "Flip-flop JK",
  "C-LATCH": "Latch nível-sensível",
  "C-RAM512": "Memória RAM de ensino (512)",
  "C-REGISTER_FILE": "Banco de registradores multi-slot",
  "C-ROM256": "Memória ROM de ensino (256)",
  "C-SR": "Latch SR (set/reset)",
  "C-TFF": "Flip-flop T (toggle)",
};

const EN_DESC: Record<string, string> = {
  "C-LED": "Lamp on Living Device fabric",
  "C-INPUT": "Interactive input pin for Living Device",
  "C-OUTPUT": "Output probe on Living Device",
  "C-CLOCK": "Clock edge source for Living Device",
  "C-PROBE": "Net probe on Living Device",
  "C-REGISTER": "Edge-triggered bit on Living Device",
};

const PT_DESC_LIVE: Record<string, string> = {
  "C-LED": "Lâmpada no tecido do Dispositivo Vivo",
  "C-INPUT": "Pino de entrada interativo do Dispositivo Vivo",
  "C-OUTPUT": "Sonda de saída no Dispositivo Vivo",
  "C-CLOCK": "Fonte de borda de clock do Dispositivo Vivo",
  "C-PROBE": "Sonda de net no Dispositivo Vivo",
  "C-REGISTER": "Bit na borda no Dispositivo Vivo",
};

export function componentCopy(
  typeId: string | null | undefined,
  locale: LocaleId,
  base: { name?: string; description?: string },
): ComponentCopy {
  const name = base.name ?? typeId?.replace(/^C-/, "") ?? "";
  let description = base.description ?? "";
  if (!typeId) return { name, description };
  if (locale === "pt-BR") {
    return {
      name: PT_NAME[typeId] || name,
      description: PT_DESC_LIVE[typeId] || PT_DESC[typeId] || description,
    };
  }
  if (EN_DESC[typeId]) description = EN_DESC[typeId]!;
  return { name, description };
}

export function componentCopyCoverageIds(): string[] {
  return Object.keys(PT_DESC);
}
