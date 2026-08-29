/** Display-time locale for placeFirst / needLabels / bridge success tokens. */
import type { LocaleId } from "./i18n";

const WHAT_PT: Record<string, string> = {
  "XNOR gate wired A·B→Y": "Porta XNOR ligada A·B→Y",
  "2-bit left shift assembled": "Deslocador esquerdo de 2 bits montado",
  "2:1 MUX and I/O": "MUX 2:1 e E/S",
  "4-bit up-counter assembled": "Contador ascendente de 4 bits montado",
  "4-slot regfile assembled": "Banco de registradores de 4 slots montado",
  "ALU XOR/OR mux assembled": "ALU XOR/OR mux montado",
  AND: "AND",
  OR: "OR",
  "AND gate wired": "Porta AND ligada",
  "Two-flop sync assembled": "Sync de dois flops montado",
  "2-bit counter assembled": "Contador de 2 bits montado",
  "XOR LUT assembled": "LUT XOR montada",
  "Write-enable bit cell assembled": "Célula de bit com WE montada",
  "One-hot SAFE written": "SAFE one-hot escrito",
  "2-bit ripple written": "Ripple de 2 bits escrito",
  "Traffic lamps assembled": "Lâmpadas de tráfego montadas",
  "JK flip-flop assembled": "Flip-flop JK montado",
  "ALU bit slice assembled": "Fatia ALU de 1 bit montada",
  "2-to-4 decoder assembled": "Decodificador 2-para-4 montado",
  "Priority encoder assembled": "Codificador de prioridade montado",
  "Seq-10 detector assembled": "Detector seq-10 montado",
  "Register hold assembled": "Registrador hold montado",
  "GT comparator assembled": "Comparador GT montado",
  "NOR SR latch assembled": "Latch SR NOR montado",
  "Rising edge detector assembled": "Detector de borda de subida montado",
  "OR gate wired": "Porta OR ligada",
  "Boss living NAND wired": "NAND vivo do chefe ligado",
  "Bridge wired A/B/S→MUX→Y": "Ponte ligada A/B/S→MUX→Y",
  "Bridge wired A·B→AND→Y": "Ponte ligada A·B→AND→Y",
  "Bridge wired A·B→OR→Y": "Ponte ligada A·B→OR→Y",
  "Bridge wired A→NOT→Y": "Ponte ligada A→NOT→Y",
  "Bridge wired half-adder": "Ponte do meio-somador ligada",
  "CMOS depth open — pMOS up, nMOS down": "Profundidade CMOS aberta — pMOS em cima, nMOS embaixo",
  "CMOS depth opened": "Profundidade CMOS aberta",
  "CMOS inverter path ready — open Design for pMOS/nMOS":
    "Caminho inversor CMOS pronto — abra Desenho para pMOS/nMOS",
  "Code body set to y = a and b": "Corpo do código: y = a and b",
  "Equality comparator wired": "Comparador de igualdade ligado",
  "First light wired": "Primeira luz ligada",
  "Gray counter assembled": "Contador Gray montado",
  "Half-adder wired": "Meio-somador ligado",
  "MUX wired": "MUX ligado",
  "Majority SOP written": "SOP de maioria escrito",
  "NAND (Y=NOT(A∧B))": "NAND (Y=NOT(A∧B))",
  "NAND bridge wired": "Ponte NAND ligada",
  NOT: "NOT",
  "Next-PC mux assembled": "Mux de Próx.-PC montado",
  "REGISTER hold wired": "Hold (retenção) do registrador ligado",
  "RV decode mux assembled": "RV decode mux montado",
  "RV spine + Core lab ready": "Eixo RV + Lab central prontos",
  "Register hold wired": "Hold (retenção) do registrador ligado",
  "Ring of three wired": "Anel de três ligado",
  "Shift chain D→r0→r1 wired": "Cadeia de deslocamento D→r0→r1 ligada",
  "Shift register wired": "Registrador de deslocamento ligado",
  "T-FF toggle wired": "T-FF (toggle) ligado",
  "T-FF wired": "T-FF ligado",
  "T-FF wired D=T⊕Q": "T-FF ligado D=T⊕Q",
  "Textbook full-adder assembled": "Somador completo clássico montado",
  "Timed inverter wired": "Inversor com atraso ligado",
  "Two-slot regfile assembled": "Banco de registradores de 2 slots montado",
  "UART shift chain assembled": "Cadeia de deslocamento UART montada",
  "XNOR (or XOR+NOT)": "XNOR (ou XOR+NOT)",
  "XNOR wired A⊕B→NOT→Y": "XNOR ligado A⊕B→NOT→Y",
  "XOR and AND": "XOR e AND",
  "XOR and REGISTER": "XOR e REGISTRADOR",
  "two REGISTERs": "dois REGISTRADORES",
};

