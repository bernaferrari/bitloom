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
  "C-SUBCIRCUIT": "Módulo subcircuito",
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
  "C-INPUT": "Interactive drive pin on Living Device",
  "C-OUTPUT": "Output probe on Living Device",
  "C-NOT": "Inverter — Y=NOT A on Living Device",
  "C-AND": "AND gate — all inputs high lights Living Device",
  "C-NAND": "NAND gate — universal brick on Living Device",
  "C-NOR": "NOR gate on Living Device",
  "C-OR": "OR gate — any high lights Living Device",
  "C-XOR": "XOR — parity / sum bit on Living Device",
  "C-XNOR": "XNOR — equality on Living Device",
  "C-MUX2": "2:1 mux Y=S?B:A on Living Device",
  "C-LED": "Lamp instrument on Living Device fabric",
  "C-VIA": "Through-hole via — couples nets between Living Device floors",
  "C-PROBE": "No-load net probe on Living Device",
  "C-HEXDIG": "4-bit hex digit instrument on Living Device",
  "C-SEVEN_SEG": "Seven-segment a–g instrument on Living Device",
  "C-BITBAR": "4-bit bar instrument on Living Device",
  "C-SCOPE": "Net sparkline instrument on Living Device",
  "C-ASSERT": "Assert A==1 — green when Living Device proves the expect",
  "C-LABEL": "Annotation label on Living Device board",
  "C-CLOCK": "Clock edge source for Living Device",
  "C-REGISTER": "Edge-triggered bit on Living Device",
  "C-NOTE": "Sticky note on Living Device board",
  "C-CODE": "Code block — ports follow the def on Living Device",
  "C-SPEAKER": "Speaker instrument on Living Device",
  "C-PIXEL": "Pixel instrument on Living Device",
  "C-CONTRACT": "Contract frame on Living Device",
  "C-SUBCIRCUIT": "Sealed Make Chip instance on Living Device",
  "C-ADDER": "Adder cell on Living Device",
  "C-ALU8": "8-bit ALU slice on Living Device",
  "C-BUF": "Buffer on Living Device",
  "C-DFF": "D flip-flop on Living Device edge",
  "C-JKFF": "JK flip-flop on Living Device edge",
  "C-LATCH": "Level latch on Living Device",
  "C-RAM512": "RAM block on Living Device",
  "C-REGISTER_FILE": "Register file on Living Device",
  "C-ROM256": "ROM / LUT on Living Device",
  "C-SR": "SR latch on Living Device",
  "C-TFF": "T flip-flop on Living Device edge"
};

const PT_DESC_LIVE: Record<string, string> = {
  "C-INPUT": "Pino de entrada interativo do Dispositivo Vivo",
  "C-OUTPUT": "Sonda de saída no Dispositivo Vivo",
  "C-NOT": "Inversor — Y=NOT A no Dispositivo Vivo",
  "C-AND": "Porta AND — todas altas acendem o Dispositivo Vivo",
  "C-NAND": "Porta NAND — tijolo universal no Dispositivo Vivo",
  "C-NOR": "Porta NOR no Dispositivo Vivo",
  "C-OR": "Porta OR — qualquer alta acende o Dispositivo Vivo",
  "C-XOR": "XOR — paridade / bit de soma no Dispositivo Vivo",
  "C-XNOR": "XNOR — igualdade no Dispositivo Vivo",
  "C-MUX2": "Mux 2:1 Y=S?B:A no Dispositivo Vivo",
  "C-LED": "Lâmpada no tecido do Dispositivo Vivo",
  "C-VIA": "Via through-hole — acopla nets entre andares do Dispositivo Vivo",
  "C-PROBE": "Sonda de net no Dispositivo Vivo",
  "C-HEXDIG": "Dígito hex de 4 bits no Dispositivo Vivo",
  "C-SEVEN_SEG": "Display de sete segmentos no Dispositivo Vivo",
  "C-BITBAR": "Faixa de 4 bits no Dispositivo Vivo",
  "C-SCOPE": "Sparkline de net no Dispositivo Vivo",
  "C-ASSERT": "Assert A==1 — verde quando o Dispositivo Vivo prova a expectativa",
  "C-LABEL": "Rótulo de anotação no Dispositivo Vivo",
  "C-CLOCK": "Fonte de borda de clock do Dispositivo Vivo",
  "C-REGISTER": "Bit na borda no Dispositivo Vivo",
  "C-NOTE": "Nota adesiva no Dispositivo Vivo",
  "C-CODE": "Bloco de código — portas seguem a def no Dispositivo Vivo",
  "C-SPEAKER": "Alto-falante no Dispositivo Vivo",
  "C-PIXEL": "Pixel no Dispositivo Vivo",
  "C-CONTRACT": "Quadro de contrato no Dispositivo Vivo",
  "C-SUBCIRCUIT": "Módulo Make Chip selado (subcircuito) no Dispositivo Vivo",
  "C-ADDER": "Célula somador no Dispositivo Vivo",
  "C-ALU8": "Fatia ALU 8 bits no Dispositivo Vivo",
  "C-BUF": "Buffer no Dispositivo Vivo",
  "C-DFF": "Flip-flop D na borda do Dispositivo Vivo",
  "C-JKFF": "Flip-flop JK na borda do Dispositivo Vivo",
  "C-LATCH": "Latch de nível no Dispositivo Vivo",
  "C-RAM512": "Bloco RAM no Dispositivo Vivo",
  "C-REGISTER_FILE": "Banco de registradores no Dispositivo Vivo",
  "C-ROM256": "ROM / LUT no Dispositivo Vivo",
  "C-SR": "Latch SR no Dispositivo Vivo",
  "C-TFF": "Flip-flop T na borda do Dispositivo Vivo"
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
    const d = PT_DESC_LIVE[typeId] || PT_DESC[typeId] || description;
    return {
      name: PT_NAME[typeId] || name,
      description: /Dispositivo Vivo/i.test(d)
        ? d
        : d
          ? `${d.replace(/[.\s]+$/, "")} · Dispositivo Vivo`
          : d,
    };
  }
  if (EN_DESC[typeId]) description = EN_DESC[typeId]!;
  else if (description && !/Living Device/i.test(description)) {
    description = `${description.replace(/[.\s]+$/, "")} · Living Device`;
  }
  return { name, description };
}

export function componentCopyCoverageIds(): string[] {
  return Object.keys(PT_DESC);
}