const LABELS_PT: Record<string, string> = {
  "Q0/Q1 and G/Y/R": "Q0/Q1 e G/Y/R",
  "J/K/CLK and Q": "J/K/CLK e Q",
  "D/WE/CLK and Q": "D/WE/CLK e Q",
  "A/B and Y0..Y3": "A/B e Y0..Y3",
  "A/B and Y1/Y0/V": "A/B e Y1/Y0/V",
  "D/CLK and Q": "D/CLK e Q",
  "S/R and Q": "S/R e Q",
  "A/CLK and Y": "A/CLK e Y",
  "ASYNC/CLK and S1/SYNC": "ASYNC/CLK e S1/SYNC",
  "LOAD/USE and BUBBLE": "LOAD/USE e BUBBLE",
  "VALID/READY and FIRE": "VALID/READY e FIRE",
  "TAG_EQ/VALID and HIT": "TAG_EQ/VALID e HIT",
  "LU/BR and EXTRA": "LU/BR e EXTRA",
  "RF/EX/FWD and Y": "RF/EX/FWD e Y",
  "ALU/MEM/MEMTOREG and WD": "ALU/MEM/MEMTOREG e WD",
  "A and Y": "A e Y",
  "A, NOT, Y": "A, NOT, Y",
  "A/B and Sum/Carry": "A/B e Soma/Carry",
  "A/B and Y": "A/B e Y",
  "A/B, NAND, Y": "A/B, NAND, Y",
  "A/B, XNOR (or XOR+NOT), Y": "A/B, XNOR (ou XOR+NOT), Y",
  "A/B, XOR, NOT, Y": "A/B, XOR, NOT, Y",
  "A/B/Cin and Sum/Cout": "A/B/Cin e Soma/Cout",
  "A/B/OP and Y": "A/B/OP e Y",
  "A/B/S and Y": "A/B/S e Y",
  "A0/A1/S and Y0/Y1": "A0/A1/S e Y0/Y1",
  "CLK and Q0..Q3": "CLK e Q0..Q3",
  "CLK and Q0/Q1": "CLK e Q0/Q1",
  "CLK and Q0/Q1/Q2": "CLK e Q0/Q1/Q2",
  "D, CLK, REGISTER, Q": "D, CLK, REGISTRADOR, Q",
  "D, two REGISTERs, Q": "D, dois REGISTRADORES, Q",
  "D/CLK inputs and Q output": "Entradas D/CLK e saída Q",
  "D/CLK, 2×REGISTER, Q0/Q1": "D/CLK, 2×REGISTRADOR, Q0/Q1",
  "D/SEL/WE/CLK and Q": "D/SEL/WE/CLK e Q",
  "PC4/TGT/TAKEN and NEXT": "PC4/TGT/TAKEN e NEXT",
  "SI/CLK and Q0..Q2": "SI/CLK e Q0..Q2",
  "T, CLK, XOR, REGISTER, Q": "T, CLK, XOR, REGISTRADOR, Q",
  "T/CLK, XOR, REGISTER, Q": "T/CLK, XOR, REGISTRADOR, Q",
};

function withPlaceLiving(token: string, locale: LocaleId): string {
  if (!token) return token;
  // Keep pure labels (AND, NOT) short; stamp longer wired/assembled success lines.
  if (token.length < 12 && !/wired|assembled|open|ready|montad|ligad|abert/i.test(token)) {
    return token;
  }
  if (locale === "pt-BR") {
    if (!/Dispositivo Vivo/i.test(token))
      return `${token.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  } else if (!/Living Device/i.test(token)) {
    return `${token.replace(/[.\s]+$/, "")} · Living Device`;
  }
  return token;
}

export function placeWhatCopy(token: string, locale: LocaleId): string {
  const base = locale === "pt-BR" ? (WHAT_PT[token] ?? token) : token;
  return withPlaceLiving(base, locale);
}

export function placeLabelsCopy(token: string, locale: LocaleId): string {
  // Port label lists stay short (A/B and Y) — no Living Device trailer.
  if (locale === "pt-BR") return LABELS_PT[token] ?? token;
  return token;
}

export function placeWhatCoverage(): string[] {
  return Object.keys(WHAT_PT);
}

export function placeLabelsCoverage(): string[] {
  return Object.keys(LABELS_PT);
}
